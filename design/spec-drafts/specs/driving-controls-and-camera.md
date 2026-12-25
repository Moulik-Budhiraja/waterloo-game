# Driving controls, chase camera and touch driving

## Summary

This item connects the player's hands to `vehicle-handling-physics` and places the camera while they drive. W, S, A, D and Space become a throttle, a brake, a steering request and a handbrake in the same update as the key press. The camera follows the car loosely, obeys the mouse at once, and swings back behind the car 1.0 s after the mouse stops. V cycles near, far and hood cameras, and holding C looks behind. Touch players steer with the existing stick and get a large throttle, a brake and a handbrake under the right thumb. Reverse, ice, jumps, rollovers, low garages, buses and interrupted input all have defined behaviour.

## References

I decoded three clips frame by frame from their GIF files on 23 December 2026. "Count" below means I looked at every frame in the named range. None of the clips shows a keyboard, mouse or pad, so they establish camera motion and framing but never the delay from an input. The checks come from code, data and arithmetic. The places, camera frames and today's way into and out of a car were then tried in the game at revision d59661e5. The game's own `cameraLimit` was also run in Node against the project's map data, as noted where it is used.

- [GTA V drift and corner](https://tenor.com/view/grand-theft-auto-drift-gta-car-drive-gif-17582486), uploaded 22 June 2020, 120 frames, 0.06 s each, with a speed readout. It appears to use a graphics mod, so take only the camera from it.
  - Corner: the car's rear quarter is most visible at frame 78, and the camera is directly behind again at frame 93. That is 15 frames, or 0.90 s.
  - Look behind: frame 102 shows the tail and frame 103 shows the nose. Frame 110 shows the nose and frame 111 the tail. Both changes are one-frame cuts, held for 8 frames, or 0.48 s. The camera was about 20° off centre before the cut and is centred after it.
  - Framing: the tail is 0.230 of the picture width at 25 mph (frame 97) and 0.225 to 0.234 at 42 mph (frame 115). It is 0.197 at 84 and 92 mph (frames 14 and 11), 0.19 at 103 mph (frame 8) and 0.19 at 115 mph (frame 1). Take a constant view up to about 65 km/h that then widens.
- [GTA V highway racing](https://tenor.com/view/gta-racing-grand-theft-auto-video-game-driving-gif-17696606), uploaded 3 July 2020, 39 frames, 0.08 s each. The tail is 0.229 of the width at frame 2. The car spans 0.55 to 0.85 of the picture height, with the horizon near 0.47. It agrees with the first clip on the near camera.
- [GTA V taxi corner](https://tenor.com/view/gta5-taxi-drift-cd02gifs-gif-27654335), uploaded 6 March 2023, 79 frames, 0.05 s each. The tail is 0.159 of the width at frame 66, so I use it for the far camera. The camera is well off the car's line at frame 52 and behind it by about frame 64 (0.60 s).
- [GTA V flip](https://tenor.com/view/gta-v-flip-gaming-driving-drive-gif-17855462), uploaded 20 July 2020, 157 frames, 0.05 s each, viewed at every fourth frame. The car leaves the road between frames 8 and 12 and is back on its wheels by frame 132. Through several full rolls the horizon stays level and the camera keeps looking along the line of travel. Take both.
- [Keymap's GTA V page](https://keymap.io/controls/gta-v/), updated 21 December 2026: W accelerates, S brakes and reverses, A and D steer, Space is the handbrake, V changes camera, C looks behind, R is the cinematic camera and E is the horn. We copy the first five groups. E stays our exit key.
- [Steam discussion, January 2025](https://steamcommunity.com/app/271590/discussions/0/594011786520330633/): a mouse player complains that small accidental movements stop the camera following the car, and is told that C recentres it. [Steam discussion, April 2015](https://steamcommunity.com/app/271590/discussions/0/611703898451837726/): players say the camera follows normally only if the mouse is left alone. Take the C behaviour, and avoid the complaint with a dead band. Neither page measures the recentre delay.
- [Rockstar Universe on San Andreas for phones](https://www.rockstaruniverse.co.uk/gta-san-andreas-mobile-version/), undated, footer 2014 to 2026: contextual touch buttons and three driving schemes. We ship the stick scheme the wishlist asks for.
- [Vehicle Camera mod](https://gta5mod.net/gta-5-mods/scripts/vehicle-camera-v1-0/), undated: sells an "automatic reverse view" as an added feature. This suggests, but does not prove, that GTA V does not turn the camera round by itself in reverse.
- In this project: `design/specs/vehicle-handling-physics.md` and `ui-framework.md` are the dependencies. `third-person-camera.md` is a related spec. `src/things/touch-hud-layout` is built, and its README explains how a feature adds a touch control. Current behaviour is in `src/input.ts`, `src/driving.ts`, `src/camera.ts` and `src/things/physics-and-ragdoll/cars.ts`.

## Player experience

You get into a parked sedan. As the seat takes you, the camera eases behind the car over half a second. You press W before that move ends, and the car pulls away in the same update. A tap of D nudges you round a parked van. Holding D takes the corner, and the camera trails by about 11°, so you see the side of the car and where the road goes. You move the mouse to look at a shop. The view stays where you put it, then swings back behind the car a second after you stop.

You press Space into a side street. The tail slides out and the camera looks partly along the slide, not at the wall the nose points to. You hold S, the car stops, and it backs up without another press. C shows what is behind you in one frame, and the steering keys mean the same wheels as before. On ice the car turns slowly and slides far, but pressing towards the slide puts the wheels there at once.

V gives a wider view, then a view over the hood. On a phone, your left thumb steers and your right thumb rolls between throttle and brake. If you open the phone, the car stops itself, and nothing you were holding is still pressed when you return.

## Behaviour and numbers

### Conventions and ownership

x is east, z is south and y is up. Units are metres, seconds and radians unless stated. Vehicle yaw `a` faces (−sin a, −cos a). Steer +1 is right. `v` is signed forward speed from the handling service. `smooth(a,b,x)` is the clamped cubic step in `src/geo.ts`. A pitch above 0 puts the lens above the pivot.

Steering has two owners and speed is applied once by each, to different things:

|Part|Owner|
|---|---|
|Largest wheel angle at each speed, rack speed, tyre grip, slide catch|`vehicle-handling-physics`|
|How fast a key's request grows from 0 to 1, stick curve, countersteer priority|this item|

This item never multiplies the steering request by a speed factor. A held key always reaches exactly 1, and handling's angle limit is then the only cap.

### Throttle, brake and reverse

`Controls.tick` reads the keys once per `update`. The mapping then runs inside `Driving.step`, which `main.ts` calls `ceil(72·dt)` times (twice at 60 Hz) before the solver steps in `host.update`. It integrates `s` with each call's own `dt` and calls handling's `control` there. It must not run in this module's own `update`, because that comes after physics and would add a frame of delay. The same rules apply to the touch pedals and to later gamepad sources.

|Input|v above 0.5 m/s|v from −0.5 to 0.5 m/s|v below −0.5 m/s|
|---|---|---|---|
|W|throttle 1|throttle 1|brake 1|
|S|brake 1|throttle −1|throttle −1|
|W and S|throttle 0, brake 1|see below|throttle 0, brake 1|
|neither|throttle 0, brake 0|same|same|

At exactly 0.5 m/s S reverses, and at exactly −0.5 m/s W drives. The 0.5 m/s value is handling's interim rule, kept. S held from forward motion stops and then reverses without a second press. W held from reverse mirrors it.

W and S together between −0.5 and 0.5 m/s send throttle 1 and brake 1 on a combustion row with `drive` 0 and `front` of 0.50 or more. Handling then spins the driven wheels below 1.5 m/s. Every other row gets throttle 0 and brake 1 and stays still. This replaces the interim "S wins", which would creep backwards. Once a burnout has started, keep sending both up to 1.5 m/s.

Space sends `hand` 1 while down and 0 on release, from `Input.jumpHeld`. Today Space sets the `drive.braking` latch. Handling's Milestone 7 removes that, and this item must not bring it back. It can be held with any other key. E above 0.55 m/s and the phone still set the latch, and while it is set this item sends throttle 0 and brake 1.

### Steering request

`s` is the request sent as `steer`. D alone targets +1, A alone −1, both or neither 0.

- If the target is 0, or its sign differs from `s`, set `s` to 0 at once. Handling's rack brings the wheels back at 0.15 s for full travel on cars.
- Otherwise move `s` to the target at `1/attack` per second, where `attack = 0.06 + 0.24·clamp((|v| in km/h − 30)/80, 0, 1)` seconds.

|Speed|0 to 30 km/h|50|70|90|110 and above|
|---|---|---|---|---|---|
|attack|0.06 s|0.12 s|0.18 s|0.24 s|0.30 s|

The rack moves at 1/0.15 per second, so below about 60 km/h (attack 0.15 s) the rack is slower and sets the response. City driving therefore feels exactly like the raw key, including handling's 4.4° of turn for a 0.1 s tap at 50 km/h. At 130 km/h, a 0.1 s tap reaches 0.333 of the angle limit instead of 0.667. Handling limits `sedan` to 8.0° there, so the tap reaches 2.7° instead of 5.3° and makes a gentle lane change. The times are chosen: 0.06 s is under four frames, and 0.30 s is long enough to separate a tap from a hold.

**Countersteer.** If `|slideAngle|` is 4° or more and the key points from the nose towards the direction of travel, use an attack of 0.06 s at any speed. This is the ice and drift case. The 4° is chosen to stay above ordinary cornering slip. Handling's `catch` assist still does its own work.

**Air.** While no wheel is loaded, Shift with W or S sends `air.pitch`, nose down or nose up, and Shift with A or D sends `air.roll` to that side. Read Shift itself, not `Input.run`, because a full touch stick and the sprint button also set `run`. Without Shift, no key turns a flying car, because a player holding W over a crest has not asked to dive. Shift has no other driving use. Touch sends no air control. The implementer must confirm handling's axis signs with one run per direction.

**Righting.** A and D pass through unchanged past 60° of roll below 2 m/s, which is handling's righting rule.

### Action timelines

|Action|Press|Hold|Release|Interrupted|
|---|---|---|---|---|
|W or S|control changes in the same update|steady, switching at ±0.5 m/s|0 in the same update, car coasts|0, needs a fresh press|
|A or D|`s` starts in the same update|1 after `attack`|0 at once, wheels centre in 0.15 s, bus 0.30 s|0, needs a fresh press|
|Space|`hand` 1 in the same update|1|0 in the same update|0, needs a fresh press|
|V|next camera on key down, 0.30 s blend|no repeat|nothing|blend finishes|
|C|rear view on the next rendered frame|stays|centred forward view on the next frame|forward view|
|Mouse|view turns in the same frame|stays|1.00 s wait, then recentres|timer clears|

No action is buffered. A key held since before the seat hand-over does nothing until it is pressed again. This is how the code already behaves: `Connections.vehicle` calls `close()`, which calls `controls.clear()`, and the "Get keys" panel swallows key presses while it is open. During a traffic takeover, holding W above 0.2 makes `main.ts` call `cabins.retreat` and cancels it. The first fresh press after the hand-over counts in the same update, even during the entry blend.

### Near and far cameras

Let W be vehicle width, L length and H roof height. The pivot is above the car's centre at 0.95·H. The lens sits on a boom of length D from the pivot, and the view looks 0.035 rad higher than the boom.

- Near: `D = L/2 + 2.35·max(W, H)`, rest pitch 0.15 rad.
- Far: `D = L/2 + 3.39·max(W, H)`, rest pitch 0.20 rad.

The factors come from the clips at an assumed vertical field of 55°. At 16:9, 0.23 of the width equals 0.409 of the picture height, and `1/(0.409 × 1.041) = 2.35`. For far, 0.159 gives 0.283 of the height and 3.39. `max(W, H)` keeps the whole tail of a tall truck in the picture. Handling's results already assume 55°.

|Body|Near D|Near lens height|Far D|Far lens height|
|---|---|---|---|---|
|sedan mesh|6.63|2.41|8.52|3.11|
|utility mesh|6.95|2.76|8.95|3.50|
|hatch mesh|6.28|2.46|8.11|3.13|
|sport mesh|6.64|2.38|8.55|3.09|
|`pickup`|7.72|3.01|9.83|3.81|
|`boxtruck`|10.79|4.56|14.01|5.73|
|`bus`|13.50|5.01|16.77|6.32|

Expected framing for the sedan mesh, as fractions of picture height from the top. The bumper and tail width are measured at the two tail corners 0.24 m above the road:

|Camera|Horizon|Roof|Rear bumper|Tail width ÷ picture height|
|---|---|---|---|---|
|near|0.389|0.523|0.865|0.395|
|far|0.340|0.525|0.779|0.274|

**Field.** `55 + 9·smooth(65, 165, |v| in km/h)` degrees, moving at most 12° per second. That gives 55° at 65 km/h, 62.1° at 135 and 64° from 165. The tail then shrinks from 0.222 to 0.192 and 0.185 of the width, against 0.230, 0.197 and 0.19 counted. This replaces the running term in `Chase.tick` while driving.

**Portrait.** With `q = smooth(1.33, 0.55, aspect)`, multiply D by `1 + 0.25q` and add 5q degrees. At 320 × 480, q is 0.94, sedan D is 8.19 m, the field is 59.7° and the tail is 0.40 of the width.

**Position.** The lens moves rigidly with the car horizontally. The clips show no pull-back under acceleration. Vertical motion keeps the existing 16 s⁻¹ filter. The camera never rolls in near or far.

### Following

Each update, turn the camera yaw towards a target with `1 − exp(−∫rate dt)`, by the shorter way and by no more than 4 rad/s.

- `rate = 3.5·smooth(1, 3, |v| in m/s)` per second. A shift of 40° falls to 2° in `ln(20)/3.5 = 0.86 s`, against 0.90 s counted. The present rate is 5.
- Below 1 m/s the camera does not turn by itself, so a parked player can look round for as long as they like.
- The target starts as the car's yaw. Let `course` be the direction of travel, reversed when v is negative, and `β = wrap(course − a)`. The target is `a + 0.5·clamp(β, −0.6, 0.6)·smooth(3, 6, |v|)`. In a slide the view turns up to 0.3 rad (17°) towards where the car is going. The half share is chosen so that both the nose and the path stay in view.
- With no wheel loaded for 0.25 s, or more than 60° of roll, the target is `course` alone, as in the flip clip. If horizontal speed is also below 3 m/s, the target freezes.

At 50 km/h and 0.95 g a sedan turns at `9.32/13.89 = 0.67 rad/s`. The steady lag is `0.67/3.5 = 0.19 rad`, or 11°. In a handbrake turn at 1.75 rad/s it approaches 29°.

Pitch follows at the same rate towards the camera's rest pitch, minus 0.6 of the ground slope along the car, filtered at 2 s⁻¹. Going up a 7% hill (4.0°) lowers the boom by 2.4°.

**Reverse.** The camera stays behind the tail and does not swing round. Swinging would swap the screen side of A and D during a three-point turn. C is the way to see behind. This is chosen, because no clip I found settles what GTA V does.

### Mouse look and recentring

Mouse gain and direction stay as in `Chase.rotate`: −0.004 rad per pixel of yaw and +0.0036 of pitch, clamped to −0.38 to 1.23 there and to 1.22 when drawn. Without pointer lock, `Controls` ignores the first `mousemove` after the pointer enters the scene. Any movement turns the view in the same frame.

- Movement of 6 px or more, summed over any 0.15 s, starts a look. Less than that turns the view but starts no timer, which answers the accidental-movement complaint.
- During a look, and for 1.00 s after the last movement, the view keeps its world direction while the car turns under it. If the car's own turning has added more than 60° to the offset, the view is carried with the car.
- Then the follow rate ramps linearly from 0 to its full value over 0.25 s. With v above 3 m/s, falling to 2° takes 0.90 s from 30°, 1.22 s from 90° and 1.53 s from 175°. The results differ by under 0.02 s between 30 and 120 updates per second.
- Below 1 m/s the timer may expire, but nothing moves until the car does.
- Arrow keys and touch look follow the same rules. A finger resting on the look area counts as looking.

The 1.00 s is chosen as the shortest wait that does not take the view away between two hand movements. Player reports of 1 to 5 s in GTA V are not measurements.

### Camera choice and look behind

V cycles near, far, hood, near. The wheel moves between near and far after 80 px of travel in one direction, and an opposite movement resets the count. It never selects hood. The choice lasts until the page closes, applies to every vehicle and starts at near. The on-foot distance is separate and returns on exit.

A change between near and far eases over 0.30 s. To or from hood is a cut, because a blend would pass through the cabin.

Holding C shows the opposite direction on the next frame. In near and far, the lens uses the same D and pitch from in front of the nose, at yaw `a + π`. Release cuts to directly behind the car, with the look timer cleared. A tap therefore recentres, as players report for GTA V. V during C changes the stored choice and shows it on release.

### Hood camera

The eye is on the centreline, in vehicle coordinates. The view rests 0.10 rad below level, which puts the horizon at 0.413 of the height. The four existing bodies were measured on the detailed meshes in the game. A level view hides most of the hood, because these noses drop to between 0.61 and 0.78 m at the front. The hatch has the shortest nose, so its eye sits farther back and lower.

|Body|Forward of centre|Height|Hood edge on screen|
|---|---|---|---|
|sedan|1.25|1.20|0.78|
|utility|1.45|1.35|0.81|
|hatch|1.25|1.18|0.82|
|sport|1.25|1.18|0.81|
|`minivan`|1.48|1.31|measure|
|`pickup`|1.85|1.51|measure|
|`boxtruck`|3.60|1.86|no hood|
|`bus`|6.20|1.89|no hood|

"Hood edge" is the fraction of picture height on the centreline of the detailed meshes at 60°. Accept 0.62 to 0.85. If more than 5% of the lower middle ninth of the picture shows the inside of a panel, raise the eye in 0.02 m steps. The last four positions are chosen from overall sizes, and a `hoodEye` socket from `vehicle-framework` overrides any row.

The field is `60 + 9·smooth(65, 165, km/h)`. The eye is fixed to the body. The view takes 0.7 of the body's pitch and 0.5 of its roll, filtered at 8 s⁻¹. Look is limited to ±1.75 rad of yaw and −0.35 to 0.50 rad of pitch from the resting view, with the same recentring. Following is rigid, with no 3.5 s⁻¹ lag. C puts the eye 0.10 m behind the tail at 1.0 m height, facing back. Past 60° of roll, or inside a solid, show near until the car is upright and the eye has been clear for 0.5 s.

### Walls, glass, garages and other cars

Cast from the pivot with `physics.cameraLimit` and, inside a room, `physics.viewCast`, which is unset outdoors. Entering a car removes its parked walls. The live outline that stops walkers stays in `phys.vehicles`, but it is marked `camera=false`, so the player's own car does not block the lens. Glass blocks the lens like any wall, as those functions do today. People do not block it. Parked cars block it, and so do traffic cars within 32 m of the player, because only those have an outline. The camera pushes neither body.

1. Shorten the boom at once when the cast is shorter. After the cast has been clear for 0.10 s, lengthen at 3.3 m/s. The player's chosen camera does not change.
2. The shortest useful boom is `L/2 + 0.80 m`, 3.17 m for the sedan. If the cast is shorter, test five pitches evenly spaced from the rest pitch up to 1.0 rad and use the lowest that allows it. From 0.15 they are 0.32, 0.49, 0.66, 0.83 and 1.00.
3. If none does, as in a low garage, show the hood camera. Return when the cast has allowed `L/2 + 1.20 m` for 0.50 s.

### Touch driving

`touch-hud-layout` is built and owns the boxes. S is the stick size, J the vertical button, A the primary width, R the safe right edge and D the lower limit, all in CSS pixels.

|Control|Cell|320 × 480|480 × 320|
|---|---|---|---|
|Steering stick|`stick`, S × S|12, 329, 114|12, 193, 90|
|Throttle|`jump`, J × J|240, 375, 68|410, 225, 58|
|Brake and reverse|`sprint`, 44 × 44|188, 399|358, 239|
|Handbrake|`auxiliary`, 44 × 44|136, 347|296, 187|
|Camera|`primary`, A × 44|188, 323|348, 173|
|Stop or get out|`interact`, A × 44|188, 271|348, 121|

Today its `assign` in `registry.ts` puts a transport throttle in `sprint`, the brake in `auxiliary` and a transport `vertical` control, meant for the handbrake, in `jump`. No vehicle uses that yet, only its own checks. Milestone 4 changes it, because the throttle is held almost all the time and needs the 68 px target, while the handbrake is a short press:

- While steering is active, `assign` gives `jump` to the throttle, `sprint` to the brake and `auxiliary` to the transport `vertical` control. On foot nothing changes.
- A new transport role, `view`, takes the `primary` box while steering is active. The resolver offers a driver only one action, stop or get out, so `#primary` is empty then.
- A press that starts on a pedal passes to the other pedal when the finger crosses the middle of the 8 px gap: the first gets `up` and the second `down` in the same frame. Today a press stays with the control that received it.
- `ControlInput` gains `side`, the undivided sideways value described below.
- Update its README table, `tests/touch-hud-layout.test.mjs` (the vehicle test) and its `check.mjs` (`9-drive`), which assert the old cells.

This item then calls `register` with owner `driving-controls-and-camera` for `steering`, both `pedal` controls, `vertical` and `view`, all in mode `transport`, and publishes them active from the seat hand-over until exit. The module already cancels a press when a control goes away, so it adds no pointer listeners of its own.

- **Steering** uses only sideways travel. The `x` that a control receives is divided by the length of a push past the rim, so a full diagonal gives 0.71. Use `side` instead: displacement over 0.32·S, clamped to ±1, called x here. The request is `sign(x)·(max(0, |x| − 0.10)/0.90)^1.4`: 0 at 0.10, 0.08 at 0.25, 0.32 at 0.50, 0.63 at 0.75 and 1 at 1. The key attack time is not applied, since the thumb sets the pace. Handling's rack and limit still are.
- **Before Milestone 4** touch keeps handling's interim assignment: the stick steers, its two vertical halves are throttle and brake, and `#jump` is the handbrake.
- **Pedals** send 1 while down and follow the W and S table. A thumb can roll from one to the other. A second finger may hold the other pedal, which equals W and S together.
- **Handbrake** is 1 while down and has its own pointer.
- **Camera** cycles on release if the press was under 0.35 s. A longer press looks behind until release.
- **Look** starts by dragging any clear part of the scene, with the present gain of 1.42.
- The sprint button does not run while driving, because its cell belongs to the brake. The phone button stays. Names are "Gas", "Brake", "Hand brake" and "Camera", as new rows for `localized-text-system`, beside the existing exit prompt text. Marks `wheel`, `throttle`, `brake` and `handbrake` exist in `actions.ts`. Add one for the camera.

### Entering and leaving

At seat hand-over, blend yaw, pitch, distance and field from the current view to the chosen camera over 0.50 s with `smooth`. Driving input works from the first update of the blend. A look during the blend keeps the player's yaw and finishes only the distance. If the choice is hood, use near for the blend and then cut. The seat hand-over is the update in which `drive.car` becomes set. A parked car does that as soon as the choice is made. A traffic car does it after the takeover animation.

On exit, `cabins.exiting` plays for 1.3 s while `drive.car` stays set and `main.ts` skips `drive.step`. When it starts, send throttle 0, brake 1 and hand 0 once, because handling holds the last control it was given. Keep the vehicle camera during the animation. When `drive.car` clears, keep the yaw and blend the distance and field to the on-foot values over 0.35 s. Travel cuts.

With reduced motion on, the field stays at its base, the body's pitch and roll no longer move the hood view, and entry, exit and V are cuts. Following and recentring stay, because they are how the player sees the road.

## States and edge cases

|State|Enters|Input|Camera|
|---|---|---|---|
|Off|no driver|none|on foot|
|Entering|seat hand-over|live|0.50 s blend|
|Driving|blend done|live|near, far or hood|
|Looking|6 px of movement or a held finger|live|player's yaw, then 1.00 s|
|Rear|C or long Camera press|live|opposite direction|
|Latched stop|E above 0.55 m/s, or phone|throttle 0, brake 1|unchanged|
|Suspended|map, hidden tab, or blur|all 0|holds still while no update runs|
|Leaving|exit accepted|throttle 0, brake 1|vehicle view for 1.3 s, then 0.35 s blend|

- **Lost focus.** Blur, a hidden tab, a cancelled pointer, the phone or the map sets throttle, brake, steer, hand and air to 0, returns from C and clears the look timer. All but the pointer already go through `Controls.clear`. Every key and finger then needs a fresh press. With the map open or the tab hidden the frame loop stops calling `update`, so the car freezes and continues at the same speed afterwards. After blur in a visible tab the car coasts. The phone does not pause the game and sets the latch, so the car stops. Pressing W during the latch does not cancel it. It ends when handling reports `held`, as `Cars.after` ends it near 0 today.
- **Travel.** `go` calls `city.leave(true)`, which parks the car and ends the drive. Clear all state, restore the on-foot distance and cut. The player arrives on foot.
- **Input blocked by another owner.** `satchels.movement` and `propMotion` can return a new input object without `drive`. Treat a missing `drive` as 0. Where `main.ts` zeroes input for custody and similar states, also zero `drive` and `jumpHeld`.
- **Opposite keys.** A with D gives 0. Releasing one gives the other from 0 with the normal attack.
- **Stick and keys together.** The source with the latest press or movement owns each axis. They are never added, which today can pass 1.
- **Broken or unpowered car.** When `operable` is false, `Driving.step` brakes the car fully today by faking a Space press. Keep the result without the fake press: throttle 0 and brake 1, with steering and cameras working. When only handling's engine is off, the car coasts, and brakes, handbrake, steering and cameras work.
- **Held at rest on a hill.** Handling's hold applies with no input. W or S releases it in the first step. The camera does not move below 1 m/s.
- **Rolling back on a hill with W held.** W brakes above 0.5 m/s of roll-back, then drives.
- **Forced exit, arrest or destroyed car.** Clear input and end any C view in the same update, then hand the camera back. A missing exit spot leaves everything as it was.
- **Vehicle changed in place.** Clear input, recompute D and the eye, and cut.
- **Failed start.** The feature host has no partial start. An error in any feature's `setup` stops every feature, and `main.ts` then rolls back and shows the load failure. So `setup` only checks its services and registers hooks. It acquires the mapping, camera hook, listeners and touch controls in that order, each with `ctx.onCleanup`, so the host releases them in reverse. A problem that can be survived, such as an unknown body, must not throw: use the size of body 0 and report it once.
- **Failure while running.** An exception in this module's `update` makes the host release it and its dependents for the rest of the session. Cleanup then restores handling's interim mapping, the old 5 s⁻¹ follow and distance 7.15, so the car can still be driven. The two hooks run outside `update`, inside `Driving.step` and `Chase.tick`, so each needs its own `try`. On an error, remove both hooks and restore the same old behaviour.
- **Stop and restart.** `walk.things.stop` and `restart` act on the whole host, not one module. Stop clears input, removes DOM, hooks and listeners and restores the on-foot distance. While the host is stopped `controls.activity` is unset, so no movement input is accepted. If `drive.car` is still set at the next setup, start in Driving with all input 0.
- **Late results.** Every blend, pointer and pending view carries the vehicle's entry number. Discard any that finishes after that number changes.
- **Missing or non-finite pose.** Keep the last good camera for that frame and send zero control. After 0.5 s, release the camera to on foot.
- **Collisions.** A crash changes the car through handling and physics only. The camera adds no shake. The 4 rad/s limit keeps a spin readable.

## Interfaces

Code goes in `src/things/driving-controls-and-camera/`, tools in `tools/things/driving-controls-and-camera/`. No downloaded assets are needed. The module requires `vehicle-handling-physics`, `ui-framework`, `touch-hud-layout`, `localized-text-system` and `physics-and-ragdoll`. On 24 December 2026 `vehicle-handling-physics`, `third-person-camera` and `vehicle-framework` are specs only, with no folder in `src/things`. This item cannot start before the first of them is built, including its Milestone 7 input.

`ctx.get('driving-controls-and-camera')` returns:

- `read()`: `{active, vehicle, source, control:{throttle, brake, steer, hand, air}, view, lookBehind, looking, sinceLook, offset}`. The object is frozen and valid for that update.
- `setView('near'|'far'|'hood')`, `cycleView()`, and `addView(id, provider)`, which returns a remover. `first-person-view` and `vehicle-interiors` add a driver's-eye view after hood with it.
- `source(id)`: returns `{set({throttle, brake, steer, hand, look, rear}), clear(), remove()}`. `gamepad-support` uses it. Its pedals follow the W and S table with analogue values, and its steering skips the key attack.
- `setOptions({recentreDelay, recentreRate, invertY, gain, field, speedField})` for `control-and-comfort-options`. Defaults are 1.00 s, 3.5 s⁻¹, false, 1, 0° and true. Delay accepts 0.3 to 10 s, or `Infinity` to turn recentring off.
- `setSteeringHelp({attack, countersteer})`, both true by default, for `difficulty-and-assists`. With `attack` false, `s` jumps to its target. It also calls handling's own `assist`.
- `subscribe(fn)`: `view`, `look`, `recentred`, `rear` and `cleared` events, each with the entry number. `vehicle-hud` reads speed and gear from handling and only `active` and `view` from here.

Reject an unknown view name, source id or option with an error. Do not ignore it. A `subscribe` listener that throws is reported once and removed, and listeners are called after the camera is placed.

Each dependency and its fallback. `ctx.get` throws for any id missing from `requires`, and an id in `requires` that is not installed stops the whole host. So do not probe for the last two rows. Use the fallback now, and add the id to `requires` in the change that adopts it.

|Item|Used for|If it is not built|
|---|---|---|
|`vehicle-handling-physics`|`control`, `read`, `assist`, `rowFor`|required. Do not install this item until it is built|
|`ui-framework`|command dispatch and regions|present in `src/things/ui-framework`|
|`touch-hud-layout`|boxes, `register` and touch input|present in `src/things/touch-hud-layout`. Milestone 4 changes its vehicle cells|
|`third-person-camera`|a vehicle view lease through `requestView`|add an optional `Chase.vehicle` hook, called at the top of `tick`, `rotate` and `zoom`|
|`vehicle-framework`|sizes and sockets|half sizes and roofs in `src/road-contact.ts`|

Old and new owners:

|Today|Change|
|---|---|
|`Controls.tick` sums keys and stick, so W and S cancel|stays for walking. Handling adds `Input.drive {throttle, brake}`. This item adds `steer`, `shift` and the source to it, and `jumpHeld` becomes `hand`|
|Handling's interim W and S rule in `Driving.step`|replaced by an optional `Driving.pilot` hook that this item sets, and used again when the hook is removed|
|`input.jump` sets `drive.braking` in `Driving.step`|already removed for Space by handling. E in `controls.sources.vehicle` in `main.ts` and the phone in `Connections.phone` keep the latch|
|Yaw follow at 5 s⁻¹ in `Driving.step` and `Cars.finish`|both skipped while the camera hook is set, from Milestone 2, so that one owner turns the camera|
|`cam.distance = 7.15` and `cam.place(c.a, .31)` in `Driving.enter`|replaced by the entry blend|
|`zoom` saved in `Driving` and restored by `park`|the on-foot distance is saved here|
|Wheel to `Chase.zoom`|routed here while driving|
|Arrow keys in `Controls.tick`|same speeds, 2.16 and 1.36 rad/s, but start a look|
|Entry notice `connections.notice.steer-with-wasd-or-the-stick-jump-to-brake`|its text says "Jump to brake", which becomes wrong. Change the row in `localized-text-system/messages.ts` to "Steer with WASD or the stick · Space is the handbrake". It has no French text today|
|Keys V and C|unused today|

`fleet-world.ts` sets its own distance of 8 for buses and `cycles.ts` has its own camera. They keep those until they use handling rows. Also check `connections.ts`, `cabins.ts`, `src/things/crafting-system/garage.ts` and its `checks.mjs`, `src/things/physics-and-ragdoll/car-lab.ts`, `src/things/capture-harness/browser.mjs` and `src/things/interaction-arbitration/qa.ts`, which call `drive` or `chase` directly. Check expectations about Space and yaw follow in `src/things/physics-and-ragdoll/cars.test.mjs`, `src/things/ground-material-behaviour/tyres.test.mjs`, `src/things/player-controller/ownership.test.mjs`, and in `tests/`: `city-life.test.mjs`, `free-roam.test.mjs`, `phillip-exit.test.mjs`, `driver-return.test.mjs`, `play.mjs` and the `driver-*-play.mjs` scripts. No test asserts distance 7.15. Nothing here is saved, so no saved value migrates.

For QA, add a `walk.driving` getter beside `bodyLab` in `main.ts`, present only with `?qa` on localhost. Milestone 1 delivers `trace()` (one row per update of keys, control, camera pose and offset) and `live(on)`. Milestone 2 adds `view(name)` and `project(point)` for screen fractions. Milestone 5 adds `wall(x, z, width, depth, low, high)` for a temporary solid. `Bounds.box` makes four thin sides and no top or bottom, so a ceiling made with it lets the lens rise straight through. `wall` must also fill the area with one wide `Bounds.line`.

`live(on)` is needed because the body lab bypasses the real controls. While the lab is active, `update` in `main.ts` returns before `controls.tick`, the interaction prompts, `cabins.step` and the HUD, and `car-lab.ts` feeds `drive.step` from its own `input()` values. Real keys therefore never reach a lab car today. With `live(true)`, `carLab.prepare` calls `controls.tick(dt, cam)` and passes that input to `drive.step`, so the mapping under test is the shipped one. While a handling `script` is running it owns `control`, and only looking and the camera respond to events. `live` starts false after each reset. E, entry, exit, the phone, the map and travel do not work in the lab. Their checks use the ordinary game with `walk.freeze()` and stepped `walk.update(1/60)`.

Budget at LOT (defined below), 960 × 600, scale 1, chosen and not yet timed: at most 0.10 ms added to the median update and 0.17 ms to p95, with no new draw calls. The handling spec's author measured 0.30 and 0.48 ms there on their own computer, before handling exists in the game. On the Mac that checked this spec, today's update there took 0.12 and 0.16 ms. So a builder must first measure the finished handling item on Ralph and compare in the same session. The longest cast, the far bus at 16.77 m, takes 224 steps of 0.075 m against 96 today for 7.15 m, and the pitch search may repeat it five times. Run that search at most every third update. Nothing is drawn at reduced detail.

## Coverage

|Wishlist words|Where it is met|
|---|---|
|W and S for throttle, brake and reverse|Throttle table, checks 1 to 3|
|A and D with speed-sensitive steering|Steering request and handling's angle limit, check 2|
|Space for the handbrake|Throttle section, check 4|
|Mouse look that recentres after a moment|Mouse look, check 6|
|Near, far and hood cameras|Camera sections, checks 5, 8 and 9|
|Touch stick and pedals|Touch driving, checks 11 to 13|
|Immediate within ten seconds|Entry and same-update control, checks 1, 5 and 14|
|In reverse|Checks 3 and 8|
|On ice|Countersteer, check 4|

It applies to every row in handling: eleven vehicles, from the hatchback to the bus. Bicycles, boats and trains are not covered.

## Art direction

The car sits slightly below the middle of the picture, with road visible past both sides and the horizon in the upper 40%. The near view should feel close and quick, and the far view calm enough for traffic. The lens is always level except over the hood, where a little body movement tells the driver about the road. Nothing shakes for effect.

Touch pedals use the existing dark translucent buttons and the white marks of `touch-hud-layout`. The throttle is round like Jump, and the brake and handbrake are rounded squares, so the shapes can be told apart without reading. A held pedal gets the existing gold inset ring in the same frame. No driving control covers the car's tail or the attribution at either test size.

## Milestones

```json
[
 {"title":"Throttle, brake, reverse, steering and handbrake keys","goal":"Turn W, S, A, D, Space and Shift into handling controls in the same update, with speed-timed steering, quick countersteer and no Space latch."},
 {"title":"Near chase camera with mouse look and recentring","goal":"Frame each vehicle from its own size, follow it loosely, obey the mouse, recentre after 1.00 s and blend in and out of the car."},
 {"title":"Far and hood cameras, look behind and speed view","goal":"Add V and C, the hood eye, the wider view at speed, and steady views in slides, jumps and rollovers."},
 {"title":"Touch steering, pedals and camera button","goal":"Give phones an analogue steering stick, rolling throttle and brake pedals, a handbrake and a camera button at every supported size."},
 {"title":"Tight spaces, large vehicles, interruptions and budget","goal":"Handle walls, garages, trucks and buses, clear input safely on every interruption, open the service to dependents and meet the time budget."}
]
```

## Acceptance checks

These checks were worked out from the code, the dependency specs and arithmetic. They cannot run before this item exists. At revision d59661e5 the LOT, RUN and garage views were visited in the game and are clear, and the near and far frames of the sedan put every measured point on the numbers above. Run them on Ralph with headless Chrome at 960 × 600, scale 1. They need `walk.handling` and the finished `vehicle-handling-physics`, which do not exist yet, and its driving figures come from a prototype. There are two setups.

- **Lab**, for checks 1 to 4, 6, 8 to 10, 12, 13 and 15 and part of 5 and 7. Call `bodyLab.reset([x, z, yaw, 0.31], 138)`, place the vehicle with `walk.handling.place` and `seat: true`, let it settle for 1 s, then call `walk.driving.live(true)`. Reset gives clear weather, 12:00 and seed 138 and hides residents and traffic. It does not set the date: open the page with `when` `2026-06-16T12:00:00-04:00`, as `tools/things/physics-and-ragdoll/check.mjs` does with `prime` and its `/conditions` reply. Advance with `bodyLab.advance(seconds, 60)`.
- **PLAZA**, for entry, exit, prompts and interruptions. Open a fresh page, or call `bodyLab.clear()`, then `walk.freeze()` and `walk.go(258.817325, −246.919818, 2.061, 0.72)`. The prompt "Get in car" shows. Press E and choose "Get keys · $12", which a new player's $45 covers. At a pitch of 0.3 there is no prompt, so `tests/play.mjs` first tilts the view. The utility `257.45/-246.19/1` stands at yaw 0.490. Advance with `walk.update(1/60)`. Residents and traffic are present.

Send real `keydown`, `mousemove` and wheel events. Send touches with the browser's `Input.dispatchTouchEvent`, as `play.mjs` does, because `setPointerCapture` refuses a made-up pointer. Start timing at the event that begins each step. A speed in a check means `place` with that `speed`, starting at `start()`.

LOT is x −20, z −952, yaw −1.5708, facing east on level asphalt. RUN is x −1309.12, z −48.95, yaw −1.1157 on Columbia Street West. "Wide" is an independent recording camera, `view([14, 34, −900], [14, 0, −945], 55)` at LOT and `view([−1270, 8, −76], [−1295, 0, −56], 50)` at RUN. "Player" is the normal driving camera, which is still today's camera in Milestone 1. In Node, `cameraLimit` on the map data gave the full near and far boom for the sedan and the bus at LOT and RUN, and for the utility at PLAZA, so no fixed object shortens those views.

1. **Milestone 1, first press.** Lab. Place `sedan` at LOT at rest. Send W down and hold it for 3.0 s. The next update must show `control.throttle` 1 and handling's `throttle` above 0. After 3.0 s expect 19 ± 1 m and 41 ± 2 km/h, handling's own result. Record from player and wide. Then send W and S together at rest for 1.0 s: `sedan`, which has front drive, moves less than 0.05 m.
2. **Milestone 1, steering time.** Place `sedan` at LOT at 50 km/h and send D for 0.10 s: the nose turns 4.4 ± 0.6°. Place it at RUN at 130 km/h and send D for 0.10 s: the request peaks at `0.10/0.30 = 0.333 ± 0.06` and the front wheels at 2.7 ± 0.5°. Hold D for 0.30 s: the request is 1.00 and the wheels reach 8.0 ± 0.4° within 0.35 s. Press A while D is still down: the request is 0 in the next update. Repeat the 50 km/h tap in the lab with `live(false)`: nothing turns, which proves that the keys took the real path.
3. **Milestone 1, reverse.** Place `sedan` at LOT at 20 km/h and hold S. The speed passes 0.5 m/s at 0.58 ± 0.05 s and −2.0 m/s at 0.99 ± 0.07 s with one press. Release S and hold W: brake is 1 until −0.5 m/s, and throttle is 1 in the update after. Hold S again to −5 m/s and press D: the steer request is positive, and the tail moves towards the car's right in the wide view.
4. **Milestone 1, handbrake and ice.** At LOT, `sedan` at 60 km/h, hold D and press Space for 0.80 s. `hand` is 1 for 48 ± 1 updates, slide passes 5° at 0.51 ± 0.06 s and peaks at 30 ± 4°. The car must not stay latched: with W held after release, throttle is 1. Then set `surface({kind:'asphalt', wetness:0, snowDepthM:0, ice:1})`, place it at 50 km/h, hold D and press Space until `slideAngle` reaches 6°, release both and press the key towards the direction of travel. The request reaches 1.00 within 4 updates (0.067 s), where the ordinary attack would take 8 at 50 km/h and 6 at 40. The car must still be above 40 km/h at that moment for the comparison to count.
5. **Milestone 2, near framing and entry.** PLAZA. Enter the utility. `drive.car` is set as soon as "Get keys" is chosen. The camera reaches near, D 6.95 m, 0.50 ± 0.02 s later, with no frame moving the yaw over 20°. The notice names Space as the handbrake. Then place `sedan` in the lab at LOT and use `project` on four points: the horizon, the roof centre at 1.493 m above the car's centre, and the two tail corners at 0.24 m above the road. Expect the horizon at 0.389, roof at 0.523 and bumper at 0.865 of the height, each ± 0.02, and tail width at 0.395 ± 0.02 of the height. Record from player and wide.
6. **Milestone 2, mouse and recentring.** Lab. At RUN use `script` with `hold: 40, line: true` on `sedan` with near selected. Send one 1 px mouse movement first, since the game ignores the first one. Wait 2.0 s, then send mouse movement of −393 px in 0.10 s, which is 393 × 0.004 = 1.57 rad. The yaw changes in the same frame. It stays within 0.5° of its world direction for 1.00 s, and its offset is under 2° at 1.00 + 1.22 = 2.22 ± 0.08 s after the last movement. Then send 5 px: no look starts. Stop the car and repeat the 393 px: the yaw does not change in 5.0 s.
7. **Milestone 2, corner lag and exit.** Lab. At LOT run `script` on `sedan` with `hold: 50` and `steer: 1` for 1.5 s, turning about 58°. The camera trails the nose by 8 to 14°, against 11° calculated before the slide term. With `steer: 0` after that, the trail is under 2° within 0.9 s. Then use PLAZA: note `chase.distance`, enter, hold S for 1.0 s, release it and press E, which brakes. Once stopped, press E again. The car view stays for the 1.3 s exit animation. 0.35 ± 0.02 s after `drive.car` clears, `chase.distance` equals the noted value within 0.01 m.
8. **Milestone 3, far, look behind and hood.** Lab. Place `sedan` at LOT. Press V: after 0.30 s expect horizon 0.340, bumper 0.779 and tail width 0.274 of the height, each ± 0.02. Hold S to −3 m/s and hold C for 0.48 s: the first rendered frame shows yaw `a + π` ± 0.5°, and the first frame after release shows yaw `a` ± 0.5°. The steer sign does not change. Press V: the next frame uses the hood eye within 0.01 m of (0, 1.20, −1.25) in vehicle coordinates, with the horizon at 0.413 ± 0.02 and the hood edge between 0.62 and 0.85 of the height and no inside faces in the lower middle ninth. Repeat the hood frame for utility, hatch and sport. Record the C hold from wide.
9. **Milestone 3, speed, air and rollover.** Hold `exotic` at 65, 135 and 185 km/h at RUN for 1.5 s each. The field is 55.0, 62.1 and 64.0 ± 0.3°, and the `exotic` tail at 185 km/h is 0.333 ± 0.02 of the height. Then place `sedan` 3 m up at 60 km/h at LOT, with W held. It falls for about `√(6/9.81) = 0.78 s`. The camera turns under 2°, and `air` stays 0. Repeat with Shift and D: roll increases to the right. Finally place it on its roof at rest. Handling's check 20 needs the same pose, but its listed `place` fields have no roll, so add `roll` there if it is still missing. Expect the horizon level within 0.1° and the yaw still for 3.0 s.
10. **Milestone 5, walls and garage.** Place `sedan` at LOT in near. Use `wall` to put a solid 6 m wide and 4 m high, with its face 4.0 m behind the car's centre. The boom shortens in the same update to 3.80 ± 0.10 m, and no wall shows between lens and car. Move the face to 2.9 m. The lens needs 0.175 m of room, so the free length at pitch p is about `2.725/cos p`, less up to 0.10 m for the step. At 0.49 rad that is 3.06 m, below the 3.17 m limit. At 0.66 rad it is 3.36 m. So the pitch becomes 0.66 rad and the boom 3.36 ± 0.10 m. `cameraLimit` in Node gave 3.805, 3.055 and 3.355 m for these cases. Add a filled ceiling 6 m × 6 m from 2.4 to 2.6 m over the car: the longest of the five pitches allows 2.68 m, and the view changes to hood. Remove both: near returns after 0.50 s, and the boom then lengthens at 3.3 ± 0.3 m/s. Record from player and from a wide camera at `view([−14, 13, −940], [−21, 9, −952], 55)`; the ground there is at 8.0 m.
11. **Milestone 4, layout.** PLAZA, because the lab never draws the exit prompt. Open touch pages at 320 × 480, 480 × 320 and 768 × 1024 and enter the utility. Boxes match the table within 1 px at the first two sizes. At all three, every target is at least 44 × 44 px, none overlaps another or the attribution, the tail is not covered, `#primary` is hidden, and `read().bindings` of the touch layout names this item's five controls. After exit every cell returns to its earlier owner. Take a player image at each size and one wide image.
12. **Milestone 4, stick and pedals.** Lab at LOT, `sedan` at 20 km/h. At 320 × 480 put one finger at (274, 409) on the throttle and one at (69, 386) on the stick. Throttle is 1 in the next update. Move the stick finger 18.24 px right, which is 0.50 of 0.32 × 114: the request is `(0.40/0.90)^1.4 = 0.321 ± 0.01`. Move it to 36.48 px: 1.00. Slide the first finger to (210, 421) without lifting: brake is 1 and throttle 0 while the car moves forward, and never both. `hand` stays 0 throughout.
13. **Milestone 4, touch look and rear view.** Lab at RUN, `sedan` at 30 km/h. Hold the throttle and rest one finger on the centre of the stick. Drag the scene 100 px left with a third finger. The yaw changes by 100 × 1.42 × 0.004 = 0.568 ± 0.02 rad and the other controls do not change. Hold that finger still for 3.0 s: no recentring. Lift it: recentring starts 1.00 s later. Hold Camera for 0.50 s: rear view appears at 0.35 ± 0.02 s and the camera choice does not change.
14. **Milestone 5, interruptions and first ten seconds.** PLAZA. Hold W, press E and choose "Get keys" by clicking: throttle stays 0. Release W and press it 0.10 s after the hand-over: the next update has throttle 1, during the entry blend. Then hold S until the car passes −2 m/s, add D, Space and C, and dispatch `blur`: all controls are 0 and the forward view is back in the next update. They stay 0 for 1.0 s without a fresh press. Repeat from motion for each of these. Phone (P): controls are 0 except the latch's brake 1, and the car stops. Map (M): after closing it, the first update has all controls 0. Cancelled touch on the brake pedal, on a touch page: brake is 0. `walk.go` to LOT: `read().active` is false and the player is on foot with the on-foot distance. `walk.things.stop()` then `restart()`: after stop, `Driving.pilot` and `Chase.vehicle` are unset and the five touch controls are unregistered. After restart they are back once, and if the car is still occupied all controls are 0. In a Node test with a fake context, make each step of `setup` throw once: it rejects, and every hook, listener and element acquired before it is released. Make the mapping hook throw once while driving: S still brakes through handling's interim rule.
15. **Milestone 5, bus and frame time.** Lab. Place `bus`, handling's plain box, at RUN. Near distance is 13.50 ± 0.05 m, and the roof and bumper are at 0.523 and 0.983 ± 0.02 of the height. Far is 16.77 ± 0.05 m, with the bumper at 0.868. Record from wide. Then time `sedan` in near at LOT as `cars.mjs` does: 21 groups of 30 `walk.update(1/60)` calls, dropping the first. Measure with this item's hooks removed and then set, in one session on Ralph. The median rises by at most 0.10 ms and p95 by at most 0.17 ms. Repeat with the bus in far and a wall 4 m behind its tail: the median rises by at most 0.30 ms. Draw calls equal those with this item off at the same camera pose.

## Out of scope

- Engine, tyres, steering angle limits, rack speed, slide catch and righting forces belong to `vehicle-handling-physics`.
- Door, seat and key animation, theft and vehicle bodies belong to `vehicle-framework` and its related items.
- The speedometer and gear display belong to `vehicle-hud`. The dashboard and driver's-eye view belong to `vehicle-interiors` and `first-person-view`.
- Horn, engine and tyre sounds belong to `vehicle-audio`. Headlights and turn signals keep their present owners.
- Remapping, sensitivity menus, camera shake and saved preferences belong to `control-and-comfort-options`. Pads and vibration belong to `gamepad-support`.
- Shooting or aiming from a car, a cinematic camera, tilt steering, button steering, and driving bicycles, boats or trains are not included.
