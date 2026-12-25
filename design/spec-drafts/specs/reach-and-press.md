# Reaching for buttons, switches, counters and screens

## Summary

One shared service moves the student's hand onto the control they are using and lets that touch cause the result. Pressing E makes the student turn, take up to a short step and put a fingertip, palm or card on the real button at its real height. The lift picker, vending sale, fare tap or microwave starts when the hand arrives, never at the key press. The camera stays where the player put it, and any movement key takes the feet back at once. This replaces the present teleport and fixed arm pose for every existing push control. It also gives crosswalk buttons, light switches, ticket machines and card terminals a working control before their own places in the city are built.

## References

No gameplay footage was timed for this spec, because the computer used to write it cannot play video. The timings below are therefore either taken from specs already in this project or marked chosen. A person with footage should compare the GTA V vending machine action with the 0.56 s press here. Candidate clips are [Franklin at a vending machine](https://tenor.com/view/gta-v-franklin-clinton-vending-machine-cola-soda-gif-6158286616540456160) and [Trevor at a vending machine](https://tenor.com/view/grand-theft-auto-v-trevor-philips-vending-machine-soda-sprunk-gif-12917455244952397295), which I know only by title.

* [Door handling](door-handling.md) is the closest built action. It supplies the 1.20 m range, 0.30 m floor allowance, 0.42 m stance with a 0.19 m side offset, 6 rad/s turn, 0.30 s contact, 0.05 s plate travel, 0.18 s recovery and 0.35 s card contact that I keep where possible.
* [Interaction arbitration](interaction-arbitration.md) supplies one offer, one winner, zero buffered presses and the begin, contact, commit and finish order.
* [Character animation](character-animation.md) supplies body layers, contact fitting, the 0.005 m and 0.05236 rad fit limits, the 0.055 m hand sweep and the smoothing curve u²(3−2u).
* The [Ontario Building Code section 3.8](https://www.buildcodes.ca/part-3/3-8-barrier-free-design/) places accessible controls at 900 to 1,100 mm, allows thermostats at 1,200 mm and limits the operating force to 22.2 N. I use its band for the light switch, ticket machine and card terminal below.
* The [US Access Board lift guide](https://www.access-board.gov/ada/guides/chapter-4-elevators-and-platform-lifts/) describes call buttons at least 19 mm across with a visible signal once the call is registered. A search summary of [ASME A17.1/CSA B44 Appendix E](https://www.csagroup.org/wp-content/uploads/B44-Appendix-E_English.pdf), which I did not open, gives hall buttons 890 to 1,220 mm to their centres. The game's standard lift buttons at 1,089 and 1,186 mm fit both.
* A search summary of Ontario Regulation 413/12 gives a pedestrian push button at most 1,100 mm above the ground and within 1,500 mm of the curb. The regulation page itself refused my request. [Ontario Traffic Manual Book 12](https://otc.org/wp-content/uploads/2024/12/Ontario-Traffic-Manual-Book12-July-2024.pdf) covers the same equipment. The owner of the crosswalk should confirm the clause before surveying posts.
* The [accessible pedestrian signals guide](http://www.apsguide.org/chapter4_press.cfm) describes an extended press of one second or more. A search summary of the [Polara iNS3 sheet](https://polara.com/wp-content/uploads/2023/05/Polara-iNS3-CutSheet.pdf) gives 1 to 3 lb of force and a latching light. I did not establish which make the Region of Waterloo uses.
* [Vending operable part heights](https://locationsforvending.com/vending-machine-ada-requirements/) are given as 381 to 1,219 mm for US accessibility. The game's Physics keypads sit higher, at 1,296 to 1,425 mm. I keep the modelled height, since moving a machine belongs to its owner.
* [Grand River Transit](https://www.grt.ca/fares-and-payment/how-to-pay-your-fare/fare-vending-machines/) says ION fare machines take cash, credit and debit. I found neither the maker nor the control heights.

## Player experience

I walk up to a lift, look at its plate and press E. The student turns a little, takes one short step and puts a finger on the up button. The button sinks, lights up under the finger, and only then does the floor picker appear. My view has not moved. If I was already standing in the right place there is no step, just the arm.

At the snack machine the finger goes to one key and then another before the snack drops. With coffee in the right hand the student calls the lift with the left. A low red button makes the student bend. A high fare reader gets a flat card, which turns the ring green on touch.

If I change my mind and walk off, the arm falls and nothing is bought. If a friend steps between me and the button, the hand stops short and the button stays dark. Holding E at a crosswalk keeps the finger down until the longer press is accepted. I learn all of this from the hand, the button, the light and the sound, with no new text on the screen.

## Behaviour and numbers

All values below are chosen unless a source is named. Distances are metres, angles are radians and times are simulation seconds. Positive forward is out of the student's chest. "Root" is the point on the floor beneath the student. The control frame has its origin at the centre of the touch surface and its normal pointing out of that surface towards the user.

**Offering a control.** Offer a control when all of the following are true:

* The root is within 1.20 m horizontally of the touch centre and its floor is within 0.30 m of the control's stated floor, as for doors.
* The student is on the front side, meaning at least 0.05 m along the outward normal. This stops use through the back of a panel.
* The control's effective height is from 0.72 to 1.65 m above the student's floor. The arithmetic for this band is below.
* A clear line runs from the eye to the aim and from the chest, 1.374 m above the feet, to the control. Arbitration's `project` already makes both tests. Glass and walls block them. If the control sits inside its owner's collision block, pass that block as `Space.terminal`. The microwave needs this, because its start button is 0.076 m behind the front of the pantry counter's block, which is 1.428 m high.
* Player activity allows the offer's own intent, owner and one hand. The intents are listed under Permission below. Arbitration hides an offer that is not permitted, so there is no visible offer to refuse.
* This service is not still returning the hand from the last press.

The 1.20 m range is measured to the button. The present lift offer is measured to a call point 1.41 m out from the lift and reaches 1.82 m. That point is 1.70 m from a standard button, so a student who has just left a lift must walk about 0.5 m towards the plate before the offer appears.

Heights in the tables under Coverage are measured from the room's drawing origin. `Physics.height` answers 0.025 m below that origin, because `Room.y` adds that amount, but `player-controller` stands the student on the drawn floor. In the game the feet are level with the origin at Lift, 0.014 m above it at Snack and Drinks and 0.011 m above it at Microwave. Effective height is the live control's height minus the actor's own feet, never minus `Physics.height`.

Give the offer arbitration's real touch centre as its aim. Use an aim radius of 0.060 m for a button or switch, 0.076 m for a palm plate as doors do, and half the panel's shorter side for a keypad or screen. Keep the priorities that callers use now, which are 180 for a lift call, 160 for an operated point and 150 for a service. The whole keypad is one target, so the player never has to aim at a 31 mm key.

**Where the student stands.** The fingertip stance is 0.45 m out from the touch surface and 0.19 m sideways, so the shoulder of the working arm is almost in line with the control. The sideways distance is door handling's and closely matches the rig's 0.192 m shoulder offset. The 0.45 m depth is 0.03 m more than a door stance, chosen because the finger reaches further than a gripping palm. With the right hand the student stands to the left of the control. With the left hand the stance is mirrored. A palm press uses 0.35 m, the door plate value. A card uses 0.45 m from the reader face.

If the stance is blocked, test the stances 0.10 and 0.20 m to either side and 0.10 m further back. Take the nearest one, preferring a side on a tie, that keeps the 0.299 m body radius clear, has support within 0.30 m of the control's floor, lies at least 0.60 m from other people and fits the arm. If none works, try the present position without a step. If that fails too, make no offer.

**Moving into place.** Let d be the distance from root to stance and θ the turn left to face against the control's normal. Move only when d is 0.75 m or less. A longer distance uses the nearest reachable point on the way to the stance if the arm fits there, and otherwise makes no offer. Travel through `assistedStep` with a speed that rises to 1.50 m/s in 0.10 s and falls to rest in 0.10 s. This takes d/1.50 + 0.10 s when d is at least 0.15 m and less time below that. The speed is chosen under the 1.93 m/s walk so it reads as a step. Turn at up to 6 rad/s, the door value. Only the student's body turns. Never set the camera's position, yaw or pitch.

Contact comes at this time after the accepted press:

`Tc = max(minimum, 0.10 + max(d / 1.50, θ / 6))`

The minimum is 0.30 s for a finger or palm and 0.35 s for a card, both from doors. The formula gives these endpoints:

| Case | d | θ | Tc for a finger |
|---|---:|---:|---:|
| Already in place | 0 m | 0 | 0.10, raised to 0.300 s |
| Short step | 0.30 m | 0 | 0.10 + 0.200 = 0.300 s |
| Longer step | 0.50 m | 0 | 0.10 + 0.333 = 0.433 s |
| Longest step | 0.75 m | 0 | 0.10 + 0.500 = 0.600 s |
| Quarter turn | 0 m | π/2 | 0.10 + 0.262 = 0.362 s |
| Half turn | 0 m | π | 0.10 + 0.524 = 0.624 s |

**The hand.** Lift the hand during the last 0.30 s before Tc, blending with character animation's smoothWeight. The pad reaches the surface at Tc − 0.05 s. It then follows the control's real travel to full depth at Tc. Keep the finger on the moving surface with no gap or entry over 0.005 m. Dwell for 0.08 s, then return the arm in 0.18 s. A press therefore finishes at Tc + 0.26 s, or 0.56 s when no longer step is needed. Eyes and head turn to the touch centre over the first 0.20 s and are released with the hand.

Fingertip orientation follows the effective height h above the student's floor. The hand is level at 1.10 m and above. Below that it pitches down by 0.90 × (1.10 − h) / 0.30, limited to 0 to 0.90. The spine leans forward by 0.45 × (0.95 − h) / 0.215, limited to 0 to 0.45. Both ramps are continuous and end at the lowest existing control, the 0.735 m mineral case button. I checked the reach by calculation from the rig: shoulder 0.441 m above the spine joint at 1.023 m, fingertip 0.191 m past the wrist and a longest wrist distance of 0.576 m.

| h | Finger pitch | Spine lean | Shoulder to wrist |
|---:|---:|---:|---:|
| 0.720 m | 0.900 | 0.450 | 0.568 m |
| 0.735 m | 0.900 | 0.450 | 0.553 m |
| 0.900 m | 0.600 | 0.105 | 0.516 m |
| 1.089 m | 0.033 | 0 | 0.451 m |
| 1.186 m | 0 | 0 | 0.380 m |
| 1.425 m | 0 | 0 | 0.262 m |
| 1.650 m | 0 | 0 | 0.319 m |

These are calculations, not measurements of the posed body, and milestone 1 must confirm them in the game. The spine lean is a negative rotation about the joint's X axis, as the door plate's 0.27 and the door card's 0.29 are. Add `Spine: 1` to the arm mask whenever the lean is above 0.

All are inside the arm's limit. At 0.70 m the wrist would need about 0.59 m, so 0.72 m is the lower limit. The upper limit of 1.65 m is chosen just above the 1.568 m slush lever, the highest control I measured. Use the body's actual joint offsets for people of other sizes, and refuse a control that their arm cannot fit.

**Choosing a hand.** Try the right hand, then the left. Skip a hand that holds something, belongs to another action or cannot sweep a clear path. The finger may overlap the control's own backing only within the last 0.055 m along the normal, which is the door rule. A control may state a larger depth for a named backing block. The microwave uses 0.10 m, chosen to cover its 0.076 m. No other object gets this allowance.

A load that needs two hands stays in both hands, there is no offer and E does nothing. This is how the game already works. `ordinary()` in `src/main.ts` removes the lift and life offers while household books are carried, and player activity denies any one-handed request when both hands are full. One free hand is enough for every control in this spec except a sale, which has its own rule.

A sale also needs somewhere to put the product. Player activity denies `pickup` while anything at all is held, and `src/life.ts` offers no product while `life.product` is set. A student who is holding coffee therefore gets no vending offer, as today. The left hand is used at a lift, a microwave or a switch.

**Reaching sideways and backwards.** `fitContact` has no shoulder limit, so it can fit an arm that points behind the back. At Tc also require the direction from root to control to lie within 1.20 of the student's heading, chosen to allow a natural sideways reach. Otherwise the press misses.

**Kinds of touch.**

| Kind | Socket | Travel | Commit |
|---|---|---:|---|
| Button | fingertip | authored, otherwise 0.004 m | full depth at Tc |
| Palm button or plate | palm | authored, otherwise 0.012 m | full depth at Tc |
| Key sequence | fingertip | 0.002 m per key | full depth of the last key |
| Switch | fingertip | authored detent, otherwise 0.006 m | crossing the detent at Tc |
| Touch screen | fingertip | 0 m | surface contact at Tc |
| Card tap | wrist, plus the card's offset | 0 m | card flush at Tc |
| Lever | palm | authored arc | end of the arc at Tc |

The fallback travels are small enough to need no change to existing models beyond a separate moving cap. The rig has no card socket. Fit the `wrist` socket and carry the card at a fixed offset from it, as `reachCard` in `src/things/door-handling/card.ts` does. A pressed cap springs back over 0.08 s after release. A switch stays at its new position.

**Key sequences.** The hand travels 0.20 s between keys and dwells 0.08 s, so contacts are 0.28 s apart. A two-key vending code first touches at Tc and commits at Tc + 0.28 s. It finishes at Tc + 0.54 s. Two keys is the chosen length because it shows a code without delaying a purchase much over half a second. The game has no product slots today. An `ActionPoint` carries only `product`, which is `snack` or `drink`. Until campus vending supplies slots, use the fixed codes 2 then 1 for a snack and 1 then 0 for a drink, chosen so that both are on a 12-key pad and differ. The owner may supply its own list of up to six keys. If any key misses, nothing commits and the machine clears the entry.

**Cards.** Show the card in the working hand at 0.05 s. Bring it within 0.05236 rad of the reader plane and flush at Tc. Dwell for 0.17 s, then return in 0.18 s. An in-place tap takes 0.35 + 0.17 + 0.18 = 0.70 s, matching the door reader's total and contact time. Hide the card at finish. The fare action that this replaces takes 3 s and touches at 1.5 s. The first tap turns the ring green and records `life.validatedAt`. A later tap keeps the ring dark and plays the existing lower tone, so keep both results.

**Holding.** Only a control registered as holdable reacts to a long press. While E stays down, keep the finger at full depth. Send `held` once at 1.00 s after contact, from the accessible signals guide. Release when E goes up, or at 3.00 s after contact at the latest, chosen so that a stuck key cannot trap the arm. The basic call commits at contact even if E is then released. On other controls a longer key hold changes nothing.

**One timeline from the press.**

| Time | Event |
|---|---|
| 0 | E goes down over the winning offer. Reserve one hand and the control. No sound, sale or light occurs. |
| 0 to Tc | Turn, step and raise the hand. Key release does not cancel. |
| Tc − 0.05 s | Pad touches. Report no result yet. |
| Tc | Confirm fit, side, facing, revision and permission. Report contact, run the effect once, report commit. |
| Tc + 0.08 s | Begin release of a simple press. |
| Tc + 0.26 s | Free the hand and report finish. |

**Permission and the order at Tc.** The press holds one player activity token from E until finish. While that token is held, activity denies every other request without the token, with the reason `action`. The effect must therefore run under the token, in this order:

1. `Handle.report('contact')`.
2. `activity.commit(token, {effect})`. The effect calls the owner once and returns true or false. Catch an exception inside the effect and return false.
3. True leads to `report('commit')`. False leads to `report('refusal')`. Arbitration rejects a refusal after a commit, so never report commit first.
4. At finish, call `activity.finish(token)` and then `report('finish')`. Finishing the token before commit would cancel the press.

The effect must not begin another activity. `begin` inside a commit is queued and returns nothing.

Each control names the intent, owner and target that its offer, `begin` and later checks all share:

| Control | Intent | Owner |
|---|---|---|
| Lift call | `openMenu` | `lift` |
| Vending sale | `pickup` | `life` |
| Push points, microwave, dryer and fare reader | `use` | `life` |
| New bench examples | `interact` | `walker` |

**A sale.** `Connections.buy` first asks for `pickup` without a token and returns false with no message if that is denied. During a press it always would be, so every sale would fail silently. Add an optional activity token as the last argument of `Life.charge` and `Connections.buy`, and pass it to that check. A sale without a token keeps its present behaviour. Set `life.product` and start the `collect` motion only after the pressing hand is free, because `collect` needs its own activity.

**A control that opens a panel.** The lift picker takes focus, and gaining focus is denied while a press token is held. It also cancels every active arbitration press. In addition, `frame()` in `src/main.ts` stops calling `update` while the picker is visible. For a lift, do all of this at Tc: light the button, report contact, commit and finish, finish the activity token, and only then call `lift.open`. The hand rests on the button while the picker is open. Its 0.08 s dwell and 0.18 s return run when simulation resumes, so the hand is free after 0.26 s of simulation, not 0.26 s after contact on a wall clock. If the player chooses a floor, `rooms.choose` teleports the student, so stop the layer at once and draw no return.

A success reports begin, contact, commit, finish. The service's own `finish` event always means that the hand is free. For a lift it comes after arbitration's finish. A sequence adds one local `key` event per key and still reports a single contact, on its last key. A miss reports begin, miss, finish, starts the return at Tc and finishes at Tc + 0.18 s. A cancel reports begin and cancel, and the arm returns in 0.10 s, the animation layer's interrupted return. Arbitration emits begin itself, so `Handle.report` must never be given `begin`. A refusal known at the press reports refusal only and moves nothing. A refusal found on touch, such as too little money, reports contact then refusal. The hand still finishes its return, and the owner shows its own red light or sound. An E press during an action is discarded, never saved. A new press is accepted from the frame after finish.

**The player's movement.** Any W, A, S or D press replaces the assisted step at once and stays under normal control. The hand keeps trying. If the arm fits at Tc, the press succeeds from wherever the student stands. If not, it misses. If the root goes beyond 1.20 m before Tc, cancel.

Movement keys also turn the student. The player controller eases the heading towards the direction of travel at a rate of 16 per second, and it reaches full speed from rest in 0.30 s at constant acceleration. Holding S from the stance therefore does two things in 0.30 s. It moves the root 0.5 × 1.93 × 0.30 = 0.29 m, and it turns the body 1 − e^(−4.8) = 99% of the way round. The facing rule makes that a miss. Running straight back accelerates at 5.8 / 0.30 = 19.3 m/s². From the stance the root passes 1.20 m after 0.735 m of travel, which takes √(2 × 0.735 / 19.3) = 0.276 s and ends in a cancel.

Movement does not end an activity by itself, because an activity policy only grants permission. This module must watch the movement input and the root and decide between a miss and a cancel. Jumping, starting another action or opening a menu also cancels.

**Sound.** At Tc play the owner's sound, positioned at the control. The fallback is one click of 0.03 s at the level the current point uses. A miss is silent. Subtract the old arm delay from any existing effect, one owner at a time, because the delays differ. The first sound now comes at 0 s for the neon stand, copier, check-in screen, slush lever and mastodon. It comes at 0.216 s for the mineral case, 0.253 s for the dryer, 0.254 s for the ticket button, 0.255 s for the fountain, 0.257 s for the microwave, 0.297 s for the mist box and 0.34 s for the bus reader. Read the others from their own files. Each first cue must come at contact, with every later interval unchanged. Move the matching light, such as the microwave lamp at 0.25 s, by its own delay.

## States and edge cases

A press is `idle`, `approaching`, `touching`, `holding`, `returning` or `idle` again. A control is `free`, `reserved` or `touched`, and it separately keeps whatever state its owner gives it.

* **Two people, one control.** A resident who has not touched yet gives way to the player, as [smart object actions](smart-object-actions.md) requires. If a resident's finger is already on it, delay the player's Tc until that finger leaves, at most 0.26 s for a simple press. For a hold, the resident releases at once. Bodies do not pass through each other: the step stops 0.60 m short of a person, and the hand sweep treats people as obstacles.
* **Someone steps between.** Test the hand's path every simulation step from the start of the rise. Do not leave this to the animation layer: `fitLayers` ends a blocked or unreachable layer at once and lowers the arm in 0.10 s. This module makes its own sweep first. On a block, it holds the hand target at the last clear, reachable point, then compares the pad with the real surface at Tc and reports a miss. The person is not pushed or hurt.
* **Walls, glass, doors and floors.** Assisted travel stops at them and never climbs more than 0.30 m. A door leaf that swings into the stance ends the step, and the arm then fits or misses. A control on another storey is never offered.
* **The control moves or changes.** Follow a moving surface, such as one in a bus, by sampling its frame at each step. If its owner raises its revision before Tc, cancel. If it is broken, unpowered or removed, the owner answers at contact. A dead button can still be pressed and does nothing, while a missing button makes no offer.
* **The world unloads.** Cancel presses in that room, return the arm and drop the registration. A reply that arrives later carries an old generation and must be ignored. Reloading registers a new generation, and old handles never work on it.
* **Slow owners.** An effect may answer later, for instance while a payment is checked. Arbitration cannot refuse after a commit, so for such an owner commit means only that the request was accepted. The later answer is this service's own `answer` event, and the owner shows it with its light or sound. No existing control does this today. The hand finishes normally. The owner must keep one receipt per press serial, so that a repeated or late reply cannot charge or call twice. If there is no answer after 5 s, chosen to outlast an ordinary payment animation, the owner treats it as refused and reverses its own pending charge.
* **Failure halfway.** If the effect throws, catch it inside the effect, return false, report a refusal, release the hand and leave the control usable. Money and goods change together through inventory or not at all.
* **Pause and lost focus.** Opening the map or any other panel, losing window focus and hiding the page all make arbitration cancel every active press. Do not try to resume it. Before Tc nothing happens to the control. After commit the result stands, a hold releases, and `cancel` follows `commit`. `update` does not run while the game is paused, so the arm finishes its return once play resumes. The lift picker is the only panel a press opens itself, and its press has already finished by then.
* **Being hit, falling or swimming.** Cancel at once and free both the hand and the control. An effect that has committed is not undone.
* **Sitting or driving.** Skip the step and require a fit from the seat. If the arm does not fit there is no offer. Player activity allows `use` with owner `life` for a seated student or a passenger, and denies it to drivers and riders. It denies `interact` to anyone seated or in a vehicle, so the bench examples work only on foot.
* **Repeats.** Pressing a lit lift or crosswalk button again moves the finger and the cap. The owner decides that no second call exists.
* **Saving.** Never save a half-finished press. Owners save their switches, calls and purchases.

## Interfaces

Create the module `src/things/reach-and-press/` with id `reach-and-press`. It requires `interaction-arbitration`, `player-activity-state`, `character-animation`, `physics-and-ragdoll` and `inventory-and-ownership`. Put tools in `tools/things/reach-and-press/`.

**What it provides.** Other modules obtain the service with `ctx.get<ReachAndPress>('reach-and-press')`.

* `register(control)` returns `{update(changes), dispose()}`. A control has `id`, `generation`, `revision`, `space` (city, room and level), `frame()` (centre, normal and up in world metres), `floor`, `kind` from the table above, `size`, `travel`, optional `keys`, `priority`, `label`, `backing` (object ids that the finger may meet), `cap` (the mesh to move), `holdable`, `intent`, `owner`, `allowed(actor)` and `activate(press)`. An unknown `kind`, a repeated live `id` or a missing `frame` throws at registration, naming the control. The caller catches this for one control, reports it in the audit and keeps that point's old action.
* `activate(press)` runs only after a fitted contact. `press` has `serial`, `actor`, `side`, `control`, `generation`, `revision`, `time`, `point` and `keys`. It returns `done`, `refused` with a reason, or a promise of either.
* `begin(actor, controlId, options)` lets a resident use the same action. It returns a token or a reason, with the player's timings. Player activity and arbitration describe the player only, so a resident instead supplies a body, a root and `free(arm)`, as the `Visitor` in `src/things/door-handling/card.ts` does.
* `cancel(token, reason)`, `state(controlId)` and `subscribe(listener)`. Events are `begin`, `touch`, `key`, `contact`, `commit`, `held`, `release`, `miss`, `refusal`, `answer`, `cancel` and `finish`, each with the press serial. Send events after the commit has returned, and catch each listener's error separately. A listener must only record the event and do slow work later, so it cannot delay a commit.
* `plan(actor, target)` returns the chosen side, stance, Tc and fit without starting. Reusable by other hand actions.
* `audit()` lists every registered control with its height, kind, owner and any reason it cannot be reached.

It saves nothing.

**What it uses.** From arbitration, use `register`, `Offer`, `Handle.report`, `Space` and `layer`. From character animation, import `playLayer`, `setTargets`, `stopLayer`, `fitContact`, `readSocket` and `describeBody`, always with a `sweep` in each target because a target without one returns `missing`. Do not call `ctx.get('character-animation')`: that service is absent if the student's body fails to bind. Check `avatar.body` instead, as door handling does. From player activity, use `can`, `begin`, `commit`, `recover`, `finish` and `cancel` with one hand and the `cancel-on-move` policy. That policy permits walking, running and jumping but cancels nothing by itself, so this module owns every miss and cancel caused by movement. From physics, use `assistedStep`. Move the reusable `choose`, `path` and `follow` parts of `src/things/door-handling/hand.ts` here rather than writing a second solver.

**When something fails.** The feature host has no partial start. A missing dependency, or an error thrown by any feature's `setup`, stops every feature and the walk. `setup` must therefore not throw for a bad control or a missing body. Choose the action when the offer is made. If `avatar.body` is absent or the control failed to register, offer the old `Life.offer` and `Life.act` action, or the old lift call. Otherwise offer only this one. Never run both for the same press.

**How rooms reach the service.** Rooms are built without a feature context, so they cannot call `register`. A room publishes plain control records on `room.activity`, beside its present points. This module reads `ctx.rooms`, registers the records when a room loads and disposes them when it unloads. Outdoor points and buses publish the same records through `Life`.

**Existing code to change.**

* `src/life.ts`: the `push` and `press` branches and the fare reader branch of `execute()` stop teleporting the student and stop setting the camera. They pass the point to this service. Keep the signatures and labels of `Life.offer` and `Life.act`, which `tests/activities.test.mjs`, `tools/survey/seat-check.mjs`, `tools/things/player-activity-state/owners.mjs` and the player controller's `ownership.test.mjs` use or construct.
* `src/actions.ts`: `Activity.interact` accepts an optional control description. A point without one keeps its old action and appears in the audit.
* `src/room.ts` `elevator()` and the six hand-placed lifts listed in Coverage describe their real buttons. Those buttons are faces baked into the room mesh and are always lit, so each needs a separate cap mesh with an unlit state. `src/main.ts` replaces its `openMenu` offer and calls `lift.open(rooms, p, l)` with the pressed button's own lift, in the order given above. `rooms.liftAt(p, l)` must still pass. It allows 1.82 m from the call point, and both button stances are inside that, at 1.24 and 1.52 m. `src/lift.ts` stays the floor picker.
* `tests/play.mjs`, `tools/things/audio-mix-and-priorities/routes.mjs` and `tools/things/navigation/interiors.mjs` press E for a lift. The first two do it from the call point, 1.70 m from the button, and `tests/play.mjs` calls again from there after each ride. Milestone 1 must move these to the button stance before every call and wait for the picker, since it now opens at Tc. `routes.mjs` checks the sound mix straight after E, so that check must also wait.
* `src/tap.ts`: the reader supplies geometry and light. Its private arm solver retires once the four readers have moved.
* `src/eng-physics-study.ts`, `src/furniture.ts` and `src/west-furnish.ts`: vending services gain a keypad frame. `vendor()` in `src/furniture.ts` is the model for every shared `vend` and `drinks` prop, so its keypad also appears on machines that sell nothing. `Life.charge` and `Connections.buy` gain the optional token and run at commit. The item then uses the current `collect` motion once the hand is free.
* The 12 files in the push point table and the two exhibit files named below it in Coverage.

**Hooks for other items.**

* Door handling may use `plan` for its stance and hand. It keeps its own 0.48 s timing, lock decision and sounds, and its actions never go through `activate`.
* Junction control and pedestrian signals register a holdable button. They latch a call on a positive acknowledgement and use `held` for the accessible crossing request.
* Furniture interactions and home lighting register switches and change their lamp group in the same step as `commit`.
* Building elevators own calls, lamps and cars. Campus vending, vending screens, tills and banking supply keys, prices, receipts and payment. This item never takes money itself.
* ION stop platforms supply a ticket machine's screen flow, one press per choice.
* Transit rider body uses the card, button and a cord pull as a `lever`, all on a moving frame. It uses `plan` for grab poles.
* Give and take items uses `plan` with a person's hand as the target, plus its own two-person agreement. Pet and feed animals uses `plan` with a moving patch of fur and the `palm` socket.

## Coverage

I searched the current source with grep and got these counts.

```
r.elevator( call sites                 68
r.elevators.push( outside room.ts       6
interact points with 'push' motion     17
interact points with 'press' motion     1
vend(r, call sites                     16
ION fare readers (2 stations x 2)       4
crosswalk buttons, light switches, ticket machines found   0
```

These are source lines, not placed objects, because a loop or shared function can create several. I also built every room in Node with a stand-in for the drawing library, which is not a run of the game. That gave 346 room levels, 255 lift records, 9 playable dryers, 2 microwaves, 4 mist boxes, 2 check-in screens and 193 shared `vend` or `drinks` props. Milestone 4 must print the real numbers from `audit()` and explain any difference.

**Lifts.** The 68 standard call sites share a plate with an up button at 1.186 m and a down button at 1.089 m. The hand-placed lifts are in `arts.ts` (1.238 m), `eng-physics-link.ts` (1.146 m), `eng-six.ts` (0.953 and 1.155 m), `eng-two-tunnel.ts` (1.131 m), `health-atrium.ts` (1.064 and 1.199 m) and `eng-earth.ts` (1.101 and 1.251 m). Press up unless the student is on the highest stop, then press down. If a lift has one button, press that one. Twin cars share their nearest plate.

**Push points that are real controls.**

| File | Control | Height |
|---|---|---:|
| `growing-rooms.ts` | mist box | 1.177 m |
| `needles-centre.ts` | check-in screen | 1.212 m |
| `office-print.ts` | green copier button, facing up | 1.015 m |
| `optometry-entry.ts` | call button | 1.159 m |
| `west-health-lobby.ts` | ticket button | 1.262 m |
| `west-laundry.ts` | dryer panel | 1.127 m |
| `west-renison-pantry.ts` | microwave start | 1.270 m |
| `eng-earth-cases.ts` | red mineral button | 0.735 m |
| `park-spray.ts` | fountain post | 1.269 m |
| `city-gallery-neon.ts` | stand button, facing up | about 1.10 m |
| `city-albert-rooms.ts` | slush lever | about 1.568 m |
| `bus-interior.ts` | fare reader | 1.107 m above the aisle floor |

A surface that faces up uses a finger pointing down at 0.90 with the same stance. `eng-earth-mastodon.ts` and `eng-earth-mine.ts` have no button near the visitor. Give each a plain round button 0.050 m across, at 1.05 m, on a small post at the present stand point's control side, in the exhibit's own colours.

**Points that stay as they are.** The swing push in `park-play.ts`, wheel spin in `project-shop.ts` and chimes in `city-gallery-shop.ts` are not presses. The `press` point in `eng-earth-door.ts` belongs to door handling. The person-moving pushes in `response.ts` and the station case code in `main.ts` keep their motions.

**Vending.** Both Physics Lobby machines already have a 3 × 4 keypad with 0.031 m keys at heights from 1.296 to 1.425 m. The shared `vend` and `drinks` props have only a dark plate, 0.176 m wide and 0.326 m high, centred at 1.232 m. Give it the same 12 keys below its small screen, with columns at 0.371, 0.412 and 0.453 m from the machine's centre line and rows at 1.218, 1.175, 1.132 and 1.089 m. The keys then span 1.0735 to 1.2335 m, between the plate's lowest edge at 1.069 m and the screen's lower edge at 1.240 m.

Most of those props are decoration. Of the 193, 43 have a snack or drink point within 1.2 m and 150 have none. Many are placed directly with `r.prop` or `r.bench`, not through `vend()`. With the two Physics machines, 45 machines sell. Register those 45. List the other 150 in the audit as "no service", with campus vending as the owner who may open them.

**ION readers.** Two each at the University of Waterloo and Laurier–Waterloo Park stations. The face centre is 1.27 m high and tilted back, with normal (0, 0.6, 0.8) in the post's frame.

**Controls with no placed object yet.** Build one working example of each on a local test bench. Their owners place them in the city, since those positions need surveys that this item does not have. The heights sit in the Ontario 0.90 to 1.10 m band.

| Example | Centre height | Touch surface | Travel |
|---|---:|---|---:|
| Crosswalk button | 1.05 m | 0.050 m round, holdable | 0.003 m |
| Light switch | 1.07 m | 0.033 × 0.067 m rocker | 0.006 m |
| Ticket machine | 1.05 m | 0.20 × 0.15 m touch screen | 0 m |
| Card terminal | 1.05 m | 0.070 × 0.070 m tap area tilted back 0.60 | 0 m |

**Residents.** A resident with a routine that uses a registered control calls `begin`. No resident routine uses any of these controls today, so milestone 3 proves this with test actors only. This item creates no new trips or crowds.

## Art direction

Match the realistic student and the existing machines. The hand has one straight index finger and three relaxed, curled fingers. The thumb rests beside them. The elbow hangs down and out and never locks straight. The wrist bends less than 0.60 from the forearm's line, chosen as a comfortable limit. The other arm keeps its normal idle or walking swing. The chest follows the reaching shoulder by at most 0.10 at normal heights, so a press reads from behind.

Move a real cap, key or rocker. Do not fake a press by flashing a flat texture. Lamps change on contact and keep the owner's colour. The example controls use a dark yellow crosswalk housing with a metal button, a plain white rocker, a grey ticket machine and a black terminal. Invent their simple icons, and do not copy a maker's logo or art from another game. Show no hand cursor, outline or progress ring.

Add at most 200 triangles for a small example control, 1,500 for the ticket machine and 150 for a keypad, and share their materials. Keys of one keypad share one mesh until one moves, so a machine adds at most two draws. These limits are chosen from the simple shapes involved. The present counts and times are in check 12.

Fit the player's hand every step at all distances. For residents over 25 m from the camera, a fit within 0.010 m is enough and may be solved on alternate steps. At 25 m with the 56 degree camera, a 1,440 pixel tall view spans 2 × 25 × tan 28° = 26.6 m, or 0.018 m per pixel. The error is therefore about half a pixel. The arm, cap and light still move at the same times.

## Milestones

```json
[
  {"title": "Press a lift button with a real hand", "goal": "Build the shared press service with stance, turn, reach, contact, miss, cancel and hand choice. Move the standard lift plate and the low mineral button to it, and open the floor picker on contact with no teleport or camera change."},
  {"title": "Keypads, microwaves, dryers and cards", "goal": "Add key sequences and card taps. Vending machines sell on the last key, the microwave and dryer start on contact, and all four ION readers use the shared card reach."},
  {"title": "Crosswalk buttons, switches, ticket machines and terminals", "goal": "Add holding, detent switches and touch screens. Build one working example of each control on the local bench and prove the hooks their owners will use, including use by residents."},
  {"title": "Move every existing control and audit the map", "goal": "Move all remaining lifts, vending machines and push controls, give the two exhibits real buttons, retire the old teleport and fare arm, and prove coverage, reload safety, detail and speed."}
]
```

## Acceptance checks

Milestone 1 supplies `node tools/things/reach-and-press/check.mjs N DIR` and a local-only `walk.pressQA` with reset, pose, control, hands, actors, obstruction, clock, advanceTo, capturePair, trace, fault and dispose. N is the milestone and DIR a fresh output folder. Neither exists today. Later milestones extend both. `advanceTo` must apply the same gate as `frame()`, which skips `update` while the game is paused, travelling or showing the lift picker. `walk.step(dt)` has no picker gate, so do not use it alone.

Set the time as `tools/things/door-handling/check.mjs` does, because replacing `Date.now` alone does not set the game's date. Use Playwright's `page.clock.setFixedTime`, answer the `**/conditions` request with that same time as `clock` and a null `report`, call `walk.clockQA.pin(time, 'Clear')` and `walk.waterloo.set({sky:'Clear', minute:780})`, and replace `Math.random` with a seeded one. A capture harness case instead uses `when: "2026-10-06T13:00:00-04:00"` and `seed: 12345`. Its `when` needs an offset, not Z.

Unless a check says otherwise, use a fresh profile, 960 × 540 pixels at scale 1, muted audio, UTC 2026-10-06T17:00:00Z, Clear weather, minute 780 and seed 12345. Wait for the walk, body, things and the named room to be ready and for one offer to appear. Then freeze, set the pose and step at 120 Hz. Put the chase camera 2.7 m behind with pitch 0.133 and its yaw equal to the student's heading. A tap means E down at the stated time and up 0.05 s later. Allow one step (0.0084 s) on event times, 0.005 m on contact and 0.001 m on set positions. Remove other people except those named. Record event order, serials, root, hand socket, cap depth, camera and money.

Use these poses, in metres east, feet height and south. I visited every start and wide view of this table in the running game at revision `d59661e5`: each start is grounded and clear, at the feet height listed, and each of those views shows the control. Today Snack, Drinks, Microwave and Fare show their prompts there, and neither lift start shows one, because today's call point is elsewhere. In Node every stance was clear of collision blocks. The mirrored stance is clear at Snack and Microwave but blocked at Lift and Drinks. Indoor control heights in the table are from the room's drawing origin. "Wide" is a fixed second camera with its eye 1.60 m above that floor, looking at the control.

| Name | Start | Heading | Control | Wide |
|---|---|---:|---|---|
| Lift, Physics level 1 | 37.21151, 3.460, −86.20834 | −1.107774 | 37.96740, −86.37334 at 1.186 m | 36.71370, −83.95917 |
| Lift far start | 37.03257, 3.460, −86.11901 | −1.107774 | same | same |
| Snack, Physics level 1 | 31.72381, 3.474, −64.84703 | −1.107774 | keypad 32.47970, −65.01203 | 31.22599, −62.59786 |
| Drinks, Physics level 1 | 32.38617, 3.474, −64.19190 | −1.107774 | keypad 33.00765, −63.95449 | 31.75394, −61.54032 |
| Microwave, Renison level 1 | −458.82673, 6.691, 136.06894 | 2.965404 | −459.14524, 136.77402 at 1.270 m | −460.33486, 134.32764 |
| Fare, UW A | 48.66199, 6.061, −386.92078 | −2.526227 | post 49.15106, −385.89981 | 2.2 m back and 1.6 m right of the post |

The bench is local-only, on the Arts court used by character animation. Heading is 2.45. Each wide eye is 2.2 m back and 1.6 m right of its control, as at Fare. One shared eye would put the student in front of the switch, the ticket screen and the terminal. The ground slopes, so set each control's height from the ground at its own stance, not from one shared floor.

| Bench place | Start east, south | Control east, south | Ground at stance |
|---|---|---|---:|
| Height plate | 17.65000, 66.70000 | 17.02533, 67.15650 | 5.6917 m |
| Crosswalk button | 16.72572, 65.93468 | 16.10106, 66.39118 | 5.6475 m |
| Light switch | 15.80144, 65.16936 | 15.17678, 65.62586 | 5.6083 m |
| Ticket machine | 14.87717, 64.40405 | 14.25250, 64.86055 | 5.5732 m |
| Card terminal | 13.95289, 63.63873 | 13.32822, 64.09523 | 5.5457 m |

Drinks starts beside its stance, because a start 0.30 m behind it is blocked. Each start above is 0.30 m from its stance, except Lift far start and Fare, which are 0.50 m away.

1. Milestone 1, normal and wide views at Lift. Tap E at 0.50 s. Tc is 0.10 + 0.30/1.50 = 0.30 s. Expect the pad on the up button at 0.75 s, contact, a lit button and an open floor picker at 0.80 s. The effective height is 1.186 m. The picker must be closed at 0.79 s. Simulation stops while the picker is open, with the finger still on the button. Close the picker without choosing a floor and step on. The hand is free after another 0.26 s of simulation, at simulation time 1.06 s. The root ends at 37.47992, −86.34234. Camera yaw and pitch change by 0. From Lift far start expect contact at 0.50 + 0.433 = 0.933 s. In both views the finger visibly meets the button with a bent elbow.
2. Milestone 1, edge cases at Lift. Repeat check 1 with these changes, resetting between runs. Holding S from 0.65 s ends the step after 0.075 + 0.05 × 1.50 = 0.15 m, with the root 0.60 m in front of the button. The walk away then covers 0.5 × 6.43 × 0.15² = 0.07 m, so the root is about 0.67 m out at 0.80 s. The body has turned 1 − e^(−2.4) = 91% of the way round, far past the 1.20 facing limit, so expect a miss at 0.80 s. Moving the root beyond 1.20 m before 0.80 s gives one cancel. A 0.10 m square of glass placed 0.05 m in front of the button at 0.70 s gives a miss at 0.80 s and finish at 0.98 s. Pressing Escape at 0.60 s opens the map and cancels. Close the map, step on, and the arm is down 0.10 s later. None of the miss or cancel runs opens the picker. In a normal run, a second tap at 0.70 s is discarded and only one picker opens. Do not tap E while the picker is open, because E closes it. Close it, step until the hand is free, and a new tap works.
3. Milestone 1, hands at Lift. With coffee in the right hand, the left hand presses. Its mirrored stance is blocked, because a collision block leaves only 0.214 m clear there, less than the 0.299 m body radius. Stances 0.10 m to either side are blocked too. The one 0.10 m further back has 0.314 m clear and is used. It is 0.38 m to the side and 0.20 m ahead of the start, so d = √(0.38² + 0.20²) = 0.429 m, Tc = 0.10 + 0.286 = 0.386 s and contact is at 0.886 s. The coffee stays upright and in hand. With the 1,500 g household books in both hands there is no lift offer. E causes no begin, refusal, cap travel or dropped book. Then empty the hands, stand at the stance and turn the body π/2 away while the camera still faces the button. Contact comes 0.362 s after the tap.
4. Milestone 1, heights on the bench. Set the plate in turn to 0.72, 0.735, 0.90, 1.10, 1.425 and 1.65 m above the ground at its stance, 5.6917 m. Tap at 0.50 s and expect contact at 0.80 s each time, within 0.005 m, with the pitch and lean in the height table within 0.02. Set it to 0.70 and 1.66 m and expect no offer. The feet stay on the ground and the hand does not enter the plate's post.
5. Milestone 2, normal and wide views at Snack, then Drinks. Give the student empty hands, no `life.product` and enough money for one item, and reset these for each machine. Tap at 0.50 s. Expect the first key at 0.80 s and the second at 1.08 s, with exactly one charge and one item at 1.08 s and finish at 1.34 s. The `collect` motion starts only after that finish. The keys are 2 then 1 at Snack and 1 then 0 at Drinks. Block the second key at 0.95 s in another run. Expect a miss at 1.08 s, no charge, no item and a cleared entry. With too little money expect contact then refusal at 1.08 s and an unchanged balance. With coffee in hand expect no offer.
6. Milestone 2 at Microwave, registered with its counter block as `Space.terminal` and a 0.10 m backing depth. Tap at 0.50 s. Expect the start button, lamp and first beep at 0.80 s, not 1.05 s. The lamp then stays lit for 4.367 − 0.25 = 4.117 s, until 4.917 s. The student stands clear of the counter by at least the 0.299 m body radius. In the laundry place the student at the playable dryer's stance and expect its green light on contact.
7. Milestone 2 at Fare. With a valid WatCard and `life.validatedAt` cleared, tap at 0.50 s. Stance is 48.95062, −386.51250. Tc is 0.433 s, so the card is flush at 0.933 s, the ring turns green then, and the card is hidden at 0.933 + 0.17 + 0.18 = 1.283 s. Tap once more without clearing it and expect a dark ring and the lower tone at contact. Clear it again and repeat at each of the other three readers from their equivalent starts, 1.116 m in front of the post. With no card there is no offer. Both platform ends must work with the card on the front of the reader.
8. Milestone 3, normal and wide views at the bench. At the crosswalk button hold E from 0.50 to 1.90 s. Expect a call at 0.80 s, one `held` at 1.80 s, release at 1.90 s and finish at 2.08 s. Hold for 5 s and expect forced release at 3.80 s. A tap gives a call and no `held`. At the switch tap twice, at 0.50 and 2.00 s. The rocker and test lamp change together at 0.80 s, and again 0.30 s after the second tap. Tap the ticket screen and expect its next page at 0.80 s. Tap the terminal with a card and expect one approval at 0.50 + 0.35 = 0.85 s.
9. Milestone 3, two people at the crosswalk button. `pressQA` creates the resident as a test actor that calls `begin`, since no city resident uses these controls today. Start that resident at the same time as the player, with the resident not yet touching. The resident gives way and the player's contact stays at 0.80 s. Repeat with the resident's simple press touching at 0.75 s and ending its dwell at 0.83 s. The player's contact must follow that release and come no later than 0.80 + 0.26 = 1.06 s. No bodies or hands overlap. Exercise typed test owners for a junction acknowledgement, lamp group, bus stop control on a frame moving at 1 m/s, handover and animal patch. Each receives a valid plan or one named refusal.
10. Milestone 4, coverage. Run `audit()` over every room and city place. Every lift, selling machine, real push control and fare reader named in Coverage appears once, is reachable from at least one clear stance and touches within 0.005 m. Expect 45 selling machines, and 150 props listed once each as "no service". Print the total for each kind beside the counts in Coverage and explain any difference. No migrated control may still teleport the root by more than 0.02 m in one step or change the camera. The points listed as staying keep their old motion. Capture normal and wide views of each control kind.
11. Milestone 4, reload and failure at Snack. Unload the room at 0.95 s, between the keys, and reload at 1.50 s. Expect one cancel, no charge, one new registration and no effect from an old reply sent at 1.60 s. Send the same successful reply twice in a new purchase and expect one charge. Make `activate` throw once. The hand is free by finish and the next press works.
12. Milestone 4, detail and speed. At the bench put eight residents 25 m from the camera, all pressing. Capture full and reduced solving at contact from the same camera at 1,440 pixels high. Expect the same outline, lights and timing, and no visible difference. The residents are test actors, as in check 9. For speed use Lift, then the bench with those residents. Today, on another Mac than Ralph, one render with a one-pixel readback takes 89.0 ms (90.2 at the 95th percentile, 539 draws, 2.74 million triangles) at Lift and 23.1 ms (24.6, 434, 3.93 million) at the bench without those residents. Record the disabled time first on Ralph. On Ralph run five warm-up frames and then 20 timed renders with the module disabled and enabled on the same build. Allow at most 2 ms more at the 95th percentile. That is door handling's limit, chosen here and not measured for this work. Then use every migrated control 20 times and expect no remaining layers, reservations or listeners.

## Out of scope

* Door handles, push plates and gate readers, which door handling owns.
* Lift cars, floor travel and the lift picker's design.
* Prices, bank balances, fares, stock and screen menus.
* Signal timing and surveyed positions for crosswalk buttons, light switches, ticket machines and shop terminals.
* Picking up the vended item, handing things to people and petting animals beyond the planning hook.
* Typing on phones and computers, playing instruments and pushing people, swings or carts.
