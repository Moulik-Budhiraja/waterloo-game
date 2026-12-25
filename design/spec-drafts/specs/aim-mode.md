# Precision aim for throwing, photos and pointing

## Summary

Holding the right mouse button with an item that can be aimed brings the camera in over the player's shoulder, narrows the field of view, slows the look rate and turns the body to face the aim point. The arms rise into a pose that suits the item, and a small reticle replaces the crosshair dot. The same mode serves throws, phone photos, pointing with an empty hand and shining a torch. Each use registers a profile, so firearms, cameras and binoculars can join later without a second aiming system. Releasing the button lowers the arms and gives back the exact view the player had chosen. The mode works everywhere the player can stand in Waterloo and Kitchener, on mouse, gamepad and touch.

## References

I decoded the GIF files below and counted their frames. Each interval is a frame difference multiplied by the frame delay stored in the file. I did not play video, and a re-encoded GIF can lose frames, so treat each count as good to one frame either way.

* [GTA V aiming at night](https://tenor.com/view/shoot-gta-grand-theft-auto-role-play-gif-17433763), 7 June 2020, 298 frames at 20 fps. The event "arms start rising" is frame 146 (7.30 s) and "weapon level at the head" is frame 154 (7.70 s), which is 8 frames or 0.40 s. The event "camera starts to push in" is frame 154 and "framing stops changing" is frame 159 to 160 (7.95 to 8.00 s), which is 5 to 6 frames or 0.25 to 0.30 s. On exit the arms are up at frame 230 and down at 233 to 234, which is 0.15 to 0.20 s. The figure shrinks until about frame 243, so the camera exit is at most 0.65 s, an upper bound because the view also pans. While aimed, the figure stays in the left 35% of the picture.
* [GTA V launcher](https://tenor.com/view/aim-bazooka-standing-smoke-gta5-gif-13567343), 21 February 2019, 101 frames at 0.06 s each. "Launcher starts to swing up" is frame 8 (0.48 s) and "level on the shoulder" is frame 19 (1.14 s), which is 11 frames or 0.66 s. The camera push runs from frame 19 to 28, which is 9 frames or 0.54 s. The pull back runs from about frame 34 to 44, which is 0.60 s. Take from it that a heavy item is slower to raise.
* [GTA V aimed framing, first clip](https://tenor.com/view/gun-drawn-aiming-investigating-gta5-noughtpointfourlive-gif-13806595), 27 March 2019, 34 frames at 0.06 s, and [second clip](https://tenor.com/view/shooting-shots-fired-shooting-tire-aiming-gta5-gif-13806590), 27 March 2019, 29 frames at 0.05 s. Both hold the figure in the left third with a small central reticle. Neither shows a transition.
* [Hitman briefcase throw](https://tenor.com/view/hitman-throw-briefcase-jetski-gif-15758520), 9 December 2019, 105 frames at 0.06 s. "Case hanging at the hand" is frame 3 (0.18 s) and "case cocked at the shoulder" is frame 9 (0.54 s), which is 6 frames or 0.36 s. The case stays cocked through frame 12 (0.72 s) and is "clear of the hands" at frame 15 (0.90 s), which is 3 frames or 0.18 s. The clip cuts at frame 20 (1.20 s) with follow-through still visible, so it lasts at least 0.30 s.
* [Rogue Company close aim](https://tenor.com/view/rogue-company-overkill-gif-26136431), 5 July 2022, 126 frames at 0.10 s. The view closes from frame 33 to 35 and opens from frame 94 to 96, which is 0.20 s each way.
* [Alan Wake 2 torch aim](https://tenor.com/view/alan-wake-2-saga-anderson-gameplay-alex-casey-alan-wake-gif-3237585069820522399), 26 May 2023, 186 frames at 0.03 to 0.04 s. The pool of light stays centred on the aim and the figure stays in the left 40% of the picture. It shows no transition.
* [Dead by Daylight flashlight](https://tenor.com/view/dead-by-daylight-dbd-flashlight-save-meg-gif-1547139331596948209), 22 June 2023, 111 frames at 10 fps, counted in the [held item spec](held-item-use.md). The arm is back at frame 21, a patch is lit at frame 23 and the cone is trained at frame 25, which is 0.20 s for each part.
* [Zoom sensitivity from field of view](https://dredyson.com/the-hidden-truth-about-zoom-sensitivity-scaling-in-game-development-why-fov-based-sensitivity-compensation-using-tangent-math-matters-more-than-you-think-a-complete-technical-deep-dive-and-proven-f/), 15 May 2026. Take the rule that look sensitivity is multiplied by the tangent of half the current field divided by the tangent of half the base field, read on every frame of the blend.
* [GTA V field of view pack builder](https://github.com/avoidmemories/GTA-5-FOV-Modpack-Builder), read December 2026. GTA V stores separate fields for its follow and aim cameras, which supports a field per profile.
* [GTA V controls](https://gta-top.com/en/gta-5/controls) and [Snapmatic](https://gta.wiki/w/Snapmatic), read December 2026. The left trigger aims, and photos are taken from a phone held up in front of the player.

I found no usable footage of a phone camera being raised in GTA V or of the GTA Online pointing gesture. The phone's raise time comes from the [phone spec](phone-in-hand.md). The pointing pose uses the common raise time below and is marked chosen.

The interfaces come from these project specs, all dated December 2026: [third person camera](third-person-camera.md), [locomotion gaits](locomotion-gaits.md), [comfort options](control-and-comfort-options.md), [crosshair](crosshair-and-target-feedback.md), [gamepad](gamepad-controls.md), [phone in hand](phone-in-hand.md) and [held items](held-item-use.md).

## Player experience

The player walks through Waterloo Park with a takeaway box in the right hand and holds the right mouse button. The view starts moving on the next update. In a quarter of a second it slides in beside the right shoulder and the lawn ahead grows a little larger. The character turns towards the spot under the centre of the screen while the box comes up beside the ear. The crosshair dot becomes a thin ring, faint at first, that turns bright when the arm is ready 0.30 s after the press. The mouse feels steadier. The left button throws. Releasing the right button lowers the arm and returns the camera to the same distance and shoulder as before.

With an empty hand the same button makes the character point. The arm extends and the hand follows whatever is under the reticle as the player looks round. With the phone camera open the phone comes up in front of the chest and the reticle becomes four corner brackets. With a torch lit the beam swings to the centre of the view and stays there, so the player lights what they look at. Shift still quickens the step but does not start a sprint. The character can walk forwards, sideways and backwards while the chest stays on the aim.

A good version answers the press at once, never jumps when the button is tapped, and keeps the character out of the way of the target. The hand, the light and the body agree with the centre of the screen. A bad version waits for the arm before moving the camera, snaps the field of view, leaves the mouse too fast when zoomed, or hides the target behind the head. It also lets the character throw into a wall that the camera sees past without warning. This spec shows a small cross on such an obstacle. The mode makes no sound of its own. Sounds belong to the items.

## Behaviour and numbers

### Profiles

A profile holds the camera and pose for one kind of aim. The distances and sides below are chosen to place the figure in the left third to 40% of a 16:9 picture, as the GTA V and Alan Wake 2 clips do. The fields are chosen to give visible narrowing without hiding nearby traffic. Precision factors are chosen, with the finer uses slower than the gestures.

| Profile | Distance | Side | Vertical field outdoors | Vertical field indoors | Precision factor |
|---|---|---|---|---|---|
| throw | 1.90 m | 0.50 m | 45° | 52° | 0.80 |
| photo | 1.50 m | 0.50 m | 45° | 52° | 0.80 |
| point | 2.40 m | 0.46 m | 50° | 56° | 0.90 |
| torch | 2.20 m | 0.48 m | 50° | 56° | 0.90 |

These replace the follow view's distance of 2.70, 4.85 or 7.20 m, its 0.42 m side and its field of 55° outdoors or 68° indoors. The pivot, pitch limits of −0.38 to 1.22 rad, pivot rule and smoothing stay as `third-person-camera` defines them. The pivot rises above the player's 1.60 m eye point by k = 0.18 × distance × tan(field/2).

The side keeps the sign of the player's chosen shoulder. The X key swaps it during an aim with the camera spec's 0.20 s blend and the new side persists afterwards. The camera never swaps shoulders on its own. The bracket keys and wheel do not change the distance during an aim, and the stored distance stop is unchanged.

In portrait the camera spec's weight p applies. The side is multiplied by (1 − 0.535p) and the field gains 5°·p. The running addition of 4° fades to zero over the aim blend.

At 640×360 the head's horizontal offset is side × 180 / (distance × tan(field/2)). For throw outdoors that is 0.50 × 180 / (1.90 × 0.4142) = 114.4 px, so the head centre is at x = 205.6. For photo it is 144.9 px, for torch 84.2 px and for point 74.0 px. Indoors the values are 97.1, 123.0, 73.9 and 64.9 px. The smallest, 64.9 px, less a head half width of 19.7 px leaves 45.2 px of clear space beside the centre. In a 360×780 portrait picture the throw field is 50°, the side is 0.2325 m and the head is 102.3 px from the centre with a half width of 61.6 px, which leaves 40.7 px.

### Field and comfort setting

Let B be the comfort option's outdoor field, 45° to 75° with 55° as the default. The profile field v becomes 2·atan(tan(v/2) × tan(B/2) / tan(27.5°)). At 55° nothing changes. At 45° throw outdoors is 36.5° and point outdoors is 40.7°. At 75° throw indoors is 71.4° and point indoors is 76.2°, or 81.2° in portrait. Every result is inside the camera spec's limits of 35° and 95°.

### Look rate

The look gain is lerp(1, precision, w) × tan(v/2) / tan(f/2). Here w is the camera blend weight, v is the field on this update and f is the follow field for the same place. Neither v nor f includes the running addition. Both include the portrait addition. At w = 0 the gain is exactly 1.

| Default field | Gain | Yaw per unit | Pitch per unit |
|---|---|---|---|
| throw or photo, outdoors | 0.6366 | 0.002546 rad | 0.002292 rad |
| throw or photo, indoors | 0.5785 | 0.002314 rad | 0.002083 rad |
| point or torch, outdoors | 0.8062 | 0.003225 rad | 0.002902 rad |
| point or torch, indoors | 0.7095 | 0.002838 rad | 0.002554 rad |

The gain applies to mouse, arrow keys, stick and touch. The separate aiming percentage in the comfort options is multiplied in `Controls` and is not applied again here. Turning by the same number of units never moves the view the wrong way, because every factor is positive.

### Blend timing

| Part | In | Out | Source |
|---|---|---|---|
| Camera, field and gain | 0.25 s | 0.35 s | In from GTA V, 0.25 to 0.30 s. Out is chosen between 0.20 s and the 0.65 s upper bound. |
| Arm raise and lower | 0.30 s | 0.20 s | Raise is chosen between the phone's 0.30 s and Hitman's 0.36 s to suit the quicker camera. Lower is from GTA V. |
| Heavy registered item | up to 0.66 s | 0.20 s | GTA V launcher. |
| Reticle change | 0.10 s | 0.10 s | Chosen so that it finishes before the camera does. |

Every blend uses S(u) = u²(3 − 2u). GTA V starts its camera after the arms. This spec starts them together so that the player sees an answer at once.

A blend that is reversed continues from its present value. On release at weight w₀ the weight falls to zero in max(0.10 s, 0.35 s × w₀). On a new press it rises to one in max(0.10 s, 0.25 s × (1 − w₀)). The arms use the same rule with 0.20 s and 0.30 s. The 0.10 s minimum is chosen to avoid a visible snap.

With reduced motion the camera, field and gain change in one update. The arms still take 0.30 s because they carry the readiness rule.

### Aim point

After the camera's obstruction resolver has produced the final eye, cast the centre ray from it. In `src/main.ts` a feature's `update` runs at `host.update`, before `chase.tick` moves the camera. So compute Q in the camera spec's `followPresented` callback, after the final eye and before `life.pose` applies the arm layers. The arms use this frame's Q. The feet use it on the next update, one tick later.

Start the ray at the player's depth along the view so that nothing behind the player can be hit. The aim point Q is the first accepted hit within 100 m. When nothing is hit Q is 50 m along the ray. Both lengths are chosen: 100 m exceeds any hand throw and 50 m makes the shoulder offset only 0.01 rad.

Use `ray(from, to, filter)` of the `physics-and-ragdoll` service. It returns every hit sorted by `fraction`. The filter must drop the player's own proxies, which have the id `player` and the owner `throw-target` or an owner that starts with `rig/`, and the held item. `physics.viewCast` cannot replace it, because it exists only inside rooms, returns only a fraction and does not report glass.

Closed glass stops the ray for throw. Photo, torch and point see through it. A pane is a hit whose `part` is `glass`. A closed door leaf is reported as `door` with no glass mark, so today a glazed door stops all four profiles. Seeing through it needs a glass mark from `door-handling` and is not part of this item. Walls, floors and closed solid doors stop every profile. An open doorway does not.

The service never returns water for this ray. Intersect the ray with the water level where `physics.wet` is true and use that point when it is nearer than the first hit.

The cost of a 100 m ray has not been measured. The service first collects everything in the ray's bounding box, so a long diagonal ray can load much terrain. Milestone 1 measures it before anything else. If it is over budget, cast in lengths of 12.5 m, a chosen value, and stop at the first accepted hit.

### Facing

Let r be Q's sideways distance from the body axis and h its forward distance, both horizontal and measured in camera yaw. The body yaw target is camera yaw − atan(r / max(h, 2.00 m)). The 2.00 m floor is chosen so that aiming at one's own feet does not spin the body. The largest correction is atan(0.50 / 2.00) = 0.245 rad.

`locomotion-gaits`, not yet built, will turn the feet and the torso towards that yaw through `setFacing`. Its torso limit is 60°. Today `target` in `src/things/player-controller/drive.ts` turns the heading only towards the direction of movement, so a standing player never turns, and its limit of 11 rad/s applies only while `easeTurnUntil` is in the future.

Milestone 2 therefore adds the fallback. The controller intent gains an optional `facing` yaw. When it is present, `target` eases the heading towards it with the existing 1 − exp(−16h) step, limited to 11 rad/s, whether the player walks or stands. `Walker.tick` in `src/physics.ts` gets the same branch, because it is used when the controller is not. With no `facing` both behave exactly as now. The aim never writes `p.heading` itself. Other code does, in `throws.ts`, `connections.ts`, `life.ts` and `satchels.ts`, and those actions either end the aim or are handled under throwing below.

The aim is ready when the arm raise is complete and the body or torso is within 60° of the target. A player who was facing the other way with the fallback turns π rad. They come within 60° after (3.1416 − 1.0472) / 11 = 0.190 s, so readiness is still set by the arm at 0.30 s. With the finished gait, a half turn takes two steps and readiness comes when the gait reports it.

### Movement

While aiming, the speed limits are those of `locomotion-gaits`: 1.4 m/s forwards and 1.0 m/s sideways or backwards, or 3.0, 2.0 and 2.0 m/s with Shift held. Until it exists, limit the speed to 1.4 m/s, or 3.0 m/s with Shift, in every direction. The controller has no speed limit that this item may set, because `Profiles.bind` accepts only `locomotion-gaits` and `apply` accepts only the snow and wading items. Scale the movement input instead, where `src/main.ts` passes it through `city.propMotion` at line 734. First reduce its length to at most 1. Then multiply it by 1.4 / 1.93 = 0.7254, or by 3.0 / 5.8 = 0.5172 with Shift. Slow ground lowers the result further, as it does now. There is no sprint during an aim. A jump keeps the aim. Arbitration refuses the intent `use` in the air, so the aim's own primary offer uses the intent `look`, stores the press and tests the throw permission after the landing.

### Poses

Hand positions are in metres right, up and forward of the midpoint between the shoulders, in body yaw. They mirror for a left-handed grip.

| Profile | Right | Up | Forward | Source |
|---|---|---|---|---|
| throw | 0.26 | 0.22 | −0.08 | Chosen, beside the ear as in the Hitman clip. |
| photo | 0.14 | 0.00 | 0.42 | The phone spec's camera target. |
| torch | 0.24 | 0.06 | 0.40 | Chosen, so that the hand stays clear of the reticle. |
| point | on the line to Q | | 97% of arm length | Chosen, so that the elbow does not lock. |

The pitch of the line from the shoulders to Q is shared between the spine and the arm. The spine takes 30% of it up to 20°. The arm takes the rest up to 50°. At the lowest view of 1.22 rad, or 69.9°, the spine takes 20° and the arm 49.9°. Beyond those limits the pose stops while Q stays exact.

The pose plays on the upper-body mask through `playLayer`, so the legs keep their own motion. These rules come from `src/things/character-animation/layers.ts`:

* A later layer of the same kind on the same joints is refused with `occupied`. `held-props-and-grips` keeps looping `held` layers for the items it grips. The aim must change that grip's target and not start a second `held` layer. For food the hook is `hands.prepareGrip` in `src/things/held-props-and-grips/orders.ts`, which calls `service.targets(token, {…, pose})` each frame and takes the aim's hand pose while an aim runs. The chicken boxes `rocks`, `sticks` and `half` are posed by `src/gestures.ts` instead, so they need the same change there.
* Every target needs a `sweep` function, or the layer stops with the status `missing`. The statuses `blocked` and `unreachable` also stop it. Pull the hand back from a wall and inside the arm's reach before submitting the target.
* A stopped layer always fades in 0.10 s. The 0.20 s lowering is done with the layer's `envelope`, and the layer is stopped when that reaches 0.
* `readSocket` called during `update` gives the hand of the previous frame.

The resident rig has no finger bones and no morphs, so a finger cannot be straightened or curled. The point pose aims the open hand, with the line from the grip to the `fingertip` socket on Q. A curled fist with one straight finger waits for a resident model that has fingers.

### Reticle

The reticle is an inline SVG with the id `aim-reticle`, centred on the canvas. It is white, #FFFFFF, with a 1 px outline in #101418 at 0.6 opacity. Its opacity is 0.45 before ready and 0.90 when ready. All sizes are chosen to fit inside the 22 px half square that the crosshair spec keeps clear.

* Throw has a 3 px dot inside a ring of 14 px diameter with a 1.5 px stroke.
* Photo has four corner brackets around a 40×28 px rectangle, with 8 px arms and a 1.5 px stroke. With half the stroke and the 1 px outline they reach 20 + 0.75 + 1 = 21.75 px from the centre.
* Point has a 4 px dot.
* Torch has a 3 px dot.

An obstacle can stand between the hand and Q while the camera sees past it. Cast a segment from the item's socket to Q. When it hits something more than 0.10 m short of Q, draw a 10 px cross with 1.5 px strokes where that obstacle projects on the screen and publish the point as `blocked`. The 0.10 m margin is chosen to ignore the surface of the target itself. The mode warns and never refuses. The profile's owner decides what a blocked use does.

### Which profile applies

The item in hand decides, in this order:

1. An open phone camera uses photo.
2. A lit torch or phone light uses torch.
3. An item whose owner registered its own profile uses that profile.
4. Any other one-hand item of at most 5 kg uses throw. The limit is chosen as the heaviest thing most people throw from beside the ear.
5. An empty hand uses point.

An open book, an open umbrella, a two-hand tool, an item over 5 kg and a carried person or animal have no profile unless their owner registers one. The right button then does nothing and the crosshair dot stays.

### Timeline of one aim and throw

Times are from the press of the right button.

| Time | Event |
|---|---|
| 0 | The winner of the press is latched. `aimStarted` is published. Camera, gain, facing and arms begin. |
| 0.25 s | Camera weight is 1. |
| 0.30 s | Arms are up. `aimReady` is published and the reticle turns bright. |
| any later time t | Left press while ready. Input arrives between updates, so the profile's owner receives `use` on the next update, at most one tick later. |
| t + 0.18 s | The object leaves the hand (Hitman, 3 frames). The aim is final on this update. |
| t + 0.48 s | Follow-through ends after 0.30 s, the shortest length the clip supports. |
| release | `aimEnded` is published with the reason `released`. Arms are down in 0.20 s and the view is restored in 0.35 s, when `aimRestored` is published. |

One left press made before ready is stored and delivered on the ready update. Further presses before ready are ignored. If the right button is released while a use is stored or running, the aim holds until the owner calls `finish`, for at most 1.00 s after the release. If the owner has not finished by then, a use that has not left the hand is cancelled and the aim ends. The 1.00 s limit is chosen to cover the longest ready wait of 0.66 s plus 0.18 s of release, with 0.16 s spare.

A right tap shorter than 0.30 s with no stored use only raises and lowers the arm.

During an aim a left click never eats, drinks, reads or toggles the light. Eating and drinking are `primary` offers of priority 0 in `src/main.ts`, so the aim registers its own `primary` offer with a higher priority while a profile other than point is active. In the point profile it makes no `primary` offer. The punch then wins the click by itself, and the aim ends when arbitration's `subscribe` reports the `begin` of the punch. The player can always throw a punch at once.

### Throwing before `throw-objects` exists

Until `throw-objects` is built, `use` in the throw profile releases today's food items through `Throws`. `reserve()` returns nothing or a ticket that works once, and `ticket.release({velocity, spin})` returns true when the item left. The ticket dies when the item, hand, room or remaining portions change. `reserve()` refuses while the player sits, reads, swims, mantles, drives, is in custody, carries a person or is in another motion. The horizontal speed stays at 5 m/s for a 0.65 kg product and 9 m/s for lighter ones. The vertical speed stays at 3 − 3 × pitch m/s, with pitch in radians. At the limits that is 4.14 m/s upwards at −0.38 rad and 0.66 m/s downwards at 1.22 rad. The spin stays 6 rad/s about the item's own x axis, as `launch` computes it.

`release` adds no inherited velocity when it is given a velocity. The caller must therefore add the player's (vx, vy, vz) itself. The T key throw inherits the item's own frame-to-frame velocity, which includes arm swing. The aimed throw leaves the arm swing out, so that it goes where the reticle points. The horizontal direction runs from the hand to Q instead of along the camera yaw.

A successful `release` today also sets `p.heading = cam.yaw` and `city.strike`. The first would turn the body by up to 0.245 rad off the aim target in one tick. The second starts the old 0.46 s arm swing over this pose. Milestone 3 gives the release argument an optional `heading` and a `gesture: false` flag, and both effects stay as they are when the argument is absent. The 0.48 s wait before a punch that `city.strike` also gives must be kept.

The arc can land short of Q or beyond it. `throw-objects` will solve the arc. Only food works with `Throws`. Any other item can be aimed, but gives no throw, and the reticle stays at 0.45 opacity to show that.

## States and edge cases

The states are idle, raising, ready, using, lowering and denied. Raising goes to ready, to lowering on release, or to denied when it is cancelled. Ready goes to using, lowering or denied. Using returns to ready when the hand still holds an aimable item. When the throw emptied the hand, the state goes to lowering with the reason `spent` once follow-through ends. An empty hand does not change to pointing under a held button. Denied lowers the arms and ignores the button until it has been released and pressed again.

**Cancelling.** The aim ends with a named reason when the player starts swimming, climbing or mantling, falls into a ragdoll, is knocked down, is taken into custody, enters a driver's seat, opens a menu or map, loses window focus, starts fast travel, or drops or swaps the item. The player cannot die today, but falls unconscious at zero health and wakes later. The reason `death` is reserved for a later item. The camera part is restored over the ordinary 0.35 s, except that travel, death and a camera reset restore it in one update. A stored use is dropped. An object already released is not affected.

Arbitration cancels its own press only for menus, lost focus, a player who is down, restraint and travel. The aim must watch `player-activity-state` for swimming, climbing and driving, and the item in hand, by itself. Window blur reaches the aim through arbitration's `cancel`, from the listeners in its `thing.ts`. It does not come through `Controls.clear()`, which clears only the jump.

Opening the map sets `paused`, and no update runs until it closes. `aimEnded` is sent at once with the reason `menu`. The restoration and `aimRestored` follow after the map closes, starting from the weight at which it opened.

**Fights.** `aim-mode` owns the right mouse button through one service named `secondary`. On a press, menus and blocked input refuse it first. Next, `block-and-dodge` takes it if the player is in an engaged fight and has empty hands or an item registered with `guards: true`. Otherwise an aimable item aims, and otherwise empty hands point. The winner keeps the button until it is released, even when a fight begins during the hold. Until `block-and-dodge` exists nothing claims the guard, so empty hands point during a fight.

**Seats.** A seated player can use point, photo and torch. The body stays with the seat, the torso turns at most 60° each way, and Q beyond that range leaves the pose at its limit and the aim not ready. Throw is refused in a seat. On a moving bus or train Q and the hand are computed in the same update as the cabin.

**First person.** `first-person-view` keeps its own eye. The aim then skips distance and side, keeps the field and gain, and shows the same reticle.

**Walls and tight rooms.** The camera spec's safety step shortens the distance and can move the camera on its own terms. The aim never overrides that result, and Q always comes from the final eye. If the camera comes so close that the player fades, the reticle and pose stay.

**Floors and stairs.** The profile changes between its indoor and outdoor field with the follow camera's own 0.20 s blend. Stairs keep the aim.

**Press once.** When the comfort option `aim` is set to press once, the first press starts the aim and the second ends it. Every cancel reason clears the latch.

**Touch.** An Aim button appears in the auxiliary slot when the held item has a profile. It is 48×48 px, above the 44 px minimum of the touch layout. A tap under 0.20 s that moves less than 11 px latches the aim, and a second tap ends it. Holding and dragging aims and looks with the same finger and ends on lift. The primary button's label becomes Throw or Photo through the localized text system. Losing the touch cancels the aim.

**Gamepad.** The left trigger aims through `pads.bindAction('aim')`. It counts as pressed at 0.30 and as released at 0.20, from the gamepad spec. If mouse and trigger are both held, the aim ends when both are up.

**Failure.** A feature whose `setup` throws stops every feature and the game. `setup` must therefore treat each optional item as possibly absent and must not throw for it. The one hard requirement is `third-person-camera`, so this item cannot ship before it. An error in `update` removes this feature and those that depend on it, while the rest of the game continues. Its `ctx.onCleanup` handlers must then restore the camera, the dot, the facing, the speed and the arm layer. If the pose layer is refused or its clip is missing, the arm target is solved directly on the hand, one console warning is written, and the mode continues. If another owner takes the arm layer during an aim, the aim ends with `occupied`. If the camera contribution is refused, the body, gain and reticle continue with the follow view, and the gain uses the follow field. If a profile's owner throws an error, its profile is removed, the aim ends with `error`, and the button remains usable. Each aim has a serial. A late phone-ready, release or finish carrying an older serial is ignored.

**Reload.** Nothing is saved. After a load the state is idle, and a right button that was already down needs a fresh press. The shoulder side and comfort options are saved by their own specs.

**Time, weather and season.** They do not change the aim.

**Contacts.** The aim makes no contact and applies no force. A raised hand that would enter a wall is pulled back along the arm until it is 0.02 m clear, and the wall is unaffected. The 0.02 m is chosen to hide contact shimmer.

## Interfaces

### Provided

The module is `src/things/aim-mode/`. Its `thing.ts` exports the id `aim-mode`, and other features reach the service with `ctx.get('aim-mode')`. `walk` exists only with `?qa`, and `walk.things` has a fixed set of members, so tests read the service through the capture adapter. Everything in this list is new.

* `register(owner, profile): () => void` adds a profile. A profile has a kind, an `accepts(item)` test, distance, side, two fields, precision, raise time up to 0.66 s, hand target, transparent-glass flag, `guards` flag, reticle and `use(aim, finish)`. A value outside the limits in this spec is refused with an error.
* `request(source, kind): Token | reason` starts an aim without the mouse, and `Token.release()` ends it.
* `read()` returns the serial, phase, kind, camera weight, ready flag, eye, unit direction, Q, hit object, hand origin, blocked point or null, and body yaw. It is updated once per frame after the camera is final.
* `subscribe(listener)` delivers `aimStarted`, `aimReady`, `aimUsed`, `aimEnded` with its reason, and `aimRestored`, in that order. `aimReady` and `aimUsed` are absent when they did not happen.
* `setSway(owner, reader)` adds a yaw and pitch offset. The combined size is limited to 0.02 rad, chosen as about 9 px at 45° in a 360 px picture.
* `pose(actor, kind, Q)` applies the same pose to any resident without a camera.
* `secondary.claim(owner, test, down, up)` is the one route for the right mouse button and left trigger.
* `aim.observed` publishes the actor, kind, origin, direction, target and start time once point or photo has been ready for 0.30 s, and again when it ends. The delay is chosen so that a passing tap does not make residents react. Nothing listens to it today. `perception` accepts only strikes, projectiles, driving, entries, crashes, bags, purchases and swings, and gossip carries only the station shove story. Residents do not notice pointing or photos until a later item adds a kind for them.

`register` and `request` return or throw a named refusal for an unknown kind. They never ignore it. Listeners run after the frame's aim is complete, and an error in one is logged and does not stop the others.

### For the items that depend on this one

* **throw-objects** registers the throw profile's `use`. It reads the hand origin, Q and `blocked`, and owns weight, arc, speed, preview line, spin and the release animation. The T key stays with it and with today's `throwItem` until then.
* **phone-camera-photos** registers photo and calls the phone spec's `requestCamera`, `readCamera` and `releaseCamera`. It can take a full-screen viewfinder through `requestView` while this mode keeps the body, gain and facing, and it passes its own field to the gain.
* **handheld-light** reads the hand origin and Q each frame to aim its beam.
* **cameras-binoculars-and-drones** registers narrower profiles. The field limit of 35° belongs to the follow camera, so longer zooms use `requestView` and pass their field to the gain.
* **shooting-and-gunplay** registers its weapons with their own raise time and adds recoil through `setSway` and its own look impulses.

Related items use the same calls. `emotes-and-gestures` starts pointing from its wheel through `request` and makes residents look along `aim.observed`. `exertion-feedback` uses `setSway`. `head-look-at` reads Q. `block-and-dodge` claims `secondary`. `melee-targeting` yields its framing during an aim. None of these items is built.

### Used from other items, with fallbacks

| Hook | Owner | Until it exists |
|---|---|---|
| `submitFrame(owner, serial, values)` between the engaged group and the effects, `followPresented`, the distance stops and the X key | third-person-camera | Not built. It is a dependency and must be built first. Today's `src/camera.ts` has a free distance of 2.7 to 7.2 m and no shoulder side. |
| `setFacing(owner, reader)` | locomotion-gaits | Not built. Use the optional `facing` yaw that milestone 2 adds to the controller intent. |
| `suppress(owner, reason)` | crosshair-and-target-feedback | Hide `#crosshair` with a class and remove the class on exit. |
| `comfort.define`, `active` and `settle` | control-and-comfort-options | Use hold, a base field of 55° and 100%. |
| `bindAction('aim')` | gamepad-controls | No trigger support. |
| auxiliary touch slot | touch-hud-layout | Place the button 8 px above the primary button. |
| `requestCamera` | phone-in-hand | Move the held phone to the photo hand target. |
| lit torch state | held-item-use | A test torch in the capture adapter. |
| `playLayer`, `setTargets`, `stopLayer` and `readSocket` | character-animation | Built, with the limits given under Poses. |
| `targets(token, {pose})` for a gripped item | held-props-and-grips | Built. |
| `ray` | physics-and-ragdoll | Built. It does not return water. |
| `reserve` and `release` | `Throws` in physics-and-ragdoll | Built for food only. |
| the `secondary` slot | interaction-arbitration | Not built. Milestone 1 adds it. |

In this table every owner from `third-person-camera` to `held-item-use` is a spec without code.

### Existing code

* `src/things/interaction-arbitration/index.ts` knows only the slots `interact` and `primary`. Add `secondary` to `Slot`, `slots`, the winner pair, the binding (`Mouse2`), the glyph and the touch rule in `project()`. Only an offer with a `policy` hears its release, so the aim's offer has a policy that holds until `release` or `cancel`. After a cancel the resolver forgets the press, so a button still held cannot restart the aim.
* `src/input.ts` handles only mouse button 0 in `mousedown` and `mouseup` and already prevents the context menu. Add button 2 to both and send it through `arbitration.edge('secondary', …, 'Mouse2', 'mouse')`. Give it the guards that button 0 has: paused, suppressed, touch-made events, the click that takes the pointer back, and Alt, Ctrl or Meta held. The look gain must multiply both `cam.rotate`, for mouse and touch, and the arrow keys, which change `cam.yaw` and `cam.pitch` directly.
* `src/camera.ts` keeps its follow rules as `third-person-camera` leaves them. At weight 0 the aim submits nothing.
* `src/connections.ts` keeps KeyT at line 151 and `throwItem` at line 985. `throwItem` is unchanged for T, which also still puts down a carried person. The aimed fallback calls `Throws` directly with its own velocity.
* `src/things/physics-and-ragdoll/throws.ts` gains the optional `heading` and `gesture` fields on its release argument.
* `src/things/player-controller/drive.ts`, its request type in `requests.ts` and `Walker.tick` in `src/physics.ts` gain the optional `facing` yaw.
* `src/main.ts` scales the movement input at line 734. The primary offer for eating at lines 562 to 580 stays.
* `src/things/held-props-and-grips/orders.ts` and `src/gestures.ts` take the hand pose for held food.
* `src/trees.ts` divides its tier distance by the magnification, as Art direction says.
* Extend the existing tests `src/things/interaction-arbitration/checks.mjs`, `src/things/player-controller/controller.test.mjs`, `src/things/physics-and-ragdoll/throws.test.mjs` and `src/things/held-props-and-grips/orders.test.mjs`. Add `tools/things/aim-mode/check.mjs` for the checks below. Features are found by their folder, so no catalogue file changes.
* The temporary right-mouse facing in the gait spec is removed when this module registers, as that spec says.
* No saved value, cache or build tool changes, and no file is deleted.

## Coverage

The mode belongs to the one local player and has no placement data. It applies on foot, on every floor and stair, in seats that allow it and in every loaded part of Waterloo and Kitchener. Residents use only `pose`, when another item asks for it.

The last milestone tests the mode at every destination in `places` in `src/hud.ts`, by reading that list at run time. Parts of central Kitchener have no built ground tiles yet. A destination whose tile is absent is reported as absent. The rules are then proved at Kitchener City Hall's position, 4012.27 m east and 2026.77 m south, on a temporary 20×20 m floor in the test adapter.

## Art direction

The silhouette must read at a glance from the other side of a street. A throw shows the elbow out and the item beside the ear. A photo shows the phone in front of the chest with the forearm raised. A point shows one straight arm and a flat hand. A torch shows a bent arm at shoulder height. The spine leans with the pitch and the shoulders stay level.

The mode adds no meshes, materials or textures. The character's own skin, sleeves and items are used. Sleeves must not open a gap at the wrist in the raised poses. Compare the poses beside the approved student from `tools/models.py` and the phone from `public/assets/device-models.glb`.

The budget is zero added triangles, zero added draw calls and 0 MB of textures, for one instance. The reticle is one SVG of at most 2 KB. If the arm targets need authored clips, build them from `tools/things/aim-mode/build.py` into `public/assets/things/aim-mode/poses.glb`, with at most four clips and 60 KB in total. The mode costs at most 0.25 ms of processor time per update at the 95th percentile, chosen as about one seventh of the camera spec's 1.75 ms allowance, which is itself a budget. Neither has been timed. It casts at most two rays per update, one for Q and one for the obstacle. If the long ray must be cast in lengths, as under Aim point, count it as one.

The narrower field makes distant things larger. Moving from 55° to 45° magnifies the picture by 0.5206 / 0.4142 = 1.257 times. Two systems choose detail today. `level-of-detail` holds the live `ctx.camera` and proves each reduced level against the view, so it follows the field without a change here. `src/trees.ts` chooses tiers by distance alone, at 32 m and 86 m, and ignores the field. It refreshes after a yaw change of 0.08 rad, every 0.23 s, or when marked dirty. During an aim, divide its measured distance by the magnification tan(f/2) / tan(v/2), so that a tree keeps the tier its size on screen deserves. At 1.257 times the limits become 40.2 m and 108.1 m. Widen the tiers at the start of the blend in and narrow them after the blend out. No tree, building or person may change visibly as the aim blends in or out. The total scene must stay within 110% of the follow view's draw calls and triangles from the same position. The 10% is chosen to allow a few finer levels, since the narrower view also contains fewer objects.

## Milestones

```json
[
  {"title": "Right mouse aims the camera and points", "goal": "Add the secondary button service, the camera, field and look-gain blends, the aim point, the reticle and the point profile's state and events, with exact restoration on release."},
  {"title": "The body and arms follow the aim", "goal": "Turn the body to the aim point through the single heading writer, raise and lower the four arm poses with pitch, and keep them while walking, on stairs and beside walls."},
  {"title": "Aimed throws", "goal": "Deliver the throw profile with readiness, one stored press, deferred release, the obstacle cross and the working throw of today's food items towards the aim point."},
  {"title": "Phone photos and torch light", "goal": "Deliver the photo and torch profiles outdoors and indoors, by day and night, with glass rules and scoped adapters for the items that are not built yet."},
  {"title": "Every input, every interruption and the whole map", "goal": "Finish touch, gamepad, press-once, seats, conflicts and failures, prove identical detail and the performance budget, and verify the mode across Waterloo and Kitchener."}
]
```

## Acceptance checks

**Common setup.** Start from the `quad` case of the [capture harness](capture-harness.md) and change these fields: `device` to `desktop`, `viewport` to [640, 360], `when` to `2026-06-21T13:24:00-04:00` (minute 804), `sky` to `Clear`, `seed` to 17, and `pose`, `level`, `inputs`, `cameras`, `ticks` and `stills` as the check needs. The harness itself supplies scale 1, en-CA, a fresh save and muted Chrome. `pose` is [east, south, yaw, pitch] and holds no height, so the heights below are what the ground must give. Use the ordinary student on the ground with heading equal to yaw, default comfort options, the 4.85 m stop and the right shoulder.

None of these checks can run today, because `third-person-camera` and this module do not exist. Milestone 1 delivers a capture adapter named `aim-mode`, registered through `registerCapture`. Its `prepare` sets the held item, facing provider (`fallback` or `gaits`), secondary claimants and test panels, moves other actors at least 10 m away and holds the crowd and traffic still. Its `observe` returns `read()` and an `events` array as plain finite numbers and text. Later milestones add their items to it. Checks use the `fallback` facing provider. Put `game`, `fonts`, `terrain`, `pose` and `aim-mode/settled` in `wait`. The last gate waits for the student's bones and the first `followPresented`.

The harness scripts can press mouse buttons 0 to 2, turn the view with `look`, touch the screen and use the letters W, A, S, D, E, F, J, M, P, R and T. X, the bracket keys, a gamepad and a window blur are not in its input list, so the adapter provides them. Every input must be released before the last tick. Test panels are static bodies made with the physics service's `registerBody`. The part of a glass panel is named `glass` and that of a door panel is named `door`.

Send each input just after a tick boundary, so update n + 1 is the first to see an input sent at tick n. One tick is 1/60 s. Unless stated, the tolerance is 0.0001 rad, 0.001 m, 0.05° of field and 0.5 px. The recorder is an independent camera that does not follow the aim. Every timed check also saves the normal player view. The expected numbers were worked out from the rules above and the dependency specs, on a computer that cannot run the game. Before building, travel to each place once and confirm that the place, floor level and view match.

Places are given as east, height, south and then yaw and pitch.

* **F**, Waterloo Park: (588.2, −2.1355, 172.3), yaw 0, pitch 0.18. The wide camera is at (595.2, 3.8645, 177.3) with angles (0.778, 0.456).
* **C**, Arts Quad: (57.8, 5.207, 58.1), yaw 1.438, pitch 0.084. The wide camera is at (61, 10, 61) with angles (0.8345, 0.695), which look at (57.8, 6.4, 58.1).
* **U**, Tatham Centre: (37.2097, 5.5938, 42.0229), yaw π, pitch 0.18. The wide camera is at (33.8, 7.7, 44.4) with angles (−1.0446, 0.212), which look at (37.21, 6.85, 42.42).
* **B**, inside Lazeez, building 39606058: (266.8879, 7.755, −260.0695), yaw −1.0708, pitch 0.12, with `level` set to `1`.
* **L**, library entrance: (−11.9830, 6.763, 53.2719), yaw 0.46342, pitch 0.146.

Wide cameras are `fixed` cameras of the harness, which always have a 56° vertical field and take angles, not a point to look at.

1. **Milestone 1, F, normal view of the blend.** Empty hands. Press right at tick 0 and hold. Require weight S(6/15) = 0.3520 at tick 6, S(9/15) = 0.6480 at tick 9 and 1 at tick 15. Require fields of 55 − 5 × 0.3520 = 53.24° at tick 6 and 50° at tick 15. At tick 15 require the eye at (588.660, 0.092, 174.625) if the camera's safety step reports no obstruction. The head centre is 74.0 px left of the centre, at x = 246.0. `aimStarted` comes first and the crosshair dot is gone by tick 6.

2. **Milestone 1, F, look rate and restoration.** Press right at tick 0. At tick 30 send +100 horizontal units in one event. By tick 40 require a yaw change of −100 × 0.003225 = −0.3225 rad. Release at tick 60. Require weight 1 − S(7/21) = 0.7407 at tick 67 and 0 at tick 81, then `aimRestored`. At tick 90 send +100 units again and require −0.4000 rad. The distance is 4.85 m and the field is 55° within 0.001°.

3. **Milestone 1, F, wide view.** Record from the wide camera through check 1. The game camera's recorded path moves forward without reversing and ends 2.40 m along its view axis from the pivot. The player's feet do not move more than 0.001 m.

4. **Milestone 1, F, edge case of a tap.** Press at tick 0 and release at tick 6, where the weight is 0.3520. The fall takes max(0.10, 0.35 × 0.3520) = 0.1232 s, or 7.4 ticks, so the weight is 0 at tick 14. Repeat with a new press at tick 9. The recorded weight never jumps by more than 0.13 between ticks. In a separate run set reduced motion and require weight 1 on the first update after the press.

5. **Milestone 1, F, comfort limits.** Force base fields of 45°, 55° and 75° in separate runs. Require settled point fields of 40.7°, 50.0° and 69.0°. The gain stays 0.8062 in each. If the comfort options are not built, set the base field through the camera spec's `setOptions`.

6. **Milestone 2, F, normal view of facing.** Start with the body heading at π and the camera yaw at 0. Press right at tick 0. The error to the target must be at or below 60° by tick 13, since about 2.04 rad at 11 rad/s takes 0.186 s, or 11.2 ticks. `aimReady` arrives at tick 18. These limits test the `facing` branch that this milestone adds. Today the standing body would not turn at all. On flat ground the ray meets the lawn 9.92 m ahead of the player and 0.46 m to the right, so the target is −atan(0.46 / 9.92) = −0.0463 rad. Compute the target again from the recorded Q and require the settled heading to match it within 0.01 rad by tick 60.

7. **Milestone 2, C, wide view of four poses.** Force each arm pose in turn through the adapter with a food box, phone, torch and empty hand. At tick 30 require the hand socket within 0.02 m of its table target after the pitch share is applied. For point, the angle between the forearm-to-fingertip line and the direction to Q is at most 3°. Save one wide and one player picture of each. In each player picture no body or item pixel is inside the central 44×44 px square.

8. **Milestone 2, F, edge case of pitch and movement.** Aim with an empty hand and hold W, then W with Shift, then A, for 120 ticks each. Require top speeds of 1.4, 3.0 and 1.4 m/s with the fallback, each within 0.05 m/s, and no sprint. If the pitch itself slows an ordinary walk below 1.93 m/s, record that speed first and multiply the three limits by the same ratio. The heading stays within 0.03 rad of the target after tick 60. Stop, then set pitch to 1.22 and −0.38 in separate runs. The spine turns at most 20°, the arm at most 50°, and the heading correction is at most atan(0.46 / 2.00) = 0.2261 rad. No joint turns more than 25° in one tick.

9. **Milestone 3, F, normal view of a throw.** Hold the food product `meal`, which weighs 0.65 kg. The adapter gives it through the game's own food order, so that the inventory unit, the grip and `city.state.data.item` all exist, because `reserve()` tests all three. Press right at tick 0 and left at tick 30. Require one release at tick 30 + ceil(0.18 × 60) = 41. On the release update compute the horizontal direction from the recorded hand to the recorded Q. Require a horizontal speed of 5 m/s along it within 0.01 rad and a vertical speed of 3 − 3 × 0.18 = 2.46 m/s, each within 0.01 m/s. The player stands still, so nothing is added for movement. The heading stays within 0.01 rad of the aim target through the release, and the old arm swing does not start. With a coffee the horizontal speed is 9 m/s. Walk forwards in a further run and require the player's recorded velocity to be added once. Hold right to tick 90. The aim ends with `spent` at tick 41 + 18 = 59 and pointing does not start.

10. **Milestone 3, F, edge case of early input.** Press right at tick 0, left at tick 9 and left again at tick 12, then release right at tick 13. Require `aimReady` and one `use` at tick 18, one release at tick 29, `aimEnded` at tick 47 and no second throw. The hold after release is 47 − 13 = 34 ticks, or 0.57 s, which is below 1.00 s. In a separate run open the map with M at tick 25. The box stays in the hand, and `aimEnded` with the reason `menu` arrives while the map is open. Close the map. Require `aimRestored` within 21 updates after it closes, and no throw.

11. **Milestone 3, U, obstacle between the hand and the target, wide view.** Clear residents. Place a solid test panel of 1.00×1.00×0.02 m, centred at (37.300, 7.202, 43.223) and facing north. Its west edge is at 36.800, so the camera ray at x = 36.710 passes 0.090 m to its west. The line from the hand near x = 36.95 crosses the panel. Aim the box and wait for `aimReady`. Require Q beyond the panel, `blocked` on the panel, and one cross within 8 px of that point's projection. Remove the panel and require the cross to disappear within 2 ticks. Save the player view and the wide view.

12. **Milestone 3, C, edge case of items without a throw.** Hold an open book, an open umbrella and a 6 kg test item in separate runs and press right for 30 ticks. The game has books to read but no umbrella, so the umbrella and both weights are test items of the adapter. Require no camera change, no event and a visible crosshair dot. A test item of exactly 5 kg aims. A left click with it throws nothing, because `Throws` accepts only food, and its reticle stays at 0.45 opacity.

13. **Milestone 4, C, normal view of a phone photo.** Hold the phone with its camera open, or the adapter's phone when that item is absent. Press right at tick 0. Require the phone at its camera target and ready at tick 18, and a field of 45°. The brackets are 40×28 px and the head centre is at 320 − 144.9 = 175.1 px across. Send +100 units and require −0.2546 rad. A left click delivers one `use` and no phone-page tap. `aim.observed` is published at tick 18 + 18 = 36.

14. **Milestone 4, C at night, wide view of the torch.** Set `when` to `2026-06-21T23:30:00-04:00` (minute 1410) and pitch 0.40. At 21:00 on this date the sun has not quite set, so that hour is too bright. Light the torch, or the adapter's 40 cd, 8 m spot with cone half angles of 0.18 and 0.32 rad. On level ground the centre ray lands 4.26 m ahead and 0.48 m to the right, near (53.64, 5.21, 57.06). The hand is about 4.1 m from it, inside the 8 m range. Require Q within 0.10 m of the recorded ground hit. The angle between the beam axis and the line from the hand to Q is at most 0.01 rad. Take the player view with the torch on and off and subtract the two, which removes the street lamps. The brightest part of the difference on the ground lies within 20 px of the centre. Turn 90° over 60 ticks and require the same limits after 15 more ticks.

15. **Milestone 4, B, edge case indoors.** Aim the phone, then the box. Require fields of 52° and gains of 0.5785. If the camera's safety step shortens the distance, require Q to come from that final eye. Put a closed clear-glass panel 1.50 m ahead across the centre ray. Throw places Q on the glass. Photo, torch and point place it beyond. With an opaque door in its place all four place it on the door.

16. **Milestone 5, F, touch, gamepad and press once.** At 360×780 with touch, hold the box and tap Aim for 6 ticks. The aim latches, and the head centre is 102 px from the picture centre within 4 px with no body pixel in the central 44×44 px square. Tap again to end. Hold and drag 100 px and require the ordinary touch turn multiplied by the current portrait gain. With a simulated trigger, 0.29 does nothing, 0.30 aims, 0.21 keeps the aim and 0.20 ends it. With press once, two presses start and end it. Report the trigger or option as absent if its item is not built.

17. **Milestone 5, F, interruptions, wide view.** Start a fresh aim for each reason through the adapter: swimming, climbing, ragdoll, custody, driving, menu, blur, travel, death and item swap. The adapter puts the player into each state through the game's own activity service. For death, which the game does not have, it calls the aim's cancel with that reason. Each gives exactly one `aimEnded` with that reason and one `aimRestored`. For menu and travel, `aimRestored` comes only after updates start again. Keeping the button down does not start another aim, and a fresh press does. Register a test guard claimant and an engaged fight. Empty hands then go to the guard, and the box still aims. Start the fight 10 ticks into a pointing hold and require pointing to continue. Make a test profile throw an error in `use` and require the next aim with another item to work.

18. **Milestone 5, F and L, identical detail.** Settle the throw aim at each place. Capture the ordinary picture, then the same pose with the `full` flag of the `level-of-detail` service set, as `tools/things/level-of-detail/pair.mjs` does. Require zero changed pixels in silhouettes, text and the reticle, and at most 1/255 per channel elsewhere. Take the same pair in the follow view first. If that pair already differs, the aim pair must not differ by more pixels than it does. Repeat at blend ticks 6 and 12, and for the wide camera while the aim blends in. The flag does not reach trees, so the adapter also records the tier of every drawn tree from `src/trees.ts`. Require each tier to match the tree's distance divided by the magnification of that tick, and no tree to drop to a coarser tier while the aim blends in.

19. **Milestone 5, F and L, performance.** Run this on an ordinary local page with `?qa`, stepping it with `walk.freeze()` and `walk.step(1/60)`. The capture harness freezes `performance.now`, so no time can be measured inside it. First record the cost of one 100 m ray at each place, and one on a diagonal, because none has been timed. After warm-up run twenty batches of twenty ticks with a settled throw aim and a steady 2-unit turn per tick. Sort the twenty batch averages for `aim-mode` and require the 19th to be at most 0.25 ms. Count at most two aim rays per tick. Read `renderer.info.render` after each draw. Require draw calls and triangles to be at most 110% of the follow view from the same place, measured in the same run. The module itself adds zero draw calls, triangles and textures.

20. **Milestone 5, the whole map.** Read the destination list at run time, which holds ten places today, all in Waterloo, and visit each destination on the ground in the normal player view. Press right with an empty hand for 30 ticks, then release for 30. Require ready, a finite Q at most 100 m away, exact restoration and no console error. List absent tiles by name and count. Run the same steps at (4012.27, 2026.77) on the temporary floor, and also on one stair flight, one upper floor and one seat. In the seat require the torso to turn at most 60° and a throw to be refused.

## Out of scope

* The arc, force, weight, preview line and damage of thrown objects belong to `throw-objects`.
* Taking, zooming, focus, flash, selfies, saving and reacting to photos belong to `phone-camera-photos`. Lens equipment, tripods, binoculars and drones belong to `cameras-binoculars-and-drones`.
* Light output, battery and visibility to others belong to `handheld-light`.
* Weapons, recoil, cover and blind fire belong to `shooting-and-gunplay`. Guarding and dodging belong to `block-and-dodge`.
* The gesture wheel and residents following a pointed finger belong to `emotes-and-gestures`.
* Camera obstruction belongs to `third-person-camera` and `camera-collision-indoors`. Leg motion belongs to `locomotion-gaits`.
* Aim wobble from tiredness belongs to `exertion-feedback`, and aim assistance and lock-on belong to `melee-targeting`.
