# Getting on and off bikes, e-scooters and skateboards

## Summary

The player and residents get on and off two-wheelers and boards with visible, interruptible movements instead of today's instant teleport. A bicycle is drawn out of its rack, walked by the handlebar, mounted with a leg over the saddle, stepped off at 2 m/s or slower, and fallen from above that speed. It can also be walked over a crosswalk, shouldered up stairs, stood on its kickstand, returned to a rack or leaned on a wall. An e-scooter is stepped onto and kicked off, and a skateboard goes from under the arm to rolling. One key, E, does this: tap to ride or leave, hold to take in hand or put away. Where a vehicle was left survives a reload.

## References

No footage could be played on the computer that wrote this spec. Every timing that would come from footage is marked "chosen" and repeated under "Values to confirm from footage".

- [Dubbeldam and others, "The different ways to get on and off a bicycle for young and old", Safety Science 92 (2017)](https://ris.utwente.nl/ws/portalfiles/portal/19863829/The_different_ways_to_get.pdf), online 15 February 2016. Riders were measured with motion sensors. Young riders ended the mounting phase at 1.84 ± 0.41 m/s, and every rider had finished by 1.39 m/s or faster. Getting off took younger riders 2.9 s and older riders 4.4 s from the end of steady pedalling, and 84% of the young lifted the outside foot first. Take the leg order and mounting that ends while rolling.
- [Neuron riding rules, Region of Waterloo](https://www.rideneuron.com/riding-rules/ca/region-of-waterloo/), updated 31 March 2023. Riders cross on foot at crosswalks, and park at least 0.3 m from the curb edge and away from doorways. Take both.
- [Ontario Traffic Manual Book 12A, Bicycle Traffic Signals](https://ontario-traffic-council.s3.amazonaws.com/uploads/2018/07/OTM-Book-12A-Bicycle-Traffic-Signals-March-2018.pdf), March 2018, and [Highway Traffic Act cycling rules](http://www.vehicularcyclist.com/hta1.html), undated, both read as search summaries. Riding along a crosswalk is not allowed. Take the reason for walking.
- [Ninebot KickScooter F2 product manual](https://support.segway.com/product_files/20231129114021_Ninebot-KickScooter-F2-Product-Manual.pdf), 29 November 2023, read as a search summary. One foot goes on the deck, the other kicks, and the motor stays off below 3 km/h (4 km/h on some models). Take 3 km/h, and no name, shape or colour.
- Segway MAX G2 published sizes, read as a search summary: 24.25 kg, 1.210 × 0.570 × 1.264 m, deck 0.521 × 0.170 m, 0.109 m clearance, 0.605 m high when folded. Take these sizes for the test scooter.
- [Crockett and Jensen, ISBS 2007](https://ojs.ub.uni-konstanz.de/cpa/article/view/555), read as a search summary. Skateboard push contact lasts up to 0.45 s, at 30 to 75 pushes per minute between 8 and 14 km/h.
- [BikeRadar on cyclocross dismounts](https://www.bikeradar.com/advice/fitness-and-training/how-to-dismount-in-cyclocross/) and [Canadian Cycling Magazine on shouldering a bike](https://cyclingmagazine.ca/sections/news/how-to-shoulder-your-bike-for-cyclocross/), undated in the search summaries. The right shoulder goes into the frame, the right arm through it, the left hand stays on the bar, all before the stairs. Take the pose and order.
- [Multi Theft Auto pull request 5204](https://github.com/multitheftauto/mtasa-blue/pull/5204) and [VI-MP pull request 316](https://github.com/VI-MP/VI-MP/pull/316), read as search summaries only. In GTA V, holding the exit key brakes and the rider gets off near standstill, with a separate jump-out when moving. Take braking from the press and one key for both.
- The current game: `src/cycle-parking.ts`, `src/cycles.ts`, `src/rack-sites.ts`, `public/assets/racks.glb`, `public/cycles.glb`, read 24 December 2026.

### Values to confirm from footage

Count these from GTA V bicycle footage at 60 fps, and change a number that differs by more than 0.10 s: mount grip to seated (0.72 s), step-off to first foot down (0.50 s), press to fall when bailing out (0.02 s after release). Count scooter first kick (0.30 s of contact), board push (0.40 s of contact), shouldering a bicycle (0.80 s) and rack draw (1.05 s) from any real-life footage of the action.

## Player experience

The player presses E at a blue bicycle in a rack. The character steps to the clear end, lifts the rear wheel by the saddle and draws the bicycle straight out, tires ticking on the paving. Then the character steps to its left side, takes the bar, swings the right leg over and pushes off. If W was already held, the bicycle rolls as soon as the character sits.

If E is held instead, the character walks with the bicycle on the right. The front wheel turns first and the frame follows. At a curb the front wheel lifts, then the rear. On stairs the character shoulders the frame, with the wheels clear of the steps. At a narrow door the character drops behind the saddle and pushes the bicycle through first. At a crosswalk, cars treat the player as a person on foot.

Holding E again puts the bicycle away as the place suggests: leaning on a wall, rolled into a free rack place, on its kickstand, or laid on its side.

While riding, a tap of E at low speed steps off and the bicycle stands. Holding E at any speed brakes first, then keeps the bicycle in hand. A tap at speed is a decision to bail: the character falls and the bicycle runs on and drops.

On an e-scooter the character puts the left foot on the deck, kicks once and brings the right foot up as the motor joins. A skateboard rides under the left arm. Left click sets it down, the front foot goes on and the other foot pushes.

**A good version** keeps hands on the grips, soles on the deck and wheels on the ground in every frame. The camera never cuts. The vehicle is the same object, in the same colour, from rack to road to wall.

**A bad version** teleports the rider onto the saddle, slides a bicycle sideways through its rack, sinks wheels into stairs, floats a bicycle beside a wall, or keeps walking the player to the bicycle after a key press says otherwise.

There are no prompts beyond the usual interaction offer, and no speed number. Above the step-off speed the offer text changes from "Get off" to "Bail out", so the outcome is known before the press.

## Behaviour and numbers

All times are measured from the accepted press unless stated. Physics steps are 1/120 s. "Left" and "right" are the vehicle's own sides. Vehicle axes are +X right, +Y up and −Z forward.

### The one key

| Situation | Tap E (released before 0.25 s) | Hold E (0.25 s or longer) |
|---|---|---|
| Near a resting vehicle | take it out if racked, then get on | take it in hand and walk it |
| Walking it | get on | put it away |
| Carrying it | set it on its wheels | set it on its wheels |
| Riding at or below the step-off speed | step off and leave it | step off and keep it in hand |
| Riding above the step-off speed | bail out | brake, then step off with it in hand |
| Near a skateboard on the ground | step on | pick it up under the arm |

The 0.25 s threshold is the one in `vehicle-enter-and-exit`. T lets go of a walked or carried vehicle, which falls. Today T is handled in `src/connections.ts` and only drops a satchel or throws food, so this item adds a branch for `hand(actor)` before those two. Left click with a skateboard in hand sets it down and steps on, the held-item rule on the direction page.

The approach walks at once on press. Tap or hold is decided at release or at 0.25 s, whichever comes first.

**Who can offer.** The offer appears when the player's feet are within 2.41 m flat of the vehicle's nearest stance and within 0.54 m of its height, as in `vehicle-enter-and-exit`. Among offers, `interaction-arbitration` decides by rank, priority, screen error, distance, then key. Provider priority is 180, and 240 while riding, walking or acting. A vehicle in hand offers at rank `near`, so a door under the crosshair (`direct`) wins. If hands are full of something else the offer is absent.

### Timelines

All of these are chosen: a daily rider's pace, shortened so the simple cases take under 1 s. Clips follow these events, never the other way around.

**Get on a bicycle that stands free** (stance: feet at x −0.45, z +0.10, facing the bar)

| Time | Event | What happens |
|---|---|---|
| 0.00 s | `begin` | stance reached within 0.05 m and 0.10 rad |
| 0.18 s | `grip` | left hand on the left grip, right hand on the right grip |
| 0.18 to 0.30 s | | right foot folds the kickstand, or the bicycle is pushed upright from the wall |
| 0.30 s | `swing` | right foot leaves the ground and passes behind the saddle |
| 0.62 s | `cross` | hips pass over the saddle, and this is the last moment to cancel |
| 0.90 s | `seated` | `bicycle-riding.mount` is called, and riding input is live in the same step |

From walking the bicycle, grips are already held and the sequence starts at `swing`, so `seated` is 0.60 s after `begin`. The rolling speed is kept, up to 2.0 m/s. A bicycle walked faster is braked to 2.0 m/s during the swing. W held at any time during the sequence is remembered and drives the bicycle from `seated`. Other movement keys are read again at `seated`.

**Draw a bicycle out of a rack**

| Time | Event | What happens |
|---|---|---|
| 0.00 s | `begin` | the player stands at the clear end, 1.00 m from the bicycle's centre along its length and 0.40 m to its left, or right if the left is blocked |
| 0.25 s | `grip` | rear end: right hand under the back of the saddle. Front end: both hands on the bar |
| 0.40 s | `lift` | the near wheel rises 0.10 m, and the rack place is freed |
| 0.40 to 1.45 s | | the bicycle moves 0.95 m along its own length on a smooth curve |
| 1.45 s | `clear` | both wheels are down |
| 1.95 s | `held` | the player is at the left side with both hands on the bar |

The mean draw speed is 0.95 / 1.05 = 0.90 m/s, and a smoothstep peaks at 1.5 times that, 1.36 m/s. The 0.95 m distance is chosen because a generic rack is one solid box 1.35 m deep (`src/site.ts`). The player's feet need 0.675 + 0.29 = 0.965 m from its centre line, so the 1.00 m stance is just outside. The player stays there while the bicycle passes. The walking stance (z +0.10) then lies at 1.05 m, one short step away. A tap then continues with the mount from `swing`: `seated` comes 1.95 + 0.60 = 2.55 s after `begin`.

**Which end.** Test a corridor 0.62 m wide from the bicycle's centre to 2.25 m beyond it at the rear, then at the front. Use the first clear one whose stance is also clear. 2.25 m is 0.95 (draw) + 0.92 (half length) + 0.29 (player), rounded up. When neither is clear, the offer reads "No room to pull it out" and a press only makes the character tug the bar once, for 0.35 s.

**Get off** (step-off)

| Time | Event | What happens |
|---|---|---|
| 0.00 s | `begin` | both hands on the bar, brakes on gently at 1.5 m/s² |
| 0.28 s | `cross` | right leg passes behind the saddle |
| 0.50 s | `planted` | left then right foot is down on the chosen side, `dismount(token)` is called, movement is the player's |
| tap only, after the bicycle stops | `set` | kickstand down in 0.35 s, hands leave |

`bicycle-riding` builds its brakes over 0.15 s (taken as linear, computed and not timed). From 2.0 m/s the bicycle is therefore at 2.0 − 1.5 × 0.425 = 1.36 m/s when planted, after 0.86 m. After a tap it brakes at 2.5 m/s², which takes 0.575 s and 0.41 m. So `set` comes at 0.50 + 0.575 + 0.35 = 1.43 s after 1.27 m. As brake input, 1.5 m/s² is 0.306 and 2.5 m/s² is 0.51 of its 4.905 m/s². From standstill `set` comes at 0.85 s after 0 m. Boundary speeds are inclusive: 2.000 m/s is a step-off.

After a tap, if the player walks away between `planted` and `set`, the hands let go and the bicycle falls onto its left side. After a hold, the player keeps walking it from `planted`.

**Bail out.** Above the step-off speed, a press starts braking. A release before 0.25 s compares the speed at that instant with the limit. If it is still above, call `eject(token, 'bail', impulse)` in the next step. The impulse is 45 N·s to the left (0.6 m/s for a 75 kg rider, chosen so that the rider clears the wheels), or to the right if the left is blocked. The rider keeps the forward speed. `bicycle-riding` owns the slide, the riderless bicycle and any injury report. A hold continues braking. If E is released after 0.25 s while still too fast, the brakes release and riding goes on. The fall owner scales the fall by speed, and this item adds no second rule.

**Step-off speed by kind.** Bicycles 2.0 m/s, set by `bicycle-riding`. E-scooters 3.0 m/s (chosen, because the rider already stands). Skateboards 4.0 m/s (chosen, because running off a board is normal). The activity `exit` rule reads this value from the vehicle's row.

**Pick up a fallen bicycle.** `begin` 0, `grip` 0.35 s with bent knees, upright at 0.95 s, `held` at 1.05 s. A tap continues to `seated` at 1.65 s. It can be picked up when it moves slower than 0.2 m/s. The 50 kg cargo bicycle takes 1.6 times as long (chosen for its weight), so `held` is at 1.68 s.

**E-scooter.** `begin` 0, `grip` 0.15 s, stand folded by the left foot 0.30 s, left foot on the deck 0.45 s (`seated`, and the token is live). If W is held or pressed, the right foot pushes from 0.45 to 0.75 s and gives 1.0 m/s. The motor may help above 0.83 m/s (3 km/h), so throttle works at 0.75 s. The right foot is on the deck at 1.00 s (`cross`). Without W, the rider waits with one foot down, and the kick starts on the W press. For 75 + 24.25 kg the kick is 99 N·s over 0.30 s, or 331 N. With no battery charge, W repeats a kick every 0.90 s, each adding 0.8 m/s, up to 3.0 m/s. Step-off is a tap: right foot down at 0.20 s, left at 0.40 s (`planted`), stand down at 0.75 s from standstill.

**Skateboard.** Left click: the board leaves the arm at 0.10 s, its wheels touch at 0.25 s, front foot on at 0.40 s (`seated`), push contact 0.55 to 0.95 s, back foot on at 1.15 s. The first push gives 1.5 m/s. Later pushes come every 1.00 s while W is held, within the cited 30 to 75 per minute, and each adds 0.8 m/s up to 4.0 m/s (chosen, the cited 14 km/h rounded up). Rolling loss is 0.15 m/s² (chosen). This rolling model is a fallback, and `skateboarding` replaces it. Hold E to step off with the board: tail pressed at 0.25 s, nose caught at 0.40 s, under the arm at 0.60 s. Tap E steps off in 0.25 s and the board rolls on under its own loss.

### Walking a vehicle

- The player is on the vehicle's left, 0.45 m from its centre line and 0.10 m behind its middle, with both hands on the bar. If a wall is on that side, use the right. The side changes only when standing still, in 0.50 s.
- Speed is the ordinary 1.93 m/s with the ordinary acceleration of 6.43 m/s². Shift jogs at 3.0 m/s (chosen, because the wheel stays beside the legs). Space does nothing while a bicycle is in hand. Neither rule exists today: full hands do not stop `run` or `jump`. The speed limits here use the `pace(owner, cap)` request that `carry-heavy-objects` adds to `player-controller`, never `Walker.pace`, which `Recovery` overwrites. If it is not built, milestone 1 adds it. Full running and jumping return in the step the bicycle is let go.
- The vehicle follows as two wheels: heading changes by speed × tan(steer) / wheelbase, with steer at most 0.52 rad. For `hybrid`, wheelbase 1.14 m, that is 0.97 rad/s at 1.93 m/s and 1.51 rad/s at 3.0 m/s. Below 1.0 m/s the player lifts the rear by the saddle and pivots it at 2.1 rad/s. Between 1.0 and 1.4 m/s the rate blends linearly to the rolling one, 0.70 rad/s at 1.4 m/s. A half turn takes π / 2.1 = 1.50 s.
- When the wanted direction is more than 60° from the heading, the player slows to 0.9 m/s so that the pivot applies. More than 135° away with no room to pivot, the player walks backwards at 1.0 m/s.
- Wheels spin by distance / 0.350 m. The freewheel clicks only when rolling forward, using the ride item's sound at −6 dB.
- **Width.** Side by side needs 0.45 + 0.29 + 0.31 = 1.05 m. Where the way narrows below that, the player drops behind the saddle over 0.35 s and the vehicle leads. This needs the bar width plus 0.10 m, 0.72 m for `hybrid` and 0.52 m for `road`, as `bicycle-riding` sets for doorways, but never less than the player's own 0.58 m. Narrower than that is a wall.
- **Curbs.** A step up to 0.20 m high is climbed: front wheel lifted over 0.20 s, 0.40 s at 1.2 m/s, then the rear. A single step higher than 0.20 m blocks the wheel, and the player stops against it. A step down up to 0.20 m rolls off. A higher drop blocks.
- **Doors.** `door-handling` opens nothing while two hands are full. Within 1.5 m of a door leaf (chosen) the load therefore drops to 1 hand: right on the bar, left free for the door. A door that needs two hands stays closed.
- **People.** The front wheel stops at a person. Both keep their feet. The person gets a `contact` event with the closing speed and may react. At 3.0 m/s the bicycle's 14.2 kg gives 43 N·s, far below the 240 N·s that knocks a person down. Loose objects under 5 kg are pushed, with the equal impulse taken off the walker's speed.
- **Rules of the road.** The player's record says `foot`, with the vehicle in hand. Cars yield as for a walker, because `yieldWalk` in `src/traffic.ts` covers any player who is not riding. No riding offence can be raised.

### Carrying

- Walking the vehicle into a flight of stairs, or a step pair closer than 0.6 m apart, starts the carry by itself. The player stops one tread before, lifts, and goes on while the key is still held. The walked surface of the outdoor steps is a smooth ramp, so find flights from the step data (`src/arts-steps.ts`, the `steps` rows of `campus.json`, indoor stairs), not from foot height.
- Shouldering takes 0.80 s: knees bend at 0.15 s, right arm through the frame at 0.35 s, on the shoulder at 0.80 s.
- The bicycle rides upright on the right, 0.24 m from the body's middle, wheels 0.62 m above the feet. That puts the top tube of the installed model (0.755 to 0.842 m) at a shoulder height of about 1.42 m. The nose is pitched up 15° on flights steeper than 25° and level otherwise.
- Clearance check for a 35° flight: the front hub is 0.57 m ahead and 0.62 + 0.35 + 0.15 = 1.12 m up. The step edge line there is 0.40 + 0.18 = 0.58 m up. The gap square to the slope is 0.54 × cos 35° = 0.44 m, 0.09 m outside the wheel.
- Total width is 0.29 + 0.24 + 0.31 = 0.84 m. The narrowest of the map's 191 step ways is 1.5 m.
- Speed and tiredness follow `carry-heavy-objects`: 1.93 × (0.95 − 0.018 × (kg − 5)), × 0.75 up and × 0.85 down. The 14.2 kg `hybrid` goes 1.514 m/s level, 1.135 m/s up and 1.287 m/s down, with no jog or jump. After 1.8 m without a step, an automatic carry sets the wheels down in 0.45 s without stopping. 1.8 m is chosen because the landings of the Arts steps are about 1.0 m deep and must not trigger it.
- E while carrying sets it down at once, on a level place at least 1.9 m long. On the stairs themselves E is refused with a head shake, and T still drops it.
- **Weight.** Up to 20 kg goes on the shoulder. That is the two-hand limit in `pick-up-and-hold`. From 20 to 25 kg, which includes the 24.25 kg scooter, the player carries it folded or flat in both hands, by the same formula 1.165 m/s level and 0.874 m/s up. Above 25 kg, including the 50 kg cargo bicycle, the player stops at the first step and the offer says "Too heavy to carry". 25 kg is chosen.
- **Skateboard under the arm:** one hand, 3.5 kg, 0.81 × 0.20 m, all ordinary speeds, running and jumping. The other hand is free. It needs its own grip, because 0.81 m is over the ordinary 0.60 m one-hand limit.

### Putting it away

Holding E while walking picks the first that fits:

1. **Rack.** A free side of a hoop within 1.0 m of the front wheel and 35° of its line. The bicycle rolls in over 1.05 s to the pose `settle()` returns for that side, 0.12 m from the steel. It stays unlocked. Locking belongs to `bike-locks-and-theft`.
2. **Wall.** A solid face within 0.90 m of the vehicle's side away from the player, straight for 1.84 m, at least 1.10 m high, not glass or a door, with ground sloping under 8% along it. Leaning takes 0.70 s. A wall on the player's own side does not count.
3. **Kickstand.** Side slope under 5% and long slope under 8%, 0.50 s.
4. **Lay down.** On its left side, 0.60 s. Used by `road`, which has no stand, and on steep ground.

The slope limits are chosen.

**Lean geometry.** The vehicle rolls 8° towards the wall. The bar end is 0.362 m out and 1.06 m up. The wheel line is therefore 1.06 × sin 8° + 0.362 × cos 8° = 0.147 + 0.358 = 0.506 m from the face. The bar end touches at 1.06 × cos 8° − 0.362 × sin 8° = 1.00 m high, which is why the wall must be 1.10 m. If the ground is uneven, the roll adjusts between 5° (0.453 m) and 12° (0.575 m). Outside that the wall does not qualify. The front wheel turns 4° into the wall so that the bicycle cannot roll.

Places that never accept a put-away: a doorway and 1.0 m in front of it, a stair, a track bed, a live traffic lane and within 0.3 m of a curb edge. There, holding E gives the head shake. T works anywhere.

**Knocking one over.** A standing or leaning vehicle falls when it receives 15 N·s or more at bar height (chosen). A person below 4.0 m/s gives 6 N·s and a faster one 20 N·s, both named values and not computed from body mass. The person stops, and the bicycle is loose until it rests. Cars, explosions and bicycles use their own impulse.

### Locks and what may be taken

Every rack bicycle in the game is locked today. Until `bike-locks-and-theft` exists, a rack bicycle is unlocked when the FNV-1a hash of its id, modulo 100, is under 6. This gives 20 of the 387 rack bicycles found by the script under Coverage. Six percent is chosen. Generic racks register their bicycles only when their map cell is built (within 182 m), so `CycleParking.park()` applies this rule and the saved "taken" places as each one registers. A locked bicycle's offer reads "Locked", and a press gives a 0.35 s tug with a lock rattle.

Rack bicycles are not Inventory units today and have no owner. On first use, register one: kind `bicycle`, 14,200 g, 1840 × 1060 × 620 mm, owner `unresolved` until an ownership item assigns one. It keeps an `anchor` place while walked or carried, and never enters a hand slot: a new player already carries 5,900 g, so it would pass the 20,000 g limit, and a hand grip stops at 1,200 mm (`graph.ts`).

Taking one that is not the player's makes the Inventory `take` change, with `place`, `case` and `location`. The property keeps its owner. This item reports the taking at `lift` for a rack and at `grip` otherwise, the first moment a witness can report. It builds its own `transfer` sample with `hand` and `object` action points, because `Actions.prepare` has no such kind, and calls `Perception.prepare` and `commit` once. The bicycle's own barrier and the rack steel block sight, so send it just after `CycleParking.take` lowers the barrier, in the same step. Gossip does not carry it.

### Residents

Residents use the same planner, events and poses. They wait for a clear stance for up to 4 s, then walk on. They never bail on purpose. They walk the bicycle at 1.35 m/s where `cyclist-traffic-behaviour` says.

## States and edge cases

**Vehicle states:** `rack`, `stand`, `lean`, `down`, `moving-out`, `walked`, `carried`, `mounting`, `ridden`, `leaving`, `loose`. `ridden` and `loose` belong to the riding owner. A vehicle has at most one user token. A second actor's request is refused with `in-use`.

**Cancelling.** Before `cross`, S, Space, attack, Escape (which also opens the map and pauses, as today) or damage cancels a mount. Hands leave within 0.10 s. The bicycle returns to its stand or wall in 0.30 s, or stays in hand if it was being walked. W, A and D do not cancel, unlike at a car door, because the player is asking to ride. During the approach any new movement press cancels, as in `vehicle-enter-and-exit`. After `cross` the action completes, at most 0.28 s later.

**Cancelling a rack draw.** Before `lift` nothing has moved. After `lift`, if less than half the distance is done, the bicycle rolls back to its place at 0.9 m/s. Otherwise it rolls on to `clear` and falls to its left. The player is free at once.

**E during an action.** Only a press in the last 0.25 s is remembered, and used at the end.

**Blocked half way.** If a person or car enters the drawn path, the draw waits up to 0.80 s, then cancels. If the seat is blocked at `cross` (a low branch or ceiling under 1.95 m), cancel with reason `headroom`.

**Getting off with no room.** Try left, right, then behind the rear wheel, then the nearest clear point within 2 m. A side with a drop over 0.15 m counts as blocked. If all fail, the press does nothing and the offer reads "No room to get off".

**Damage and arrest.** A hit that knocks the player down while walking or carrying drops the vehicle to `loose`. Arrest releases it to `stand`, or to `down` on a slope. Entering water deeper than 0.50 m drops it.

**Reload.** Save each vehicle that has left its original place: id, row, position, heading, roll, rest state, rack place and owner. While walked, it reloads on its stand where it was. While carried, it reloads on the last level ground crossed. During any action, it reloads at the last completed rest state. The rack place and the moved record are written in one save, so a reload cannot duplicate a bicycle. A saved rest pose that no longer fits becomes `down` at the nearest clear point. At most 200 moved vehicles are kept (chosen, at an estimated 160 bytes each, 32 kB, to be measured by the builder). The oldest one not owned by the player and over 200 m away goes back to its rack first. Saving arrives in milestone 10. Until then moved bicycles return to their racks on reload.

**Travel.** `go()` and the map travel leave a walked or carried vehicle standing where it was. A skateboard under the arm goes along.

**Failures.** If the bicycle model has not loaded, no offer appears. If `mount` returns a reason at `seated`, the player is set down at the stance with the vehicle in hand and a `refusal` event is sent. An error in `setup` stops the whole game, so setup must not load or check anything that can fail. An error in `update` makes the feature host release the feature, so the release of all tokens belongs in `onCleanup`: ridden vehicles call `dismount`, walked ones go to `stand`. Restarting reads the saved records and rebuilds the same places. Each action has a number, and a late model load or late plan with an old number is ignored.

**Weather and season.** Rain changes nothing here. In snow deeper than 0.08 m a kickstand sinks, so rule 3 is skipped. On ice the draw and mount are unchanged, but a jog slips as the walking owner decides. The riding owner controls the lamps. Time of day changes nothing.

**Destruction.** When the wall behind a leaning vehicle or its hoop is destroyed, the vehicle becomes `loose` in the same step.

**Who decides.** `bicycle-riding` decides everything between `seated` and `dismount` or `eject`, and this item before and after. `player-activity-state` decides whether the actor may act, and the door owner whether a door opens.

## Interfaces

**Provides**, as `ctx.get('bike-and-scooter-mounting')`:

- `plan(actor, vehicle, want)` with `want` `ride`, `walk`, `carry` or `put`. It returns the stance, side, route and first event times, or a reason: `locked`, `in-use`, `no-room`, `too-heavy`, `headroom`, `hands-full`, `slope`, `moving`. An unknown `want` or kind throws an error that names it.
- `begin(plan)` returning `{ok, token}`. `cancel(token, reason)`. `drop(actor)`.
- `leave(actor, {keep, side})` for a step-off. It returns `too-fast` above the row's step-off speed.
- `hand(actor)` returning the vehicle in hand and `walked`, `carried` or `arm`, or nothing.
- `rest(vehicle)` returning its state, pose and rack place. `placeAt(vehicle, record)` for owners that spawn or tidy vehicles.
- `registerKind(row, {stances, grips, stepOffSpeed, stand, carry, timeline})` for new shapes. Frame geometry comes from sockets.
- `subscribe(fn)` with `begin, grip, lift, clear, held, swing, cross, seated, planted, set, finish, cancel, refusal, contact, bail, toppled`. Each has the actor, vehicle, action number, time and place. Events queue and go out after the update. A listener that throws is removed.

**Exact sequences.** Rack tap: `begin, grip, lift, clear, held, swing, cross, seated, finish`. Free hold: `begin, grip, held, finish`. Step-off by tap: `begin, cross, planted, set, finish`. Step-off by hold: `begin, cross, planted, held, finish`. Bail: `bail`, then the riding owner's `crash`. Cancel: the events so far, then `cancel`.

**Hooks for dependents**

- `skateboarding` depends on this item: `registerKind` with row `board`, the `seated` event with speed and stance foot, `hand` for the carry, `leave` and `drop`. It replaces the fallback rolling model by registering a `drive(token, dt)` function. The fallback then never runs.
- `cyclist-traffic-behaviour`: `plan` and `begin` with `walk` at a crosswalk, and `ride` after it.
- `bike-locks-and-theft`: `rest`, the `lift` event, and `CycleParking.set` for the lock. Its lock state replaces the 6% rule.
- `shared-e-scooters-and-e-bikes` and `personal-e-scooters-and-e-bikes`: `registerKind`, `placeAt`, and a `permit(actor)` function in the row for unlocking.
- `bus-stop-boarding-behaviour`: `registerKind` accepts a bus rack as another rack place with its own `settle` pose.
- `quest-stolen-bike` and `sport-skateboarding`: `rest`, `hand` and the events.

**Uses**

- `vehicle-enter-and-exit`: the approach planner, seat contact and camera point for "a passage with no leaf", its cancel rules, camera blends of 0.50 s in and 0.35 s out, and the `interact` slot. If absent, use a straight approach of at most 7.5 m tested with `navigation.clear` outdoors and `probeMove` indoors, because `clear` knows only the ground.
- `bicycle-riding`: `register`, `row`, `mount`, `dismount`, `eject`, `control`, `read`, `subscribe`. **Extra hook needed from it:** `mount` must accept an initial speed up to 2.0 m/s. Its `control` has no speed field, so until then every ride starts from rest.
- `pick-up-and-hold`: `Pickup.register` with supported grips for the bar and saddle, the shoulder and the under-arm board. This route gives poses only, with no hand place in Inventory.
- `player-activity-state`: action owner `transport`, intent `enter`, subtype `mount`, movement `cancel-on-move`, and load kind `prop` with 2 hands while walking, or 1 for a board or at a door. Two changes are needed in `live.ts`: `transport` has only `enter`, `control` and `exit` rules and cannot hold a load, so add `pickup:1, drop:0, use:0`; and add `mount` to the subtypes for which `route()` passes E. Its `enter` rule refuses full hands, so the load is released and the action begins in the same step. Its `exit` limit becomes the row's step-off speed. The mount action ends at `seated`, because `control` is refused while an action is active.
- `held-props-and-grips`, `character-animation`: hand targets. Foot targets are new work here, because `setTargets` takes arms only. `player-controller`: `transfer`, `probeMove`, `canStand`. `physics-and-ragdoll`: `driven` bodies and `release`. `navigation`, `perception`, `inventory-and-ownership`, `door-handling`, `audio-system`, `localized-text-system`, `save-state`, `interaction-arbitration`.
- `carry-heavy-objects` (spec only, not built) owns carrying speed, tiredness and the `bulky` load flag that refuses running and jumping. This item owns lifting to the shoulder, the pose and walking. **Extra hook needed from it:** a registered grip set may exceed its length limits, because the bicycle is 40 mm over its 1,800 mm solo shape and the scooter 10 mm over its ordinary 1,200 mm. Until it exists, this item applies the same formula.

**Existing code**

- `src/cycle-parking.ts`: keep `take`, `set`, `settle`, `poseBike` and the drawing pools. Add `add(record)` and `remove(id)`, so that a resting bicycle anywhere is drawn by the same pools. `take` at `lift`, and `add` at `set`. `take` refuses a locked bicycle, so clear the lock first. `ParkedBike` must also keep its rack matrix, side and slot offset, and its `parked` rods must be released, or its place stays occupied. The full pool always draws the stand down and the far model has no steer or wheel roll: add both variants. The rod test for neighbours in `park()` becomes a shared function used for returns.
- `src/cycles.ts`: in milestone 10, remove the instant mount and the 1 m teleport in `perform` and `off`. Until then the rental keeps them. R still rents, offers the helmet, and gets on or off the rental by calling this item, because the checks of `bicycle-riding` use R. E works too. F still returns it. The motorcycle row keeps its present behaviour until `motorcycle-riding`.
- `src/main.ts`: `free()` is false while `cycles.mounted` or beside the rental with its helmet, which hides every E offer. Exempt this item's own offers from that, and block other offers while a token is active. `reconcile` recomputes `hands` every step, so add the vehicle in hand there. The transport `sync`, `moving`, `cancel` on arrest, `resetPose`, `draw` and `recover` callers that `bicycle-riding` lists read `hand(actor)` as well.
- `src/site.ts`: the solid box round a generic rack stays. Only a bicycle in `moving-out` ignores that box and its own barrier.
- `src/traffic.ts`: no change. The private `yieldWalk` already stops cars for a player on foot.
- Tests to keep passing: `tests/racks.test.mjs`, `tests/bike-cage.test.mjs`, `tests/free-roam.test.mjs`, `tests/traffic.test.mjs`, and the scripts `cycle-contact.mjs` (both vehicles), `cycle-geometry.mjs` (motorcycle only) and `cycle-ride.mjs`. The last one presses R and, in milestone 10, replaces teleport waits with the `seated` and `planted` events.
- Saved data: `things.bike-and-scooter-mounting`, version 1. `city.data.cycles` still holds the lease and rental pose.

**QA control**, delivered in milestone 1 as `walk.mountLab` under `?qa`, on top of `walk.bikeLab` (from `bicycle-riding`, not built yet). While the physics lab is active, `main.ts` returns right after the feature host: controls, offers, camera, traffic, people, perception and map streaming all stop. In **lab mode** mountLab therefore runs the controls, the player step, the offers and the following camera itself on each step. In **game mode**, `mode('game')`, the lab is off and the ordinary update runs. Controls for later milestones (`speed`, `car`, `charge`, `board`, `walkers`, `far`, `cost`) arrive with the milestone that uses them.

`reset([x, z, yaw])` places the player and clears actions. `put(id, row, {at, yaw, rest})` places a test vehicle. `rack(id, {locked})` finds a rack bicycle and forces its lock. `keys([{t, key, down}])` runs a timed input list from a zero clock. `advance(seconds)` steps at 1/60 s. `events()` and `state()` return copies. `person({at, yaw, witness})` places a standing resident who does not move or react. With `witness` it is registered through `Perception.track`, because a placed body is no observer. `car({from, to, speed})` puts one existing `traffic.cars` car on a lane and holds the others out. `buildAll()` builds every map cell so that every rack bicycle registers. `limits()` returns the row values. `poses(true)` records hand, foot and wheel errors. `level(true)` removes the slope force but keeps the real ground height. `speed(id, v)` holds a ridden vehicle at a speed until E is released. `walkers(count, line, {bikes, spacing})` makes test residents walk a line with or without bicycles, or ride up to it and take `walk` and `ride` requests. `board()` puts the test board under the player's arm, and `charge(id, 0..1)` sets a scooter battery. `far(true|false)` forces reduced or full drawing. `cost()` returns this item's time per step. `clear()` removes everything. Unknown names are refused with a message.

## Coverage

- **Rack bicycles.** A Node script built every map cell with `tests/world.mjs`, loaded `racks.glb`, called `CycleParking.fill()` and printed `bikes 387 { C: 37, U: 35, wall: 5, hoop: 310 }`. `bicycle-riding` quotes 109, an earlier count. Before any cell is built only 77 are registered.
- **Room to pull out.** With a 0.31 m radius test from 1.25 to 2.25 m, 333 have a clear corridor at the rear, 53 only at the front, and 1 (`210.66,-17.5:3b`) at neither. With the full rule, where the player's stance must also be clear, 327 leave by the rear, 22 by the front and 38 have no room.
- **Unlocked at first.** 20 of 387 by the hash rule. Two are `-102.36,154.77` (C) and `70.10,173.29:0` (hoop).
- **Rental bicycle.** One, at the plaza bay near (254.15, −244.23).
- **Walls.** Any solid wall in `phys.walls` or `phys.outdoor` that passes the rule, on the whole map, houses included.
- **Stairs.** The 191 step ways in `campus.json`, all 1.5 m or wider, the Arts steps, and stairs inside buildings.
- **Crosswalks.** All crossings of `crosswalks`. The map's street plan has 1,088 painted crossing bars or lines.
- **E-scooters and skateboards.** This item places none. Tests use the stand-ins below, and ordinary play has none until their owners ship.
- **Mix of rest states** when an owner spawns a loose bicycle without saying how: 55% kickstand, 35% wall if one is within 6 m, 10% lying down (chosen). Without a wall, the 35% goes to the kickstand.

## Art direction

The bicycle is the installed one: `public/assets/racks.glb`, compared with the approved bicycle at the plaza bay. This item adds no bicycle model, paint or text.

**Poses.** Hands close round the grips with the palm within 0.010 m of the bar. Soles rest within 0.015 m of a pedal, deck or ground. Feet planted on the ground slide less than 0.02 m. During the swing the right shoe clears the saddle and rear wheel by at least 0.03 m. The head follows the thing being touched, then looks ahead at `seated`. The spine leans 12° back in a draw and 6° to the left under a shouldered bicycle. Clothes and backpacks are kept, and a backpack does not stop the shoulder carry.

**Test stand-ins.** One plain scooter (1.21 × 0.57 × 1.26 m, at most 1,500 triangles) and one plain board (0.81 × 0.20 m, at most 600 triangles), grey, with no marks, in `tools/things/bike-and-scooter-mounting/` and loaded only with `?qa`. They never appear in play.

**Distance.** Resting bicycles use the present pools: full model for the nearest 14 within 16 m of the player (not the camera), the far model under 900 triangles to 150 m. The far model must gain a turning front wheel and rolling wheels. A walked, carried or mounting bicycle uses the full articulated copy within 25 m and the far model with a turned front wheel beyond. A person's hands and feet are solved exactly within 25 m, and every other frame beyond 40 m.

**Budgets.** All limits here and in check 33 are chosen and none has been measured. The builder first measures the same scene without this item. At worst, 8 bicycles are in use within 25 m of the camera (chosen, a busy crosswalk). 8 × 10,500 = 84,000 triangles and 8 × 12 = 96 draw calls. Up to 40 more in use beyond that take 40 × 900 = 36,000 triangles in the 2 far pool draws. In total that is 120,000 triangles and 98 draws. Resting bicycles add only instances: 200 moved ones, if all were near, use the pools' own full-detail limit. New textures: 0 MB, because the bicycle uses vertex colours and the shared material. Sounds: 9 short mono clips (tire tick, stand up, stand down, saddle grip, rack scrape, wall touch, lock rattle, board drop, scooter stand), at most 0.25 MB in all as Opus.

**Sound levels.** Stand 55 dB, lock rattle 58 dB, bicycle falling on asphalt 72 dB at 1 m (chosen, relative to speech at 60 dB). Residents hear these through `perception`.

## Milestones

```json
[
 {"title":"Take a bicycle in hand and walk it","goal":"Deliver walk.mountLab, the vehicle records and states, the grip and walking model with pivot, jog and side choice, and putting a bicycle on its stand or laying it down."},
 {"title":"Get on and step off","goal":"Add the tap and hold timelines beside the rental's instant mount, which stays until milestone 10, cancelling, side choice, camera blend and the step-off at or below the row's limit, for the player with a hybrid, road and cargo bicycle."},
 {"title":"Brake to a stop or bail out","goal":"Make E above the step-off speed brake while held and bail on a tap through eject, with the changed offer text and picking the fallen bicycle up again."},
 {"title":"Draw bicycles out of racks and return them","goal":"Lift an unlocked rack bicycle out by its clear end, refuse locked and boxed-in ones, return any bicycle to a free hoop side, and report the taking to ownership and witnesses."},
 {"title":"Walk through the city","goal":"Take a walked bicycle over crosswalks, curbs, slopes, narrow gaps and doors, past people and traffic, as a pedestrian, with the mountLab car control."},
 {"title":"Carry a bicycle on stairs","goal":"Shoulder a bicycle automatically at stairs and set it down after them, with weight limits, clearances and refusals."},
 {"title":"Lean on walls and get knocked over","goal":"Find a wall that qualifies, lean with the bar end touching, topple from a hard enough hit, and lift the bicycle up again."},
 {"title":"Step on a scooter and kick off","goal":"Add the scooter kind with stand, deck, kick, motor threshold, flat battery kicks, step-off at 3 m/s and two-hand carry, shown with the stand-in."},
 {"title":"Skateboard from arm to ground","goal":"Add the board kind with under-arm carry, set-down and step-on by left click, pushes, step-off with and without the board, and the replaceable rolling fallback."},
 {"title":"Whole map, residents, saving and cost","goal":"Move the rental and residents to the same actions, save moved vehicles, pass the distance comparison and the performance budget, and run every rack bicycle on the map through the planner."}
]
```

## Acceptance checks

**Common setup.** Ralph, the Apple silicon Mac mini, in the installed Chrome at 960 × 600 with `?qa`. `when` is `2026-06-16T12:00:00-04:00`, `sky` is `Clear`, `seed` is 317, ground is dry. Wait for `game`, `fonts`, `terrain` and `pose`, and for `racks.glb`. Each check starts with `walk.mountLab.clear()`, and residents and traffic are held out except where named. Times are from the mountLab zero clock and are read from `events()`, with a tolerance of ±0.02 s for events and ±0.10 s for walking. Checks use lab mode, except the witness part of 12 and checks 14, 28 to 31 and 33, which use game mode. All depend on `bicycle-riding` and its `bikeLab` being built first. PLAYER means the ordinary following camera, which mountLab drives in lab mode, starting behind the player with pitch 0.18. `bikeLab.follow` steers a bicycle and is not a camera. Other cameras use `bikeLab.view(position, target, fov)`. Coordinates are metres east and south. Save frames at every event named.

Places, checked in the map data by script and not in a running game:

- **LOT**: (−20, −952), yaw −1.5708, facing east. The ground is flat asphalt falling 0.02 m per metre. LOT-WIDE: `view([-14, 11, -944], [-16, 8, -952], 50)`.
- **RACK**: U rack bicycle `121.39,35.24:3b` at (122.491, 5.361, 35.191), bicycle yaw −3.0808. Its rear points north (−0.061, −0.998), and the ground is clear for 3 m there, at 5.386 to 5.400 m. RACK-WIDE: `view([126.5, 7.6, 32], [122.4, 6.0, 34], 50)`, from the east because a tree at (120, 32) hides the view from the west.
- **CROSSING**: the 12-bar painted ladder from (−181.39, −27.77) to (−185.64, −43.15). Start (−180.95, −25.20), yaw 0.2702. The 18 m line is clear at 0.45 m radius, height −0.348 to −0.307 m. CROSSING-WIDE: `view([-172, 5, -35], [-183.5, 0.3, -35.5], 55)`.
- **CURB**: (−1035.3, −198.7), yaw −2.6865. `bicycle-riding` places curb stones of 0.140 m at 6.20 to 6.46 m and 0.141 m at 10.82 to 11.10 m. CURB-WIDE: `view([-1025, 8, -186.4], [-1031, 5.2, -191.4], 55)`.
- **STEPS**: the Arts steps on the line z = 105, from x −13.25 (4.295 m) up to x −5.65 (5.272 m), yaw −1.5708. The rise is 0.977 m in 9 risers. STEPS-WIDE: `view([-9.5, 6.6, 97], [-9.5, 5.3, 105], 50)`.
- **WALL**: Arts Lecture Hall's north-side wall, middle (−6.284, 114.976), outward normal (−0.4435, −0.8963), 14.5 m long, top at 8.563 m over ground at 4.93 m. Along the wall the ground rises 0.114 m over 1.84 m, or 6.2%. WALL-WIDE: `view([-11, 7, 107], [-6.5, 5.4, 114.4], 45)`.

1. Milestone 1, player view, LOT, PLAYER. `put('b','hybrid',{at:[-19,-951.2],yaw:-1.5708,rest:'stand'})` and `reset([-20,-952,-1.5708])`. Hold E from 0 to 0.40 s, then W from 2.0 to 7.0 s. Events are `begin, grip, held, finish`. After W the speed is 1.93 m/s within 0.30 s, and the walk is 5.0 × 1.93 less 0.29 m for starting, or 9.36 ± 0.20 m. Wheel turn equals distance / 0.350, within 1%. Palms stay within 0.010 m of the grips.
2. Milestone 1, wide view, LOT-WIDE. Repeat the hold of check 1 so that the bicycle is in hand at rest, facing east. Keep the player's own camera heading fixed at east and hold S for 4 s, which asks for west. The bicycle pivots to within 5° of west in 1.50 ± 0.15 s and then walks west. Neither tire leaves the ground by more than 0.10 m, and the player's body never enters the frame.
3. Milestone 1, edge case, LOT. Hold E again to put away: `hybrid` ends in `stand` in 0.50 s, upright. Repeat with `road`: it ends in `down`, on its left side, in 0.60 s. Press T while walking: the bicycle is `loose` in the same step and Shift + W then reaches 5.8 m/s. Call `put('x','tank',{})`: refused by name.
4. Milestone 2, player view, LOT, PLAYER. Same start as check 1. Tap E for 0.10 s at 0 and hold W from 0.5 to 4 s after `begin`. From `begin`: `grip` 0.18, `swing` 0.30, `cross` 0.62, `seated` 0.90 s. The bicycle moves in the first step after `seated`. The camera moves less than 0.25 m in any one frame.
5. Milestone 2, wide view, `view([-16, 9, -947.5], [-18, 8.7, -951.2], 40)`. Repeat check 4 and record frames each 1/60 s. The right shoe clears the saddle and rear wheel by 0.03 m or more at every frame. Then use `level(true)` and `speed('b', 1.9)` and tap E for 0.10 s. `planted` is 0.50 s after `begin` and the bicycle ends upright in `stand`. It covers 0.81 m to `planted`, then 0.35 m, together 1.17 ± 0.05 m.
6. Milestone 2, edge case, LOT. Press S at 0.50 s after `begin`: one `cancel`, no `seated`, and the bicycle is back on its stand by 0.80 s. Press S at 0.70 s: `seated` still comes at 0.90 s. Put a fixed `bikeLab.box` 0.35 m to the bicycle's left: the player gets off on the right. Box in both sides, the rear and the 2 m around: the press gives "No room to get off" and riding still works.
7. Milestone 3, player view, LOT, PLAYER. Place the rider with `bikeLab.place` on `hybrid` at 5.0 m/s. Tap E for 0.10 s. One `bail` event comes within 0.02 s of release, then one `crash`. The offer read "Bail out" before the press. The rider's forward speed one step after is within 5% of the speed at release. The player stands again and picks the bicycle up with a hold: `grip` 0.35 s and `held` 1.05 s after `begin`.
8. Milestone 3, wide view, LOT-WIDE moved to `view([-6, 13, -938], [-8, 8, -952], 60)`. Same start at 5.0 m/s, hold E for 5 s. Speed only falls, there is no `bail`, `begin` of the step-off comes when speed first reads 2.0 m/s or less, and the player ends walking with the bicycle in hand.
9. Milestone 3, edge case, LOT. With `speed('b', 2.0)` and then `speed('b', 2.3)`, a 0.10 s tap gives a step-off and a bail. At 5.0 m/s, hold E for 0.40 s and release while faster than 2 m/s: no event but braking, and riding goes on. `limits()` returns 2.0 for `hybrid`, `road` and `cargo`.
10. Milestone 4, player view, RACK, PLAYER. `rack('121.39,35.24:3b',{locked:false})`, `reset([122.33, 32.6, 3.0808])`. Tap E for 0.10 s. From `begin`: `lift` 0.40, `clear` 1.45, `held` 1.95, `seated` 2.55 s. At `clear` the bicycle's centre has moved 0.95 ± 0.01 m along (−0.061, −0.998), to (122.433, 34.243). It has the same colour as in the rack, and the rack place is empty.
11. Milestone 4, wide view, RACK-WIDE. Hold E instead and record. The bicycle never touches a hoop or another bicycle in the rod test of `cycle-parking.ts`. Then hold E in front of the free place: it returns within 0.005 m of its first position in 1.05 s and reads `rack` and unlocked.
12. Milestone 4, edge case. With `rack(id,{locked:true})` at RACK a tap gives a 0.35 s tug, one `refusal` `locked` and no movement. Unlock `210.66,-17.5:3b` at (210.535, −18.595): the planner returns `no-room`. Press Space 0.50 s after `begin`: the bicycle rolls back into the rack. Then, in game mode at RACK, take it with a `witness` person at (126, 33.5), yaw 1.859, 3.7 m from the saddle with a clear line to it: the Inventory `thefts` list gains one case, and the witness holds one `transfer` observation, timed at `lift`.
13. Milestone 5, player view, CROSSING, PLAYER. Hold a `hybrid`, W from 0 to 9.48 s. That is 18 m at 1.93 m/s plus 0.15 s for starting. The player ends within 0.20 m of 18 m along the line. The activity record reads `foot`, no riding offence is raised, and both tires stay within 0.01 m of the ground.
14. Milestone 5, wide view, CROSSING-WIDE. In game mode, stand with the bicycle on the middle of the ladder. `car(...)`, which this milestone delivers, starts one car 40 m away in the lane that crosses it, with the ordinary `traffic.tick` running. The car stops with its bumper at least 1.0 m from the player (the code aims for 1.363 m) and drives on after the player leaves the ladder.
15. Milestone 5, edge case, CURB, CURB-WIDE. Hold W for 8 s. The front wheel lifts at the first stone and the rear follows, with no `down` state and no tire deeper than 0.01 m in the stone. At LOT, two boxes leave gaps of 1.10, 0.80 and 0.70 m: the player passes beside the bicycle, passes behind it, and is stopped. A `person` 3 m ahead is touched at 1.93 m/s: both stay standing and there is one `contact`.
16. Milestone 6, player view, STEPS, PLAYER. Hold a `hybrid` at (−13.9, 105) facing east, W from 0 to 12 s. The carry starts by itself, takes 0.80 s, and the feet climb 0.977 m between x −13.25 and −5.65. The bicycle stays on the shoulder across both landings and is back on its wheels 1.8 m past the top, with no key pressed but W.
17. Milestone 6, wide view, STEPS-WIDE. Repeat upward, then downward from x −4. In every frame the lowest point of each wheel is at least 0.05 m above the stone below it. Speed on the steps is 1.135 ± 0.05 m/s up and 1.287 ± 0.05 m/s down.
18. Milestone 6, edge case, STEPS. With `cargo` the player stops at the first riser with the offer "Too heavy to carry". With `hybrid` on the middle flight, E gives a refusal and the bicycle stays on the shoulder. T drops it and it comes to rest without entering the stone by more than 0.02 m. The player can sprint at once.
19. Milestone 7, player view, WALL, PLAYER. Hold a `hybrid` at (−6.68, 114.17), yaw −1.1113, which is along the wall with the right side to it. Its centre line is 0.79 m from the face, and the player stands on the open side. Hold E for 0.40 s. It ends in `lean`. The wheel line is 0.506 m from the face, or 0.453 to 0.575 m with a matching roll of 5° to 12°. The bar end is within 0.005 m of the wall and not inside it.
20. Milestone 7, wide view, WALL-WIDE. Walk 3 m away and wait 10 s: the bicycle does not move. Then `reset` 4 m out along the wall normal, facing it, and sprint into it: one `toppled`, and it rests on the ground. A hold picks it up.
21. Milestone 7, edge case, WALL. At walking speed the same contact topples nothing. A `box` 0.90 m high as the wall at LOT is refused as too low, and the kickstand is used. Holding E within 1.0 m of any door gives the head shake and the bicycle stays in hand.
22. Milestone 8, player view, LOT, PLAYER. `level(true)` and `put('s','scooter',{at:[-19,-951.2],yaw:-1.5708,rest:'stand'})`. Tap E and hold W. From `begin`: `seated` 0.45, kick 0.45 to 0.75, speed 1.0 ± 0.05 m/s at 0.75, motor force first above zero after 0.83 m/s, right foot on the deck at 1.00 s.
23. Milestone 8, wide view, `view([-16, 9, -947.5], [-17, 8.4, -951.2], 45)`. Repeat with `charge('s', 0)`: kicks are 0.90 s apart and speed never passes 3.0 m/s. Soles are within 0.015 m of the deck whenever they are on it.
24. Milestone 8, edge case, LOT. With `speed('s', 3.0)` a tap is a step-off, and with 3.3 a bail. Tap E without W: the scooter does not move for 3 s, then W starts one kick. At STEPS the scooter goes up in two hands at 0.87 ± 0.05 m/s.
25. Milestone 9, player view, LOT, PLAYER. Call `level(true)` and `board()`. Shift + W reaches 5.8 m/s with it under the arm. Stop, left click, hold W: wheels touch at 0.25 s, `seated` 0.40 s, first push 0.55 to 0.95 s, speed 1.5 ± 0.05 m/s at 0.95 s.
26. Milestone 9, wide view, LOT-WIDE, with `level(true)`. Hold W for 8 s: later pushes are 1.00 s apart and speed never passes 4.0 m/s. Hold E: the board is under the arm 0.60 s after `begin`. All four wheels stay within 0.005 m of the ground while rolling.
27. Milestone 9, edge case, LOT. Tap E at 2.0 m/s: the player walks and the board rolls 2.0² / (2 × 0.15) = 13.3 ± 0.5 m with `level(true)`. Put a fixed box 0.10 m in front of the player and click: the board is not dropped into the box, and it stays under the arm. A registered `drive` function runs and the fallback does not.
28. Milestone 10, player view, plaza. `walk.go(254.153, -244.229, -2.64, 0.31)` with at least $1.00 and no lease. Press R to rent and R for the helmet, then tap E. The mount plays with the same events as check 4. R 20 m away steps off with the same events as check 5. F at the bay still returns the bicycle.
29. Milestone 10, wide view, CROSSING-WIDE. `walkers(1, line, {bikes: true})` starts one resident riding toward the ladder (`bikeLab.resident` cannot follow a script). Asked to `walk` at the first bar and to `ride` after the last, the resident steps off, crosses on foot at 1.35 ± 0.05 m/s and mounts, with the player's events in the same order.
30. Milestone 10, edge case. Leave bicycles in `lean` at WALL, `stand` at LOT and one in hand, then reload. The player starts at the first place, so visit each site with `walk.go`. All three are within 0.01 m of their places. The one in hand is on its stand. The rack at RACK, if its bicycle was used, is still empty, and the count of all bicycles is unchanged. Call `walk.things.stop()` and `walk.things.restart()` during a draw. These stop every feature, so check only after the restart: no error, no doubled bicycle, and the player can walk.
31. Milestone 10, coverage. Call `buildAll()`, since the live list holds only visited cells. Force every rack bicycle to unlocked and run `plan` for each from its own clear end. Print the counts by outcome. The offline count expects 387 bicycles, 327 by the rear, 22 by the front and 38 `no-room`. Explain any difference by id. With the hash rule restored, 20 are unlocked.
32. Milestone 10, reduced detail. A walked `hybrid` with a resident at LOT, camera 25 m and 60 m away with a 30° field of view. Capture with `far(true)` and `far(false)` from the same pose with time frozen. No more than 0.5% of the pixels in the bicycle's box, grown by 4 pixels, differ by more than 12 of 255 in any channel. Do the same for a leaning bicycle at 17 m, with the player there too, because the pools choose detail by player distance.
33. Milestone 10, performance. CROSSING-WIDE, `walkers` with 8 residents walking bicycles over the ladder and 40 more over 25 m away, for 30 s after a 10 s warm-up. `cost()` is at most 0.30 ms per frame on average and 0.80 ms at the 95th percentile (chosen, beside the 0.6 ms of `bicycle-riding`). Against the same view with those residents walking without bicycles, there are at most 98 more draw calls and 120,000 more triangles in `renderer.info`, and the median frame time rises by at most 1.0 ms.

## Out of scope

- Riding, crashing, sliding and the riderless bicycle: `bicycle-riding`.
- Steering, tricks and bails on a board: `skateboarding`.
- Scooter and e-bike models, rental and batteries: `shared-e-scooters-and-e-bikes`, `personal-e-scooters-and-e-bikes`.
- Bicycle and board shapes, colours and wear: `bicycle-family`, `skateboards-and-small-wheels`.
- Locks, cutting them and what thieves do: `bike-locks-and-theft`. Rack shapes and places: `bike-racks`.
- The bus front rack's own mechanism: `bus-stop-boarding-behaviour`.
- Motorcycles: `motorcycle-riding`. Carrying a passenger on a bicycle: not included.
- When a resident chooses to walk a bicycle: `cyclist-traffic-behaviour`. Crosswalk paint and signals: `crosswalks`.
- Injury from a fall and the fall itself: `player-ragdoll-and-get-up` and the injury owner.
