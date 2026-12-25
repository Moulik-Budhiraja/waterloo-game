# Optional first-person view

## Summary

Pressing V moves the camera into the student's eyes, and pressing it again returns to the follow camera at the distance the player had chosen. The student is the same body in both views, so looking down shows their own chest, pack straps, legs and shoes, and held items sit in their real hands. Every action keeps its third-person timing and contact points, and an audit proves that each one has a correct pose from the eyes. A small bob follows the real step cycle and can be turned down to exactly zero. Rolling the wheel leans in to read notices and frame photos. The view works on foot everywhere in Waterloo and Kitchener, on bicycles, as a passenger, and in vehicles that have a finished interior.

## References

Research was done on 24 December 2026 on a computer that cannot play video or run the game. No footage was timed. Every feel value below is therefore marked "chosen", and Milestone 1 includes the job of counting footage and correcting the chosen blend time.

* [Rockstar Games, "Grand Theft Auto V: First Person Experience"](https://www.youtube.com/watch?v=bVqi9oCxzD4), 4 November 2014, 184 s. I looked only at YouTube's storyboard stills, about 2 s apart, so the times are approximate and show composition only. A phone is held at the lower right at about 0:18. The driver's-eye view from about 0:20 to 0:52 shows the dashboard, wheel and both hands. A sleeved left arm reaches across the view at about 1:06, a bat fills much of the left side at about 2:04, and a motorcycle shows its instruments and both hands from about 2:08. Take the low hands, visible sleeves and recognisable items.
* [GTA BOOM, first versus third person guide](https://www.gtaboom.com/first-vs-third-person-view-guide/), undated page read 24 December 2026. Take V as the key on PC, the separate foot and vehicle views, the head bob switch, the adjustable field of view and the third-person knockdown option.
* [GTA BOOM, first-person settings guide](https://www.gtaboom.com/first-person-controls-settings-guide/), 24 December 2014. Take its separate first-person comfort rows.
* [Engadget, 4 November 2014](https://www.engadget.com/2014-11-04-grand-theft-auto-5-commits-to-first-person-on-ps4-xbox-one.html). Rob Nelson of Rockstar North says the animations are new in first person "because it all has to be animated to the camera". Take the rule that arms are framed for the eyes.
* [PCGamesN on GTA V's first-person mode](https://www.pcgamesn.com/grand-theft-auto-v/grand-theft-auto-vs-first-person-mode-is-real-and-looks-great), November 2014. It reports about 3,000 new weapon animations. Take the need for a complete list of actions, which the registry below supplies.
* [Hirasaki and others, Experimental Brain Research 127, 1999](https://link.springer.com/article/10.1007/s002210050781). I could read only a search summary, which says the head moves up and down about 4 cm at 0.8 m/s and about 10 cm at 2 m/s. Take it as the plausible range for bob.
* [Xbox Accessibility Guideline 117](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117), page dated 2 December 2026. Take optional bob, an adjustable field of view, a choice of view and no forced camera movement.
* The project itself, read on 24 December 2026: [third-person camera](third-person-camera.md), [character animation](character-animation.md), [held props](held-props-and-grips.md), [comfort options](control-and-comfort-options.md), [driving camera](driving-controls-and-camera.md), [gaits](locomotion-gaits.md), [body pose](../../src/things/character-animation/base.ts), [people](../../src/people.ts), [life](../../src/life.ts), [mirrors](../../src/optical-frames.ts) and [the frame loop](../../src/main.ts).

### Offline measurement

I posed `public/assets/student.glb` with a copy of the walk formulas in `base.ts` and drew it from the eye socket with a small software rasteriser. This is geometry only, without layers, clothes physics, lights or held items. Numbers marked "offline" come from it. The model has 17,418 vertices and 22,856 triangles in one mesh. The Head joint owns 8,296 of those triangles and each hand owns 372. The hand has no separate finger joints.

## Player experience

I stand outside the Arts library and press V. The view glides forward past my shoulder and settles at my eyes in a fifth of a second, and the door handle that was under the dot is still under the dot. When I look down I see my sweatshirt, both straps of my pack, my jeans and my shoes on the real paving. My shadow has a head, and so does my reflection in the glass.

When I walk, the view rises and falls by about four centimetres in time with my footsteps. My empty arms hang at my sides and show only when I look down. When I run, my fists pump into the bottom corners. My hand and sleeve hold a coffee at the lower right. I click to drink, and the cup rises to my mouth, tips and comes down with less in it.

I point at the handle and press E. My arm goes out to the real handle, my palm meets it and the door moves with my hand. When I punch, my fist reaches the same person at the same instant as it would from behind. If I miss, I see the arm extend into empty space and come back. When someone knocks me down, the view leaves my eyes so that I can see how I land, and returns when I am standing.

Indoors I walk up to a notice and roll the wheel, and the picture leans in until the small print is sharp. Rolling back restores the normal view. Holding up the phone shows the real scene on its screen.

A good version feels like one body seen from inside, with planted feet, hands that touch what they use and a level horizon. A bad version shows floating arms, a hollow neck, a hand that stops short of the handle, a punch that lands before the fist arrives, a wall seen from inside, or a camera that turns by itself.

The view adds no sound. Footsteps, cloth, doors and voices keep their owners' sounds. `src/sound.ts` already hears from 1.6 m above the feet and takes only its direction from the camera. Keep that in both views, so sounds do not change position when V is pressed.

## Behaviour and numbers

Distances are metres, angles are radians unless a degree sign is shown, and the lens frame is (right, up, forward). Yaw 0 looks north and positive pitch looks down, as in `third-person-camera`. S(u) = u²(3 − 2u) with u clamped to 0 to 1.

### One body

Keep the skinned student, clothes, pack, footwear and held props. Do not make a second pair of arms. In the player's own main view, discard only the fragments whose main skin index is the Head joint, which is index 10 in the student and which owns the face, hair and hats. Offline, removing just that joint left no hole and no visible back face when looking down to pitch 1.30 at a 65° field. Resolve the joint by name on each body and never by the number 10.

Extend the `pageView` uniform in `src/people.ts`, which reads `reading.value`. Mode 0 draws everything, mode 1 is the existing arms-only book view and mode 2 is own view. The shader now treats every value above 0.5 as mode 1, so its test must become an exact range. `visibility()` resets the value to 0 on every pose and `src/reading.ts` then sets 1 for an open book. Store own view separately, choose mode 2 only at draw time, and let mode 1 win. Separate meshes on the Head joint, such as glasses and the `PlayerHelmet` in `src/cycles.ts`, get the same mode uniform and discard. Do not move them to an excluded render layer, which could also remove their shadow or reflection. `src/lens.ts` takes ambient occlusion from the depth of the same main render, so the discard covers it. The roof pass in `src/shelter.ts` never draws the student and needs no change.

Shadow maps, reflections, photo tools and capture cameras draw mode 0 with zero shift. The reflecting passes today are the bracket in `src/optical-frames.ts`, which forces the student visible only within 9 m, two reflectors in `src/eng-court.ts`, one in `src/park-water.ts` and the vehicle `CubeCamera` in `src/motors.ts`. Wrap each in `ownView(0)`, which restores the previous mode in a `finally` block.

### The lens

The lens starts from the posed `eyes` socket of `character-animation`, which is (0, 0.09, −0.103) in the Head joint. That socket is 0.055 m below the modelled pupils and is the chosen eye point. For the normal student the offline averages, relative to the point between the feet, are these.

|State|Height|Forward|
|---|---|---|
|Standing|1.629|0.134|
|Walking, average over a cycle|1.592|0.161|
|Running, average over a cycle|1.562|0.2735|

Blend between the rows with the gait and run weights that `base.ts` uses. Place the forward distance along the view yaw and not along the body yaw, so that the view does not swing when the body catches up. Multiply all three by the body's own eye height divided by 1.629 for other body sizes.

Let c be the distance from the lens to a corner of the near plane: c = 0.052 × √(1 + tan²(f/2) × (1 + aspect²)), where f is the vertical field. Limit the horizontal offset to 0.28 − c and the height to 1.74 − c − 0.01. The controller capsule has radius 0.29 and height 1.74, so both limits keep the near plane within its outline. The results at the extremes are as follows.

|Field and shape|c|Horizontal limit|Height limit|
|---|---|---|---|
|65°, 16:9|0.0853|0.1947|1.6447|
|85°, 16:9|0.1102|0.1698|1.6198|
|65°, 32:9|0.1329|0.1471|1.5971|
|85°, 32:9|0.1835|0.0965|1.5465|
|70°, 390 × 844|0.0657|0.2143|1.6643|

At the widest setting the view therefore sits 0.083 m below the standing eye, which is better than seeing through a door frame. For a body of another size replace 0.28, 1.74 and 0.01 with its own capsule values.

The capsule has a rounded top, so a low branch, a sloped attic ceiling or a door header can still come close. Pass the finished lens through the `camera-collision-indoors` safety step every frame. That item is only a spec today. Until it exists, cast from the capsule axis at the lens height to the lens with `physics.cameraLimit(x,y,z,dx,dy,dz,max)`, then with `physics.viewCast` when that optional function is present, and stop 0.01 m plus c short of the nearer hit. `viewCast` is absent outdoors until a door installs it. `cameraLimit` never returns less than 0.12 m, so a result of 0.12 m counts as a hit on the axis and puts the lens at zero horizontal offset. The normal result is no change.

Orientation is the player's yaw and pitch only. Never add roll, the Head joint's rotation or an animation's rotation. Pitch is limited to −1.30 to 1.30 (chosen, because it shows the shoes and avoids the pole). Mouse gains, arrow-key rates, the look tail and inversion come from `third-person-camera` unchanged.

The dot is the centre of the lens. Keep the rules in `src/things/interaction-arbitration/index.ts`: reach is horizontal from the feet, the view test runs from `ctx.camera`, the hand path starts 1.374 m above the feet, and a target must be in the picture and under the dot or within a quarter of the picture height of it. Glass blocks the hand and not the view. A closed door blocks both.

### Pressing V

|Time from the press|What happens|
|---|---|
|0 s|The keydown is accepted once. Key repeat is ignored. The view choice is saved and the lease is requested.|
|0 to 0.20 s|The lens moves from its present pose to the target pose with weight S(t/0.20). Look input works throughout.|
|0.20 s|The new view is complete. `view` is emitted with the new mode.|
|Release or hold|Nothing. V has no hold action.|

The 0.20 s is chosen to match the shoulder change in `third-person-camera`. V is ignored in a text field, with Ctrl, Alt or Meta held, while paused, and while a map or menu owns input. It is not buffered.

A second press during the blend runs the same progress value backwards, so a press at 0.10 s returns to the start 0.10 s later without a jump. Reduce motion makes the change a cut. No fade is used.

During the blend draw the whole student until the lens is within 0.60 m of its first-person position, then draw mode 2. On a straight path of about 4.9 m, the remaining share is 0.60/4.9 = 0.122, and S(u) = 0.878 at u ≈ 0.78, so the head disappears for about the last 0.044 s. If the lens would pass through the body, move its path sideways to the current shoulder until it is level with the ear, keeping 0.12 m from the head surface (chosen, more than twice the near distance).

On entry the thing under the dot stays under the dot. Take the first solid hit along the dot's ray before the press. If the hit is at least 1.5 m from the first-person lens, turn yaw and pitch toward it, by at most 0.35 each (both chosen, so that a near wall cannot spin the view). If there is no hit within 60 m, keep the angles. The turn uses the same S weight, and the player's own look input is added to it. On exit keep the yaw, clamp the pitch to the follow camera's −0.38 to 1.22, and restore the follow distance. The follow camera then applies its own collision. Today `Chase.shoulder` is automatic and `zoom` is continuous from 2.7 to 7.2 m, so there is no chosen shoulder to restore. Restore it too once `third-person-camera` is built.

Seats, tables, sports, the lawn, pets and item exchanges write `cam.yaw` or `cam.pitch` today. In first person, accept such a write only when it places the player, for example when they sit down. Ignore the turns that follow, because the camera must not turn by itself.

### Head bob

Bob is a function of the walk phase a, where 2π is one left step and one right step. It is never accumulated, because the frame loop can evaluate a camera more than once per update. These fits describe the student's own posed eye to within 0.0002 m (offline).

|Gait|Vertical|Sideways|
|---|---|---|
|Walk|0.0213 × cos(2a + 2.464)|0.0232 × cos(a − 2.050)|
|Run|0.0811 × cos(2a + 1.794)|0.0231 × cos(a − 2.167)|

Multiply by the player's bob setting, by the gait weight, and by 1.0 for walking or 0.55 for running, blended by the run weight. The running factor is chosen, because the full 0.162 m of running travel is tiring and exceeds the 0.10 m that the walking study reports at 2 m/s. At 100% the vertical travel is 2 × 0.0213 = 0.0426 m when walking and 2 × 0.0811 × 0.55 = 0.0892 m when running. At 0% both terms are exactly 0, so the lens height is constant for a constant gait weight and does not follow the hips.

Bob only moves the lens. It never turns it. Landing dips, stairs, slopes and crouching are real changes of height and stay at 0% bob. Smooth a stair step with the controller's own step smoothing and add none here. Breathing is left out of the lens.

When `locomotion-gaits` replaces the cycles, refit the four amplitudes and phases with the offline script and store them beside the clip version. A clip with no fit uses zero bob and is reported by the audit.

### Keeping the torso behind the lens

The capped and steadied lens is not exactly where the running head is. Without a correction, running at 0% bob brought the chest to the near plane, and 4% of the picture showed the inside of the body (offline). So in the main lens only, shift the upper body by the difference between the lens and the posed eye. Weight the shift by the rest height of each vertex.

* Vertices on Hips, Spine, Chest and Head: S over rest heights 0.95 to 1.25.
* Vertices on the two upper-arm joints: S over rest heights 1.16 to 1.40.
* Vertices on forearms, hands, thighs, shins and feet: 0, so hands and shoes remain at their true contacts.

Offline this shift was at most 0.114 m at 65° and 0.133 m at 85°. The nearest surface was then 0.078 m and 0.068 m away, with no visible back faces in 24 phases of the run. Do the shift in the vertex shader with one vector uniform that is zero in every other pass. Things attached to the chest, such as pack straps, use the same weight.

### Where the body faces

In first person the body faces the view, using the facing request specified by `locomotion-gaits`, which is not built. That request allows one owner and refuses a second except `aim-mode`. If it refuses, keep the lens on the view yaw, let the other owner turn the body and ask again when it releases. Standing still, the torso twists up to 1.047 rad (60°) over planted feet. Beyond that the feet step round by up to 90° in 0.40 s. Moving hips turn up to 0.873 rad (50°) toward the direction of travel.

Speeds come from that spec. Facing caps ordinary movement at 1.4 m/s forward, 1.0 m/s sideways and 1.0 m/s backward. With Shift the caps are 3.0, 2.0 and 2.0 m/s. If Shift or sprint is held and travel is within 0.785 rad (45°) of the view, release the facing request so that the player runs at the full third-person speed. Return to facing when travel leaves 0.873 rad, which stops flicker at the limit. The player is therefore slower sideways and backward than in third person, as a person is.

Until `locomotion-gaits` is built, add an optional facing yaw to `target(p, input, yaw, h, gaits)` in `src/things/player-controller/drive.ts`, passed by its caller in `step.ts`. Without it the function behaves as now, turning toward travel only when input exceeds 0.075. With it the body turns to that yaw even with no input, using the present 1 − exp(−16h) approach. `Walker.tick` in `src/physics.ts` holds a second copy of the turn for the older path and needs the same option. Both files advance `phase` by distance and always forward for ordinary movement, so subtract it instead for travel more than 1.571 rad from the view. Keep today's speeds. Turn the hips by up to 0.873 rad with an opposite turn in the chest. Some sideways foot sliding remains until that item arrives, and the check for it reports the distance without failing.

### Framing the arms

At level pitch no part of the arms is in view while standing, walking or running (offline). A framing step moves an arm into view only when no action owns it. It runs after `life.pose`, whose older `hands.pose` writes bones directly, and before `finishPose`, which samples the body that `readPose`, `readSocket` and the foot events use.

Moving the arm does not move the item. For an item held through the `Grips` service, `src/things/held-props-and-grips/orders.ts` calls `service.targets(token, sample)` and then places the object from the service's own pose. Framing therefore supplies the eye-frame item pose in that sample, and the service solves the hand to it. Food trays, plates, exchanges and the tools that `src/gestures.ts` places in the actor's group follow no such target. Leave their arms unframed, and list them in the audit, until their owner accepts one.

Wrist targets below are chosen from the offline pictures, and mirror for the left hand. They are lens-frame values, with the pitch used for the frame limited to −0.35 to 0.60, so the arms leave the view naturally when the player looks far up or down.

|Situation|Right wrist (right, up, forward)|Left wrist|
|---|---|---|
|Empty hands, standing or walking|No framing. The arms hang and are visible when looking down.|The same|
|One-hand item|(0.17, −0.20, 0.36)|Not framed|
|Two-hand item|(0.13, −0.24, 0.34)|(−0.13, −0.24, 0.34)|
|Fists raised|(0.15, −0.19, 0.30)|(−0.13, −0.17, 0.38)|
|Running with empty hands|(0.21, −0.32 + 0.11k, 0.20 + 0.12k)|(−0.21, the same formulas)|

For running, k = 0.5 + 0.5 × s × cos(a − 0.23), where s is 1 on the right and −1 on the left. At k = 0 the fist is at (0.21, −0.32, 0.20) and below the picture. At k = 1 it is at (0.21, −0.21, 0.32) and in the corner. The longest reach in any framed case is 0.560 m, and the arm can reach 0.577 m, which is 98.5% of its two bones. For another body, multiply targets by its arm length divided by the student's. If a target is still too far, move the wrist toward the shoulder and never stretch the arm.

Solve the elbow down and outward along (0.45 right, −1 up, 0.15 back). Blend framing in and out over 0.15 s (chosen, shorter than the view change so the arms are settled first). Keep the item's grip on the hand and the item's orientation to the eyes as `held-props-and-grips` defines them. An item with its own near-face pose, such as a phone, map or book, uses its owner's pose instead of this table.

At 65° and 16:9 a one-hand wrist appears at (0.17/0.36)/(tan 32.5° × 1.778) = 0.417 across and −(0.20/0.36)/tan 32.5° = −0.872 up in normalised units. On a 640 × 360 picture that is (320 + 0.417 × 320, 180 + 0.872 × 180) = (453, 337) px. For a chosen base field below 65°, multiply the up value by tan(f/2)/tan 32.5° so that the hand stays in view. Do not do this while leaning in, because the arms should leave a reading view. In portrait limit the sideways value to 0.75 × forward × tan(half the horizontal field). At 70° and 390 × 844 with forward 0.36 this is 0.087 m.

Near a wall, sweep a 0.06 m sphere from the shoulder to the wrist target, together with the item's registered bounds. If it hits, pull the target back to 0.01 m before the hit. If less than 0.25 m remains, lower the arm to the ordinary carry pose over 0.15 s, and raise it again after 0.30 m has been clear for 0.10 s. The arm never pushes a person, prop or door.

### Actions

An action keeps its owner's clock, target, contact test, sound and result in both views. First person must not start, delay, speed up, aim or finish an action. The camera is never steered to a hand. The timeline for a punch is the pattern for them all.

|Time|Result in both views|
|---|---|
|Press, 0 s|The owner accepts the action and its layer takes the arm. Framing releases that arm over 0.10 s, but never later than 0.05 s before the contact window opens.|
|Hold or release|Whatever the owner defines. Framing has no input of its own.|
|Contact, 0.133 s up to but not including 0.32 s|The owner tests the posed knuckle. The framing weight on that arm is 0. A hit moves both bodies as `damage-model` and the melee owner decide.|
|Miss, 0.32 s|The arm is extended into empty space. No correction is applied.|
|End, 0.46 s|The layer releases the arm. Framing returns over 0.15 s.|
|Next press, 0.48 s|Accepted as before. If it comes sooner, the owner's own buffering decides.|
|Cancel or forced release|Framing returns from the present pose over 0.15 s. Nothing snaps.|

The registry `src/things/first-person-view/actions.ts` gives each action one profile. The table lists every present family. `Motion` values are those declared in `src/actions.ts`.

|Profile|Used by|Rule|
|---|---|---|
|contact|Door handles, card readers, buttons, pickup and put down, `press`, `push`, `rub`, piano, foosball, tills, crafting, repairs, stair rails|The hand goes to the true point. No adjustment is allowed within 0.10 s of contact.|
|strike|The unarmed combo in `src/connections.ts`, `kick`, shoves, grabs, melee items|True path from the owner. The leg of a kick is drawn as posed, including when it is below the view.|
|swinging item|`swing` (bat, racket or paddle), `drive` (the cricket bat stroke), `pool`, `shuffle`, `slapshot`, `curl`|True path. The item may cross the view but keeps 0.08 m from the lens.|
|release|`throw`, `toss`, `deliver` (cricket bowling)|True hand and release point. The object leaves from the hand and flies along the owner's path.|
|mouth|Drinking, eating, calls held to the mouth|The rim or food goes to a point 0.11 m below and 0.12 m in front of the lens, tips there, and returns.|
|show|`wave`, and later pointing, shrugging, clapping and thumbs up|If the wrist is outside 85% of the half-width or half-height, move it inward by up to 0.18 m within arm's reach.|
|grips|Steering wheels, handlebars, ladders, railings, seats with arms|Hands stay on the real grips.|
|read|Phones, notes, books, maps, menus|The item owner's near-face pose.|
|full body|Climbing, vaulting, swimming, falling, getting up|Follow the body. No arm framing.|
|none|Actions with no hand part|Nothing is adjusted, and the audit still lists the action.|

The 0.11, 0.12 and 0.18 m values are chosen. The mouth is really about 0.05 m below the eye, where a cup would be inside the near plane. In the main lens the cup and hand are drawn at the lower point, and other cameras see the cup at the mouth. Do this with the same own-view vertex offset that moves the torso, applied to that hand only. The item is a separate mesh, so give its material the same uniform while it is used.

A new layer kind or motion with no profile uses `contact` if it supplies a target and `none` otherwise. It is listed in the audit as an error, so an unmapped action still works and cannot go unnoticed.

The present hand is a single shape without fingers. Fingers appear here unchanged when `human-body-generator` supplies them.

### Field of view and leaning in

The base field is 65° vertical, adjustable from 55° to 85° in steps of 5°, with 5° more in portrait. The default is chosen between the 55° outdoor and 68° indoor follow fields, and it does not change at a doorway. The setting is separate from the follow camera's field.

In first person the wheel leans in. Every 80 px of wheel travel is one step, as `third-person-camera` specifies. Today's `Chase.zoom` is continuous and must not receive the wheel in first person. The steps are the base field, the midpoint between it and 40°, and 40°. From 65° these are 65°, 52.5° and 40°. Each step takes 0.15 s with S (chosen). A base of 55° gives 55°, 47.5° and 40°. The wheel never leaves first person, so a long scroll at a notice cannot throw the player out of the view. Rolling out at the base field does nothing.

While leaning in, multiply mouse and arrow rates by tan(f/2)/tan(base/2). At 40° from 65° that is 0.364/0.637 = 0.571, so an object under the dot moves by the same number of pixels. Running, starting a strike or entering a vehicle returns to the base field over 0.15 s. If an item in hand uses the wheel, that item's owner decides and says so in its prompt.

Capital letters in 12-point type are about 2.96 mm high. At 0.35 m on a picture 1,080 px high they are 540/tan 32.5° × 0.00296/0.35 = 7.2 px high at 65° and 540/tan 20° × 0.00296/0.35 = 12.5 px at 40°.
### Reading and photos

The existing close inspection in `src/close-view.ts` keeps its content, distance limits of 0.82 to 2.16 m, 0.105 m walking release and refusal behind an obstacle. In first person its blend starts and ends at the lens and not at 1.37 m. The player may also simply walk up and read the real surface. Both use the real page texture, so no new text is drawn here.

Photos belong to the phone and camera items. They ask for the lens pose with `readLens` and always draw mode 0, so the whole person appears when the camera faces the player. The phone in the main view keeps showing the live scene. Do not draw the phone picture into itself.

### Vehicles and bicycles

Remember the foot view and the vehicle view separately (default) or link them with a settings row. In a vehicle V belongs to `driving-controls-and-camera`, which cycles its cameras. That item is a spec only, so V does nothing in a car until it is built. This item then adds `driver` after `hood` with `addView('driver', provider)`. The provider places the lens at the driver's posed eye, applies the seat's yaw and pitch limits from `vehicle-interiors` (a wishlist item with no spec yet), adds no bob, and draws mode 2 with both hands on the real wheel. It reports unavailable until that vehicle has a ready interior, and V then skips it.

On a bicycle the lens uses the rider's posed eye, a level horizon and no bob, and shows the real bars and hands. Bus, train and Ion passengers use the foot view, with vehicle motion added to the lens position and not to its roll. During bus duty V keeps its present three views in `src/shift.ts`. Its `stopImmediatePropagation` stops only listeners registered after it, so this item must also check for duty itself.

### Knockdowns and special movement

By default a knockdown, ragdoll or fall of more than 1.0 s hands the camera to its third-person owner with the 0.20 s blend, and first person returns by the same blend when `recovery` ends. The setting "Stay in first person when knocked down" keeps the lens at the head's position, limited by collision, with the player's own yaw and pitch and a level horizon.

Swimming, climbing, mantling, sitting and lying follow the posed eye position with a level horizon and no framing. Limit lens speed relative to the body to 3 m/s (chosen, so a fast pose cannot jerk the view). Going under water uses the rules of `waterline-camera` when that item exists. A ride that hides the student, such as travel or dish duty, uses its own camera and returns to the saved choice.

### Settings

|Row|Values|Default|
|---|---|---|
|Start in first person on foot|Off, On|Off, remembers the last use of V|
|First-person field of view|55° to 85°, step 5°|65°|
|Head bob|0% to 100%, step 10%, owned by `control-and-comfort-options`|100%, or 0% with Reduce motion|
|Vehicle view|Separate, Same as on foot|Separate|
|When knocked down|Third person, Stay in first person|Third person|

New players start in third person. The touch view button is at least 44 × 44 CSS px and sits with the context buttons, away from the stick and the camera area. A pinch leans in. Gamepad View cycles near, middle, far and first person.

## States and edge cases

The states are `third`, `entering`, `first`, `leaving`, `borrowed` and `suspended`. `borrowed` means another owner has the camera, for example a knockdown, travel, bus duty or a cutaway. `suspended` means the page is hidden, a menu is open or the body is not ready.

* **Loss of focus or pointer lock.** Keep the view and its angles. Regain them without a jump. The click that recaptures the pointer never punches.
* **V during another owner's shot.** Save the choice and show nothing until the owner releases. The latest press decides.
* **Lease refused.** Stay in the current view and keep the saved choice unchanged. Retry only on the next press.
* **Failure part way.** The feature host releases a feature whose `update` throws, but `src/main.ts` calls the framing and lens steps directly, so wrap both in their own `try`. If either throws or returns a value that is not finite, drop to third person by a cut, restore mode 0, clear the shift uniform and log one error. Movement and actions continue.
* **Failure at startup.** An exception in any `setup`, or a missing name in `requires`, stops every feature and the map. Require only features that exist, and catch this item's own optional work. `character-animation` provides no service when the student's rig fails, so read `avatar.body` and stay in third person when it is absent.
* **Late results.** Every lease, body and prop carries a generation number. A result from an older generation is ignored and its handle is released.
* **Body replaced** by clothes, a new outfit or a detail change. Resolve the joints and masks before the new body is shown. If that fails, use third person until it succeeds.
* **Restart and disposal.** `dispose` releases the lease, listeners, layers, settings rows and vehicle view, and draws mode 0. Installing again must work with no reload.
* **Teleport, stairs and lifts.** A discontinuity snaps the lens. A lift carries it. Stairs use controller smoothing.
* **Tight spaces.** With the body against a wall, glass or a closed door the lens stays inside the capsule. A door swinging toward the player moves the player by the door's own rules and cannot pass over the lens.
* **Crowds.** Another person's body can come within the near plane only if capsules overlap. If one does, fade that person's nearest 0.10 m with the existing dither, and never the player's hands.
* **Handcuffs, carried people and injuries.** The owner's pose wins, and framing stays off for the arms it uses. The player can always look and move as that owner allows.
* **Close inspection.** `visibility(distance)` keeps its present behaviour, including hiding the student below 1.196 m and restoring it above 1.285 m. The checks at lines 91 and 92 of `src/things/character-animation/coverage.ts` must still pass.
* **Dark, rain, snow and heat.** Exposure, rain, breath and snow use the main lens as before. This item adds no water drops, dirt or blur. Gloves and sleeves follow the clothes that are worn.
* **Reload.** The foot and vehicle choices, field and knockdown setting persist per device in `localStorage` under `waterloo.thing.1.first-person-view`. A lean is not saved. An unreadable record uses the defaults for the session. `src/things/save-state/store.ts` protects such a record and ignores later writes to it, so new choices last only until reload until the record is cleared. Say so once in the settings section.

## Interfaces

### Provided

Everything in this list is new. The feature is `src/things/first-person-view/thing.ts`, which the build finds by its file name, with `version: 1`, `scope: 'device'`, an `accepts` test for its record and `setup`.

* `installFirstPerson(host): FirstPerson` in `src/things/first-person-view/index.ts`, with `toggle()`, `set('first'|'third', {instant?})`, `mode()`, `readLens()`, `subscribe(fn)` and `dispose()`.
* `readLens()` returns position, yaw, pitch, field, near distance, lean step, blend, state and serial as an immutable copy.
* `view` events carry `{from, to, serial, reason}`. Perception, audio, tutorials and photo tools can listen. They must not infer the view from the camera distance.
* `ownView(mode, draw)` draws a pass with mode 0, 1 or 2 and restores the earlier mode. Mirrors, photo tools and security cameras use it.
* `registerAction(id, profile)` returns a remover. A later action item registers its own profile here. It may supply near-face targets, but it cannot change its timing.
* `registerPose(itemKind, targets)` lets firearms, umbrellas, bags, instruments and tools replace the framing table for their item.
* `walk.firstPersonQA` on a loopback address with `?qa` gives `prepare`, `ready`, `set`, `pose({phase, gait, run, bob, pitch})`, `observe`, `audit`, `setModeForced`, `look(yaw, pitch)`, `fixture(name)` and `dispose`. It is registered with `registerCapture('first-person-view', …)` and removed from ordinary builds. Milestone 1 delivers it with the `mirror` fixture. Later milestones add the fixtures their checks name.

### Used

* `third-person-camera`: `requestView`, `submitFrame`, `readFollow`, `setOptions`, `inputLook`. These are names in its spec and none exists today. If it is not built when Milestone 1 runs, add one adapter around `Chase` that saves its distance, yaw and pitch, supplies the final pose, and is deleted when the real lease arrives.
* `character-animation`: `finishPose`, `readSocket`, `readPose`, `playLayer`, `subscribeBody`, `masks` and layer ownership. Kinds rank physical, recovery, paired, held, gesture, gaze and personal. Framing is below them all. The exception is a `held` layer that only carries an item. Framing may move that arm, because the item follows the hand. A held layer with a use in progress owns the arm.
* `held-props-and-grips`: grip, bounds and regrip. A held layer is a use when `service.inspect('player')` shows a sample whose `use` is `ear`, `camera`, `mouth` or `work`, or when `life.motion` is set. Otherwise it is a carry.
* `locomotion-gaits`: facing request, phase and weights, with the fallback given above.
* `control-and-comfort-options`: `comfort.define` for V in the foot context and `comfort.scale('bob')`. That item is not built either. The fallback is a single KeyV listener with the ignore rules above, and a local bob row that uses the same 0 to 1 scale.
* `src/map-settings.ts`: today it exports `mapSettings(ui)` with one section, which the audio menu takes. The `settings-menu` spec defines `register(owner, options, write)`. If that is missing, add it in exactly that shape and let the module hold a list of sections, with the audio menu unchanged as the first.
* `camera-collision-indoors`, `driving-controls-and-camera`, `vehicle-interiors`, `gamepad-controls`, `waterline-camera`, `phone-in-hand` and `writing-and-notes`, each through the hook named above. None is built. Look each up when used, never in `requires`. Missing items are skipped and reported by the audit.

No wishlist entry depends on this item. Aim mode, photo tools and firearms are the likely users.

### Existing code that changes

|Place|Change|Who decides|
|---|---|---|
|`src/main.ts`, before each of the two `finishPose(avatar, p.elapsed)` calls (isolated tests and the main path)|Solve framing from the table lens, which needs no posed eye on foot.|This item in `first`|
|`src/main.ts`, after each of those calls and before `controls.arbitration.present`|Compose the lens once, then copy it to `gfx.sky.position` again.|This item in `first`, the lease owner otherwise|
|`crowd.tick`, `trail.tick`, `woods.update` and `atmosphere.view`, which run earlier with the camera|They would read the follow camera. Before them, set the camera to the lens for the feet of that moment. The last compose corrects it.|This item in `first`|
|`src/main.ts`, `woods.reveal`|Pass 0 in first person, so foliage does not fade around a head that is not drawn.|This item|
|`src/main.ts`, `avatar.group.visible` for travel, duty and vehicles|Unchanged. A hidden group means `borrowed`.|The existing owner|
|`src/life.ts` line 524, `actor.visibility`|In first person pass a large distance unless close inspection is blending.|This item, then close inspection|
|`src/people.ts`, `pageView`|Extend to the three modes and add the shift vector.|The render pass|
|`src/optical-frames.ts`, `src/eng-court.ts`, `src/park-water.ts`, `src/motors.ts`|Draw mode 0 with zero shift.|The reflecting pass|
|`src/close-view.ts`|Start and end at `readLens` in first person.|Close inspection|
|`src/lens.ts`|Choose mode 2 unless `lens.presentation` is set with `primary` false, so a separate capture view sees the head.|The render pass|
|`src/shift.ts` line 144|Unchanged, with the duty check described above.|Bus duty|

About 57 test files use `Chase`, as do `tools/survey/cameras.mjs` and `seat-check.mjs`. They start in third person and need no edit. The only script that presses V is the bus-duty replay in `tools/world/findings/fix-system-bus-shift-play-1/`, which must still show the bus views. No file is deleted and no saved value is migrated.

## Coverage

First person works at every place the student can stand, sit, swim, ride or climb, outdoors and indoors, in Waterloo and Kitchener. It places no objects, so it needs no map data and has one instance, the local player.

`tools/things/first-person-view/audit.mjs` builds its lists from the running registries and the source, and prints the count of each. It covers all 16 `Motion` values declared today, every `Product`, every registered layer kind and grip family, every door-handle family, every registered inspection surface, every vehicle kind and every student body and outfit option. Each entry ends as `pass`, `fail` or `owner not installed`. The final milestone allows no failure and no unmapped action. Entries for items that are not built are a reported list.

For places, sample one enterable interior from each building class in the building classification, every layout in `walk.plan.layouts` that has a door, and one outdoor point in each 500 m square that contains a reachable path. At each, turn a full circle in 16 steps at pitches −1.0, 0 and 1.0.

## Art direction

The reference asset is the approved student in third person. Sleeves, cuffs, straps and shoes keep their materials and wear. There is no new texture, colour, outline or lens effect.

Always draw the full-detail body for the local player. The present 372-triangle hand has a median edge of 21 mm, about 58 px at the closest framed distance of 0.31 m on a 1,080 px picture at 65°, so its outline shows straight sides. That is a known limit. `human-body-generator` owns the replacement hand.

The local player still costs 22,856 triangles and one main draw, plus the existing shadow and mirror draws. This item adds 0 triangles, 0 draw calls and 0 MB of texture. The worst case is one local player, so the total equals the per-instance budget. The time budgets are chosen and nothing has been timed, so the builder must first record third person in the same view. The budgets on Ralph are 0.10 ms of processor time at the 95th percentile for composing, bob, framing and wall sweeps, and 0.4 ms of extra graphics time over third person at the same field and position.

Signs, handles, notices and shelves keep their own detail rules and must choose detail from the main lens position and field, including the lean. If one does not, the audit names it and its owner.

## Milestones

```json
[
  {"title":"Step into the student's eyes and back with V","goal":"V blends into a level, collision-safe lens over the real body and back to the saved follow view, with a whole person in mirrors, shadows and other cameras. Count GTA V footage and correct the blend time if it differs."},
  {"title":"Walk and run with a steady body and adjustable bob","goal":"The lens bobs from the real step phase, bob can be exactly zero, the torso never enters the lens, the body faces the view, and the field, bob and view choices persist."},
  {"title":"Hold items and run with arms in view","goal":"Carried items, raised fists and running arms are framed for the eyes, stay within reach, pull back from walls and fit wide and portrait pictures."},
  {"title":"Show every hand action correctly from the eyes","goal":"Every present motion, grip, door, meal, strike and throw has a registered profile and keeps the same contacts, clock and result as third person."},
  {"title":"Read notices and frame photos from the lens","goal":"The wheel leans in with matching look speed, close inspection starts at the eyes, and photo tools can read the lens and draw the whole person."},
  {"title":"Ride, drive, fall, climb and swim from the eyes","goal":"Bicycles, passengers, finished vehicle interiors, knockdowns, climbing, swimming and sitting keep a level view and return to the player's choice."},
  {"title":"Finish first person across Waterloo and Kitchener","goal":"The audit passes for all installed actions, bodies, doors and sampled places, with touch, gamepad, performance and detail checks complete across the map."}
]
```

## Acceptance checks

### Shared setup

Run on Ralph with one muted Chrome window, a fresh save, a 640 × 360 CSS px view at scale 1, seed 17, normal motion and a 60 Hz step. Run each check as a case of the existing capture harness with `when` 2026-06-21T13:24:00-04:00, `seed` 17 and Clear sky, unless stated. Those two fields set the date and random draws. The harness freezes the page clock and swallows mouse movement, so turn the view with `firstPersonQA.look` and press keys normally. `prepare` keeps residents, traffic and wind out of a 10 m circle, and `ready` covers terrain, fonts, the student body, doors and the lens. Never wait for a guessed number of frames. "Tick 6" means 6/60 s after the first input.

Nothing in `walk.firstPersonQA` exists today. A named fixture is part of the milestone of the first check that uses it.

The recording camera is separate from the player and draws mode 0. Compare positions to 0.001 m, angles to 0.0001, pixels to 1 px and event counts exactly, unless a check says otherwise. The poses were measured by the earlier specs named beside them.

* **F** is the white line in Waterloo Park, from `third-person-camera`: feet (588.2, −2.135500, 172.3), yaw 0, pitch 0.18. The wide camera is at (595.2, 3.8645, 177.3), yaw 0.778, pitch 0.456, with a 56° field.
* **L** is the arched library entrance, from `third-person-camera`: feet (−11.983033567, 6.763, 53.271872988), yaw 0.46342, pitch 0.146. The wide camera is at (−9, 10, 58), yaw 0.46342, pitch 0.41. Its door is door zero in `walk.plan.layouts` with `b.ref` LIB.
* **C** is the court used by `character-animation`: `walk.go(17.65, 66.70, 2.45, 0.38)`, ground height 5.690500. The wide camera is at (23, 10, 62) and looks at (16, 6.5, 68). The side camera is at (14.3, 7.05, 64.5) and looks at (17.43, 6.7, 66.97).

### Checks

1. **Milestone 1, player view, F.** Set first person instantly with yaw 0, pitch 0, bob 0 and a standing pose at breathing time 0. The lens must be at x = 588.2, y = −2.1355 + 1.629 = −0.5065, z = 172.3 − 0.134 = 172.166. The horizon must be level to 0.0001, the dot must be at (320, 180) px, and no pixel of the student may show. Set pitch 1.30. The chest, both straps, both legs and both shoes must show, with no head, no back-facing triangle and nothing nearer than 0.060 m.
2. **Milestone 1, press, F.** From the 4.85 m follow distance with no obstruction press V at tick 0 and release it at tick 3. Let A be the follow lens and B the first-person lens. At tick 6 the lens must be at the midpoint of A and B, because S(0.5) = 0.5, plus only the logged sideways clearance. At tick 12 it must be at B, with one `view` event. The thing under the dot at tick 0 must be within 2 px of the dot at tick 12 if it is at least 1.5 m away and the needed turn is below 0.35. Hold V for 60 ticks in a second run, which must still give one change.
3. **Milestone 1, reverse, F.** Press V at tick 0 and again at tick 6. Expect the starting pose at tick 12, no jump larger than the normal blend between any two ticks, and the follow distance of 4.85 m. If `third-person-camera` is installed, the right shoulder must return too. Repeat with Reduce motion, where each press must complete in one tick.
4. **Milestone 1, wide view, C.** From the wide camera record a full entry and exit. The student must have a head, hair, pack and feet in every frame, and must not move. The shadow must have a head in every frame. Draw the player's lens at tick 15 as well, and confirm that the head is absent only there.
5. **Milestone 1, edge case, L.** With the library door closed, hold W for 180 ticks in first person at yaw 0.46342. The door is 4.884 m away, and `third-person-camera` measured the stop at tick 150 with feet (−14.000856, 6.763, 49.233930), 0.370 m outside. Expect that stop within 0.01 m. Turn a full circle in 64 steps at pitches −1.0, 0 and 1.0. The distance from the lens to the capsule axis must be at most 0.1947 m, no picture may show the inside of the door, wall or frame, and the near plane must not cut any surface. Repeat at an 85° field and 32:9, where the limit is 0.0965 m.
6. **Milestone 1, mirror, C.** Place the `mirror` fixture, a reflector drawn through `ownView(0)`, 2.0 m in front of the lens, facing it. The reflection must show the whole head and body while the lens shows neither. Remove the first-person item with `dispose`, install it again and repeat with the same result. Force one lens value that is not finite, and expect a cut to third person, one logged error, a complete student and working movement.
7. **Milestone 1, footage.** Count at least two GTA V view changes frame by frame from footage with a known frame rate. Record the link, frame numbers, start and stop events in `tools/things/first-person-view/evidence.json`. If the measured mean differs from 0.20 s by more than 0.05 s, use the measured value here and scale the ticks in checks 2 and 3 to match. If no usable footage can be found, record the searches and keep 0.20 s labelled as chosen.
8. **Milestone 2, player view, F.** Use `pose` with bob 1 and gait 1. For walking, lens height above the feet must be 1.592 − 0.0213 = 1.5707 at phase 0.3388 and 1.592 + 0.0213 = 1.6133 at phase 1.9096. For running it must be 1.562 − 0.0446 = 1.5174 at phase 0.6738 and 1.562 + 0.0446 = 1.6066 at phase 2.2446, where 0.0446 = 0.0811 × 0.55. Evaluate each pose twice and expect the same number. Pitch, yaw and roll must not change.
9. **Milestone 2, no bob, F.** Repeat all four poses with bob 0. Heights must be exactly 1.592 twice and exactly 1.562 twice, with no sideways offset. Then walk with W for 180 ticks at bob 0 and expect no periodic lens movement above 0.0005 m relative to the feet after the gait weight reaches 1. Walk up the `steps` fixture, five steps of 0.15 m, and expect the lens to end 0.75 m higher to 0.001 m.
10. **Milestone 2, edge case, F.** Run at bob 0 and at bob 1, at fields 65° and 85°, for 24 equal phases at pitch 1.30. Count back-facing pixels of the student and record the nearest depth. Expect 0 back faces and at least 0.060 m. From the wide camera the student must match third person with zero shift.
11. **Milestone 2, facing, F.** Hold W for 60 ticks, then D for 60, then S for 60, with yaw 0. The chest must stay within 1.047 of the view after the first 24 ticks. Without `locomotion-gaits`, record planted-foot sliding from the wide camera as a reported value. With it, planted feet must obey that spec. Compare the W part with the same inputs in third person, and expect equal travel to 0.001 m where that item applies no facing cap.
12. **Milestone 2, saved choices.** Set first person, 75°, 40% bob and "Stay in first person", then reload. All four must return. Corrupt this item's local record and reload, and expect third person, 65° and "Third person" with no other setting changed. Bob belongs to its own record and must stay 40% once `control-and-comfort-options` is installed. Press V, reload, and expect third person again, because the store protects a corrupt record. Clear the record, press V, reload, and expect first person. Press V while typing in a text field and while the map is open, and expect no change of view.
13. **Milestone 3, player view, F.** Hold the coffee from the food items at pitch 0, standing, 65°. The right wrist must project to (453, 337) px within 3 px, and the cup, hand and sleeve must be visible with nothing nearer than 0.10 m. At pitch −0.35 and 0.60 the hand must keep the same screen place. At pitch 1.0 it must be in the world pose of the 0.60 limit.
14. **Milestone 3, wide view, F.** From the wide camera hold the coffee, then run for 120 ticks, stop, raise fists and drop them. The elbows must stay down and outward, the wrist must be no more than 0.577 m from the shoulder, and no wrist may move more than 0.12 m between ticks relative to the body. The cup must stay fixed to the palm to 0.005 m, which fails if framing moved the arm without the service's target.
15. **Milestone 3, edge case, L.** Hold the coffee and hold W for 180 ticks to reach the closed door, then turn 1.571 rad each way. No part of the hand or cup may pass through the surface. The arm must lower within 9 ticks of having less than 0.25 m of space, because 0.15 s × 60 = 9, and must rise after 0.30 m is clear for 6 ticks. Repeat at 390 × 844 and a 70° field, where the wrist must be no more than 0.087 m to the side and inside the picture.
16. **Milestone 4, strike, C.** The `resident` fixture pins one member of `crowd.selected`, with a numeric ID and a visible standing body, 0.7 m ahead (chosen). `resolveStrike` tests only that list, so a separate test body cannot be hit. Click at tick 0 in third person and again, from the same reset state, in first person. Both runs must give the same contact tick between 8 and 19, the same target, the same contact point to 0.005 m and the same reaction. Reset the combo between runs, because presses within 1.15 s change the punch. Then remove the resident, and expect a miss at tick 20 (0.32 × 60 = 19.2, rounded up), the end of the stroke at tick 28 (0.46 × 60 = 27.6, rounded up) and a new press accepted from tick 29 (0.48 × 60 = 28.8, rounded up). Framing weight must be 0 from tick 7 through tick 19, because contact at tick 8 tests the pose drawn at tick 7.
17. **Milestone 4, door, L.** Start with fresh door state. Hold W for ticks 0 to 138, put the dot on the handle with `look`, and press E from tick 138 to 141 in both views. The hand must reach the same handle point to 0.005 m and 0.05236 rad at the same tick, and the leaf must follow the same angle to 0.0001. In third person `third-person-camera` measured the hand fitted at 156 and a peak of only 0.16876 rad at 161, because the body blocks the leaf. Equal results are required, not a full opening. The handle, palm and sleeve must be visible in first person at contact. In a third run hold S from tick 145, and expect the arm to return with no opening.
18. **Milestone 4, drink and wide view, F.** Take one sip in first person. In the main lens the rim must reach (0, −0.11, 0.12) to 0.01 m, and nothing may come nearer than 0.060 m. From the wide camera the rim must reach the mouth socket to 0.02 m. The coffee must drop from 3 portions to 2 once, after 1.48 s. Let the fixture clear a second sip at 0.74 s, and expect 2 portions, because `src/life.ts` takes a portion only at the end.
19. **Milestone 4, action list and edge case.** Run `audit('actions')` at C. It must list 16 of 16 `Motion` values and every present layer kind, with 0 unmapped. For each, save the first-person and wide pictures at start, contact or peak, and end. Register a temporary motion with no profile, and expect one audit error while the motion still plays.
20. **Milestone 5, player view, L.** Stand the `page` fixture, with 12-point capitals, 0.35 m in front of the lens on open ground and draw at 1920 × 1080. The capitals must be 7.2 px high at 65° and 12.5 px at 40°, each within 0.5 px. Roll −160 px, which is two steps, and expect 40° after 9 ticks for each step. Passing 100 mouse units to the look function must turn the view 0.4 × 0.571 = 0.2285 at 40°. Roll +400 px and expect the base field and first person still on.
21. **Milestone 5, wide view and edge case, L.** Open close inspection on that page from first person. The blend must begin and end at the lens. Walk 0.11 m away and expect release, because 0.11 is more than 0.105. Put the `board` fixture, a solid that `viewCast` reads, in front of the page and expect the existing refusal. `CloseView` has no refusal where `viewCast` is absent. From the wide camera confirm that the student stays whole and in place.
22. **Milestone 5, photo.** Call `readLens`, then draw through `ownView(0)` from a camera 1.5 m in front of the student and facing them. The whole head must appear. The next main-lens frame must still hide it. Throw an error inside the draw function, and expect the earlier mode to be restored.
23. **Milestone 6, bicycle, F.** Mount the `bicycle` fixture, which places the existing `src/cycles.ts` bicycle here, and ride for 180 ticks with one left and one right turn. Both hands must stay on the grips to 0.005 m, the horizon must stay level to 0.0001, and bob must be 0. From the wide camera the rider must lean as before. Get off, and expect the foot view that was chosen before mounting.
24. **Milestone 6, vehicle, F.** Cycle V in a harness car with a ready interior. `driver` must follow `hood`, and both hands must be visible on the wheel at pitch 0.25. Repeat with a car that has no interior and expect V to skip `driver`. If `driving-controls-and-camera` or `vehicle-interiors` is not installed, the result is `owner not installed` and the check passes for the provider's unit test alone. Start bus duty and confirm that V still cycles its three views.
25. **Milestone 6, edge case, C.** Force one knockdown in first person with the `fall` fixture, which calls the falls service's `knockDown`. By default the view must leave within 12 ticks and return within 12 ticks of the end of recovery. With "Stay in first person", the lens must not roll, must not enter the ground, and must not move faster than 3 m/s relative to the body. Press V while down, and expect the newest choice to apply after standing. Repeat a harness mantle and swim, with a level horizon in every frame.
26. **Milestone 7, map audit and wide views.** Run the full audit from Coverage in both cities. Print the counts of places, actions, bodies, doors, surfaces and vehicles. Expect 0 failures, 0 unmapped actions and 0 pictures from inside a solid. Items that are not built appear in the reported list. Inspect one wide view from each building class with the whole student visible.
27. **Milestone 7, touch and gamepad edge case, F.** At 390 × 844 with touch emulation, the view button must be at least 44 × 44 CSS px, must not overlap another control and must change the view once per tap. A second finger on the stick must keep walking during the tap. If `gamepad-controls` is installed, start at the near distance and send four View presses. Expect middle, far, first person and near, in that order.
28. **Milestone 7, performance, L.** At 1920 × 1080 after `ready`, record 600 frames in third person and 600 in first person while walking the same path with the coffee. Run outside the harness, whose `performance.now()` is frozen. Time this item around its compose, framing and sweep calls, summing 10 calls per sample so that the clock can resolve it. The 95th percentile must be at most 0.10 ms per frame. The game has no graphics timer, so the milestone adds `EXT_disjoint_timer_query_webgl2` queries to its test page. First record third person with a test camera at the lens pose and field and the student whole. First person may add at most 0.4 ms at the median. If the extension is missing, report graphics time as not measured. Renderer draw calls and texture memory added by this item must both be 0.
29. **Milestone 7, full and reduced detail, F and L.** Draw the same frozen first-person frame at 65° and at 40° with normal detail and again with full detail forced by setting `full` on the level-of-detail service. That flag covers only assets registered there, so print the others as not forced. At least 99.9% of pixels must differ by no more than 2 of 255 in each colour channel, and no pixel by more than 8. The local student must use the full body in both. If an asset fails, name the asset and its owner. The milestone is not finished until the difference is fixed.

## Out of scope

* The follow camera, its collision, distance and shoulder belong to `third-person-camera` and `camera-collision-indoors`.
* Body shapes, separate fingers and clothes belong to `human-body-generator` and the clothing items. Action clips and contacts belong to `character-animation` and each action's owner.
* Item grips, carrying and dropping belong to `held-props-and-grips`. Aiming belongs to `aim-mode`.
* Gaits, strafing clips and turning on the spot belong to `locomotion-gaits`.
* Dashboards, seats and wheels belong to `vehicle-interiors`. Vehicle handling and the other vehicle cameras belong to `driving-controls-and-camera`.
* Phone screens, taking and storing photos, and written pages belong to `phone-in-hand`, the photo items and `writing-and-notes`.
* Camera shake belongs to `camera-feel-effects`. Water on the lens and the waterline belong to `rain-on-glass` and `waterline-camera`.
* Headset virtual reality is not included in any milestone.
