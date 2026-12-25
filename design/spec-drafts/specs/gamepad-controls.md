# Gamepad controls for every body action

## Summary

The game has no gamepad code today. This item reads one standard gamepad and lets it do everything the keyboard and mouse can do with the player's body. The left stick moves at an analog speed. The right stick turns the camera. The triggers aim and attack. The face buttons sprint, crouch, jump and interact. The pad rumbles on landings and hits. Prompts show a drawing of the right button while the pad is in use. In a fight the camera turns a little more slowly over an opponent, and nowhere else.

Every pad control sends the same command as an existing key or mouse button. The pad adds no new body action and no new rule. An action that is not built yet can attach itself to its button later without changing this item.

`gamepad-support` is a separate wishlist item. It owns stick navigation of the phone, wheels, map and settings, vehicle pedals, and the player's vibration setting. This item gives it the pad reader and the rumble player to build on.

## References

No footage was timed for this draft and no controller was used. The writing computer cannot play video or run the game. Values marked "chosen" need the feel pass described in the last check.

All pages were read on 24 December 2026.

- [W3C Gamepad, Working Draft](https://www.w3.org/TR/gamepad/). It defines the standard mapping of 17 buttons and four axes, hides a pad from the page until the player uses it, returns an empty list from an inactive document, and stops effects when the page is hidden.
- [MDN, GamepadHapticActuator.playEffect](https://developer.mozilla.org/en-US/docs/Web/API/GamepadHapticActuator/playEffect). A `dual-rumble` effect has a duration in milliseconds and strong and weak strengths from 0 to 1. A new effect replaces the old one. The promise can reject, and some widely used browsers lack the method.
- [MDN, Navigator.getGamepads](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/getGamepads). Entries can be `null`, and a permissions policy can make the call throw.
- [WebKit, features in Safari 16.4](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/). It lists `gamepad.vibrationActuator` as added. It does not say which controllers respond.
- [Microsoft, Getting started with XInput](https://learn.microsoft.com/en-us/windows/win32/xinput/getting-started-with-xinput). It gives dead zones of 7849 and 8689 out of 32767 for the left and right sticks and a trigger threshold of 30 out of 255. It recommends a circular dead zone with the remaining range rescaled. The left motor is the low-frequency one.
- [GTA-Top, GTA V controls](https://gta-top.com/en/gta-5/controls) and [GTA BOOM, GTA 5 controls](https://www.gtaboom.com/GTA_5_Controls:_PC_Keyboard,_PlayStation_and_Xbox). In Xbox names, the first gives A for sprint, X for jump and climb, Y for vehicles, LT for aim, RT for attack, LB for the weapon wheel, a left stick press for stealth and a right stick press for looking behind. The second adds B for a light melee attack, X for a melee dodge and D-pad up for the phone.
- [Halopedia, Aim assist](https://www.halopedia.org/Aim_assist). It describes a lower turning speed while an enemy is near the reticle, and a slight follow of a moving enemy. It gives no numbers.
- [Xbox Accessibility Guideline 110](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/110). Players must be able to turn vibration off and adjust its strength, and vibration must never be the only signal.
- [Third-person camera](third-person-camera.md), [Interaction arbitration](interaction-arbitration.md), [Locomotion gaits](locomotion-gaits.md), [Melee punching](melee-punching.md) and [Held item use](held-item-use.md) define the commands used here.
- The code read was [input.ts](../../src/input.ts), [main.ts](../../src/main.ts), [camera.ts](../../src/camera.ts), [drive.ts](../../src/things/player-controller/drive.ts), [flight.ts](../../src/things/jump-and-landing/flight.ts), [the arbitration binding](../../src/things/interaction-arbitration/thing.ts) and [the UI framework](../../src/things/ui-framework/thing.ts).

## Player experience

I pick up the pad and push the left stick. The "E" in the prompt becomes a small diamond of four dots with the top dot lit. A light push strolls and a full push runs. Holding the bottom face button sprints. The right stick moves the view gently when I lean on it and swings round quickly when I hold it at the edge.

I press the left face button to jump and feel a light tap as my shoes land. A long drop gives a heavy thud. I press the top button by a bench and sit down.

A man squares up to me. When he is near the middle of the screen the camera turns a little more slowly, so I can keep him there. I still have to face him myself. My punch lands and the pad kicks. His punch lands and it kicks harder. When the fight ends, the camera turns as it did before.

I put the pad down and move the mouse. The "E" comes back. Nothing I was holding on the pad stays pressed.

These things would make it feel wrong: a view that creeps while my thumbs are off the sticks, a punch that bends toward somebody I was not facing, a button held through a menu that fires when the menu closes, a prompt that flickers between two devices, or a pad that keeps buzzing in the pause menu.

## Behaviour and numbers

### Reading the pad

Read `navigator.getGamepads()` once at the start of every animation frame, before the pause test in `frame` in `main.ts`. The world update does not run while the map or lift picker is open, so a reader inside the update, or in a feature's own `update`, could never close them. `Controls.tick` then uses the latest reading. While the picker or map is open the reader also stops rumble and handles disconnection.

Put the reading in one function, `readPads(now)`, that both `frame` and the test pad call. `frame` skips it while `freeze` is on or the test pad is driving, so a reading is never taken twice. The capture harness never starts `frame`. It steps the game through `walk.advance`, so its page has no pad reading unless the test pad supplies one.

`frame` asks for the next frame on its last line and has no error handling of its own. An error thrown by the reader would stop the game loop for good, so `readPads` catches every error itself.

Accept only a connected pad whose `mapping` is `standard`, with at least 16 buttons and four axes. When several qualify, use the one that last gave deliberate input. At the start, that is the lowest index with deliberate input. Treat a value that is not finite as 0 and clamp axes to [−1, 1] and buttons to [0, 1].

Deliberate input is any of the following:

- a digital button going down
- a trigger going down
- a stick at least 0.10 beyond its dead zone in two readings in a row

The 0.10 margin and the second reading are chosen so a worn stick does not take over from the mouse.

A digital button is down when `pressed` is true or its value is above 0.5. A trigger goes down at 0.30 and up at 0.20. These are chosen. XInput's 30/255 = 0.118 would let a resting finger throw a punch, and the 0.10 gap stops one slow pull from counting twice. At 0.29 a released trigger stays up. At 0.30 it goes down. At 0.21 it is still down and at 0.20 it goes up.

### Layout

Button numbers are the W3C standard indices. The Xbox names are only for this document.

| Index | Xbox name | On foot | Same command as | Works in the present game |
| --- | --- | --- | --- | --- |
| 0 | A | Hold to sprint | Shift | Yes, as a run |
| 1 | B | Toggle crouch. In a fight, kick, once `kicks` exists | C, kick modifier | No, both planned |
| 2 | X | Jump. Hold near a ledge to grab | Space | Yes |
| 3 | Y | Interact with the winning prompt | E | Yes |
| 4 | LB | Tap for the next item, hold for the item wheel | Q | No, planned |
| 5 | RB | Throw the held item or put a carried person down | T | Yes |
| 6 | LT | Hold to aim or guard, tap to dodge | Right mouse | No, planned |
| 7 | RT | Punch or use the held item, hold to charge | Left mouse | Yes, except the charge |
| 8 | View | Step the camera distance | Wheel | Yes |
| 9 | Menu | Open or close the map and pause page | Escape | Yes |
| 10 | Left stick press | Toggle crouch, ignored while A is held | C | No, planned |
| 11 | Right stick press | Swap shoulder | X | No, planned |
| 12 | D-pad up | Phone | P | Yes |
| 13 | D-pad down | Emotes, once they exist | Emote key | No, planned |
| 14, 15 | D-pad left, right | Previous or next item | Q and wheel | No, planned |

No code reads C, Q, X, an emote key or the right mouse button today. The planned rows name the keys that the other specs give to those actions. Until an owner binds one, its button does nothing.

Index 16 is the system button. Never read it. Extra buttons and axes are ignored.

Two choices differ from GTA V. B crouches because the wishlist asks for crouch on a face button, and the left stick press keeps GTA's place for it. It is ignored during a sprint because a tense thumb often clicks the stick. The right stick press swaps the shoulder because the keyboard has no look-behind on foot, and this item adds no new body action.

`cam.zoom(d)` adds 0.004 d to the follow distance and limits it to 2.7–7.2 m. The default is 4.85 m. View uses three stops: near 2.7, middle 4.85 and far 7.2. It goes from middle to far, far to near and near to middle. From a distance between stops, left by the wheel, it goes to the next larger stop. Send `cam.zoom((stop − distance) / 0.004)`. `first-person-view` can add itself between far and near.

Swimming, diving, mantling and climbing use the same stick, A, X and Y through their existing owners. Diving underwater uses whichever command its owner assigns to crouch or jump.

### Moving

Let d be the length of the left stick vector, limited to 1. Keep its angle and rescale its length:

m = clamp((d − 0.24) / 0.71, 0, 1)

The dead zone is XInput's 7849/32767 = 0.2395, rounded to 0.24. Full output at d = 0.95 is chosen because many sticks do not reach 1 on the diagonals. Then a = 0.91 m goes to `Input.analog`, which [Locomotion gaits](locomotion-gaits.md) defines. Its curve gives the target speed w:

- 0 at a ≤ 0.075
- from 0 to 1.4 m/s up to a = 0.45
- from 1.4 to 3.0 m/s up to a = 0.70
- from 3.0 to 5.8 m/s up to a = 0.91

Each part is linear. The factor of 0.91 is chosen so that a full stick runs at 5.8 m/s and only A reaches the 7.0 m/s sprint, as in GTA V where sprint has its own button.

| Stick d | m | a | w, m/s |
| --- | --- | --- | --- |
| 0.24 | 0 | 0 | 0 |
| 0.42 | 0.2535 | 0.2307 | 0.581 |
| 0.595 | 0.5000 | 0.4550 | 1.432 |
| 0.75 | 0.7183 | 0.6537 | 2.703 |
| 0.85 | 0.8592 | 0.7818 | 4.091 |
| 0.95 to 1 | 1 | 0.9100 | 5.800 |

A is read by `sprintSource`. It sprints at any deflection above that spec's 0.075 threshold. A with a centred stick does nothing. Releasing A returns to the stick's own speed.

Until locomotion gaits is built, `drive.ts` knows only a walk of 1.93 m/s and a run of 5.8 m/s, each multiplied by the input length. Get the same speeds by choosing the pair:

- If w ≤ 1.93, send `run` false and length w / 1.93.
- If w > 1.93, send `run` true and length w / 5.8.
- If A is held and m > 0, send `run` true and length 1. The sprint is then 5.8 m/s, the fastest pace the game has.
- If `permits('run')` is false, always send `run` false and length min(1, w / 1.93). Choose the pair after asking. `Controls.tick` clears a refused `run` on its last lines without changing the length, so a pair chosen earlier would turn a push for 1.94 m/s into 0.334 × 1.93 = 0.65 m/s.

At d = 0.595 the length is 1.432 / 1.93 = 0.742. At d = 0.75 it is 2.703 / 5.8 = 0.466 with `run` true. The controller ignores lengths up to 0.075, so movement starts at 0.145 m/s, near d = 0.33. The existing 0.30 s start and 0.20 s stop still apply.

Use that pair only when the player is walking on foot. The same `Input` vector also steers swimming, mantling, bicycles, cars, pets, leaving a cabin and moving along a seat, and each has its own thresholds. For all of those send the vector m with the old touch rule, which sets `run` above 0.91. Driving then works as it does with the touch stick until `gamepad-support` supplies pedals.

`Controls.tick` is not called at all during the bus-driving duty, and `toggle` refuses then. The left stick, A, X and Menu do nothing on that duty until `takeVehicle` has an owner.

Add the pad vector to the keyboard and touch vectors and limit the sum to length 1. Opposite inputs cancel, as W and S do now. The pad's pair is scaled to a speed, so do not mix it with another device's scale. While a movement key or the touch stick is also in use, send the pad's m instead of its pair, and set `run` if Shift, the touch rule, A or m > 0.91 asks for it. Shift with the pad stick alone counts as A.

### Looking

Let r be the length of the right stick vector, t = clamp((r − 0.27) / 0.68, 0, 1) and k = 0.30 t + 0.70 t³. The dead zone is XInput's 8689/32767 = 0.2652, rounded up. The cubic is chosen for fine control near the centre, and the linear part keeps small pushes from feeling stuck. The angle of the stick is kept.

- Yaw turns at 2.6 k rad/s times the horizontal share. Right turns the view right, which lowers `yaw`.
- Pitch turns at 1.6 k rad/s times the vertical share. Pulling down looks down, which raises `pitch`, the same direction as the mouse.
- When r ≥ 0.95 and the horizontal share is at least 0.9, wait 0.15 s and then raise the yaw limit from 2.6 to 3.9 rad/s over 0.25 s. Falling below either limit removes the boost at once.

| Stick r | t | k | Yaw, rad/s | Pitch, rad/s |
| --- | --- | --- | --- | --- |
| 0.27 | 0 | 0 | 0 | 0 |
| 0.44 | 0.25 | 0.0859 | 0.223 | 0.137 |
| 0.61 | 0.50 | 0.2375 | 0.618 | 0.380 |
| 0.78 | 0.75 | 0.5203 | 1.353 | 0.833 |
| 0.95 to 1 | 1 | 1 | 2.600 | 1.600 |

The rates are chosen. The arrow keys turn at 2.16 rad/s, and a stick needs a higher limit because it also has slow settings. A half turn takes 0.90 s. The wait covers 0.15 × 2.6 = 0.390 rad, the ramp 0.25 × 3.25 = 0.813 rad, and the remaining 1.939 rad takes 0.497 s at 3.9 rad/s. The whole pitch range of 1.60 rad takes 1.00 s.

Multiply by the active update time once and send the angles through `inputLook` with device `gamepad`. That function applies the camera's limits, smoothing and sensitivity. The stick multiplier in [Control and comfort options](control-and-comfort-options.md) is applied once, before `inputLook`, and nowhere else. Until `inputLook` exists, call `cam.rotate(−Δyaw / 0.004, Δpitch / 0.0036)` and then clamp `cam.pitch` to [−0.38, 1.22], as the arrow keys do. `rotate` alone allows 1.23. Turn the view only when `permits('look')` is true and nothing blocks the controls. Do not send pad movement through `Controls.relative`, which ignores input whenever the mouse is free. A pad needs no pointer lock.

### One press from start to finish

| Moment | What happens |
| --- | --- |
| Press | The next reading creates one down edge. RT and Y call `arbitration.edge(slot, true, 'Pad7' or 'Pad3', 'gamepad')`. X sets `input.jump` if `permits('jump')` is true, and the flag stays set until the game uses it, as for Space |
| Hold | The control stays down with no repeats. X keeps `jumpHeld` true. RT feeds the charge once `melee-punching` is built. Today a held RT swings once |
| Release | One up edge goes to the same owner, even if the prompt has changed |
| Tap shorter than one frame | A pad is only read once a frame, so the browser may never show it. If it shows both states, both edges are sent |
| Buffer | None is added here. The stroke, jump and dodge owners keep their own buffers |
| Cancel | Pause, focus loss, a page opening, travel and disconnection release everything without an up action |
| Contact and miss | Decided by the action's owner. The pad only hears about contact so it can rumble |
| Recovery | The owner's. A press during recovery follows the owner's rule |

`edge` does nothing unless the arbitration binding is ready and the page is focused and visible. Y has one more step. When the UI framework has an active prompt, `lift.override()` is true and E runs that prompt and not the arbitration winner. So Y first calls `ui.dispatch(ui.read().page, 'down', 'gamepad')`, and sends the arbitration edge only if the answer is `'unhandled'`. Call `ui.read()` only at such a press. It measures every open part of the page and is too heavy for each frame.

After any cancel, every button that was down is **stale**. It does nothing until it has been seen up. The sticks are not stale, so a player who holds the left stick through the map walks on when it closes, as with a held stick in GTA V. A menu closed with B therefore never makes the player crouch.

If two devices press the same slot, the first keeps it until it lets go. This is the present arbitration rule.

### Which device is in use

The device is `keyboard`, `mouse`, `touch`, `pen` or `gamepad`. Deliberate pad input selects `gamepad`. A key press, mouse button, wheel or touch selects its own device at once. Mouse movement selects `mouse` after 8 CSS px within 0.25 s, but not within 0.50 s of the last deliberate pad input. These three values are chosen so a knocked desk does not change the prompts. Both kinds of input always work. Only the prompts, the reticle, rumble and aim assist depend on the device.

While `gamepad` is selected, `body` has `data-input="gamepad"`. The mouse cursor is hidden over the scene, and the reticle shows even though the pointer is free. All other reasons to hide the reticle still apply.

### Aim assist in fights

The assist runs only when all of these are true:

- the device is `gamepad` and the player is standing on foot
- a resident in `encounters.active` has mode `fight`, is within 5.0 m on the ground plane and less than 0.72 m away in height, and `life.visible` finds a clear line
- no menu, exclusive camera view or held aim is active

The 0.72 m matches the height limit that `inReach` in `encounters.ts` uses for a punch. The 5.0 m is chosen to cover one lunge and a step. When several residents qualify, use the one with the smallest angle e from the view, then the smaller ID. People who flee, are down or are walking by never count.

The camera already reacts to fights, and this item leaves that alone. `chase.encounter` rises to 1 while an active encounter is within 3.6 m outdoors, and moves the camera sideways by up to 1.84 m. It does not turn the view. Because the camera is off to one side, measure bearings from the player's position and not from the camera. The angle e is the difference between `chase.yaw` and the bearing from the player to the opponent, taken before that update moves anybody.

Let D be the ground distance to the opponent and W = atan(0.45 / D), limited to between 5° and 20°. The 0.45 m half-width is chosen as a body with its arms. At 2 m, W is 12.68°. At 5 m it is 5.14°. At 1 m the formula gives 24.2°, so W is 20°. S(u) = u²(3 − 2u), with u limited to [0, 1].

- **Slowdown.** Multiply the yaw rate by 1 − 0.45 (1 − S(|e| / 2W)). This is 0.55 at the centre, 0.775 at W and 1 at 2W and beyond.
- **Follow.** While either stick is outside its dead zone, add 0.5 × the target's bearing rate × (1 − S(|e| / W)), limited to 0.6 rad/s. This turns half as fast as the target moves.
- **Escape.** Multiply both effects by 1 − clamp((r − 0.85) / 0.10, 0, 1). A stick at the edge feels no assist, so a flick always leaves the target.

The strengths are chosen to be felt as steadiness and not as a pull. Pitch is not assisted. With both sticks centred the assist does nothing. It never turns toward a target that stands still, never changes the direction of a punch and never makes contact. When the target changes, set the follow rate to 0 for one update so the change in bearing is not read as movement.

`melee-targeting` will own the soft lock and target switching. When it calls `takeAssist`, the rules above stop and its own framing runs.

### Rumble

Use `vibrationActuator.playEffect('dual-rumble', …)`. All strengths and times are chosen for a clear difference between light and heavy events, and need the feel pass.

| Event | Strong | Weak | Time, ms |
| --- | --- | --- | --- |
| Landing `soft` | 0 | 0.15 | 60 |
| Landing `crouch` | 0.25 | 0.20 | 110 |
| Landing `roll` | 0.45 | 0.30 | 220 |
| Landing `hard` | 0.70 | 0.40 | 260 |
| Landing `injury` or `down` | 1.00 | 0.60 | 400 |
| Own quick punch lands | 0.35 | 0.50 | 90 |
| Own heavy or lunge lands | 0.70 | 0.50 | 160 |
| Own punch meets a wall or object | 0.50 | 0.70 | 110 |
| Player is hit, health loss L | min(1, 0.35 + 0.65 L / 30) | 0.6 × strong | min(360, 120 + 8 L) |

Losses of 5, 20 and 30 points give strong values of 0.458, 0.783 and 1.0 and times of 160, 280 and 360 ms. A blow with a dose of 30 or more puts a standing person down in the damage model, so 30 gets the strongest effect. Falls and impacts have their own rules there. A resident's punch, counter or bite takes 20 today. The heavy and lunge row waits for `melee-punching`, because the present game has only the quick punch.

A loss of 0, slow injuries, poison, smoke, fire and healing do not rumble. A fall's loss does not use the "player is hit" row, because its landing row already covers it. A punch that misses does not rumble. Walking, running and stepping off a kerb do not rumble. `landingResolved` is sent only for a jump or a drop of more than 0.20 m.

A wall or object can answer a punch today only if it is a surface registered with the damage model. A punch at any other wall gives no contact and no rumble.

Playing a new effect stops the old one, so choose carefully:

1. Collect every event in one update and keep the one with the largest strong value, then the largest weak value. A fall that hurts gives one effect and not two.
2. If an effect is running, replace it only if the new peak is at least as large or 40 ms or less remain. The peak is the larger of the two strengths.
3. Multiply both strengths by the gain, which is 1 until `gamepad-support` sets it from 0 to 1. At 0 make no call.

Rumble needs the pad to be the device in use and the world to be running. Each event already has a visible movement and a sound, so a player without rumble misses nothing.

### Prompts

There are two paths today. The framework calls its `glyph` provider with a binding, but only for menu items, and it joins the answer to the label as plain text. The world prompt does not use it. `LiftPanel.sync` writes its `binding` argument, normally `E`, into the `kbd` of `#act`. Three places call it: `controls.display` in `main.ts`, the arbitration QA's `show`, and the framework's own prompt. No feature supplies `glyph` or `input` yet, and each kind allows one provider.

So draw inside `LiftPanel.sync`, which all three callers share. While `gamepad` is in use it replaces the key with the drawing for the matching pad button. Otherwise it shows the present key text. `sync` skips repainting when its `identity` is unchanged, so add the device to `identity`. Keep the label as the second child of `#act` and keep `.changeSeat`, because `paintPrompt` in the framework relies on both. The `glyph` provider returns a short position name as text, such as "top button", because a menu item cannot hold a drawing. The label does not change. The prompt keeps its place, size and progress when the device changes, and the drawing appears on the next frame.

An action whose button has no owner shows no pad drawing, because pressing it would do nothing. Keyboard-only hints with no pad button keep their key.

## States and edge cases

- **Pad present before the page opens.** Browsers hide it until it is used. The first press makes it visible and may also be the first action. Do not show a message asking for a press.
- **Sound.** A pad press may not count as permission to start audio. Do not claim that it does. Sound starts on the next key, click or touch, as today.
- **Disconnection.** Release every pad control, stop the assist and cancel the rumble. If the pad was the device in use, the world was running and no phone, panel or lift was open, open the map through its normal `toggle`, which may refuse. Never call it while the map is open, because it would close it. Show "Controller disconnected" once. Keyboard and mouse work immediately. A pad that returns needs a fresh press.
- **Unknown pad.** If `mapping` is not `standard`, ignore the pad and show "This controller is not supported" once per session.
- **Blocked or missing API.** Catch the error, stop reading for the session and leave the other devices alone. Do not call the browser's pad API in `setup`. The feature host has no partial start: an error in one feature's setup stops every feature and the map. An error in a feature's `update` stops that feature and those that need it.
- **Hidden or unfocused page.** `Controls.clear` runs, all buttons become stale and rumble stops. The first reading after return only learns which buttons are down.
- **Long frame.** The update time is already limited to 0.084 s, so one frame can turn the view at most 0.084 × 3.9 = 0.328 rad.
- **Menus.** While `controls.blocked` is true, or the lift picker, phone or map is open, no body action runs. Until `gamepad-support` takes over, a D-pad press sends one `up`, `down`, `left` or `right`, A sends `accept` and B sends `back` through `ui.dispatch(command, 'down', 'gamepad')`. These work in the lift picker and in framework panels, so a player who opens a lift with Y is not stuck. On the plain map page only `back` works today, and the D-pad and A act there only inside an open settings section. Menu sends `back` when a phone, panel or lift is open and otherwise calls `toggle`. Calling `toggle` with the phone open would close the phone and open the map in one press.
- **Text fields.** A focused field gets no pad text. B leaves its page.
- **Falling, down, swimming, seated, in custody or riding.** `Controls.permits` and each owner's rules decide, exactly as for keys. A refused jump is not stored.
- **Walls, glass, doors and floors.** Movement, contact and camera collision belong to their owners. The assist needs a clear line, so an opponent behind a wall or closed door has none. For a punch, both bodies react as the melee and damage specs say. Rumble reports the result and applies no force.
- **Ledge grab.** X held with the stick pushed toward a ledge uses the present `jumpHeld` rule. Disconnection or pause clears `jumpHeld`, so a player in the air falls normally.
- **Rejected rumble.** Ignore an `InvalidStateError`. After a `NotSupportedError`, make no more calls to that pad. A late promise result from an old effect changes nothing.
- **Module stop.** Remove listeners, handlers, the glyph provider and the body attribute, cancel rumble and clear the pad fields. Stopping twice is safe. A restart begins with every held button stale.
- **Fast travel and spectating.** The travel owner blocks input. Buttons held through it are stale at the destination.
- **Saving.** Nothing is saved. After a reload the device is `keyboard` until something is used. `control-and-comfort-options` will save its own choices.
- **Time, light, weather and season** change nothing here.

## Interfaces

Put code in `src/things/gamepad-controls/`, checks in `tools/things/gamepad-controls/`. No asset folder is needed. `index.ts` exports a Thing that requires `player-controller`, `ui-framework`, `interaction-arbitration`, `player-activity-state`, `jump-and-landing` and `damage-model`. Keep the curves, edges, assist and rumble choice in pure functions with no browser calls.

### Offered

```ts
type PadAction = 'sprint'|'crouch'|'kick'|'jump'|'interact'|'item'|'throw'|'aim'|'primary'
  |'distance'|'menu'|'shoulder'|'phone'|'emote'|'previousItem'|'nextItem'
type PadEdge = Readonly<{action: PadAction, down: boolean, time: number, held: number, value: number, cancelled: boolean}>
type PadFrame = Readonly<{serial: number, time: number, index: number, left: [number, number],
  right: [number, number], buttons: readonly number[], active: boolean}>

pads.read(): PadFrame | undefined
pads.device(): 'keyboard'|'mouse'|'touch'|'pen'|'gamepad'
pads.subscribe(fn: (e: {type: 'device'|'connected'|'disconnected'}) => void): () => void
pads.bindAction(action: PadAction, owner: string, fn: (e: PadEdge) => boolean): () => void
pads.takeMenus(owner: string, fn: (f: PadFrame) => void): () => void
pads.takeVehicle(owner: string, fn: (f: PadFrame) => void): () => void
pads.takeAssist(owner: string, fn: (dt: number) => number): () => void   // extra yaw in radians
pads.rumble(owner: string, e: {strong: number, weak: number, ms: number}): boolean
pads.setRumbleGain(owner: string, gain: number): () => void
pads.glyph(binding: string): string | undefined
```

Each action and each `take` has one owner. A second owner throws. A remover is safe to call twice and gives the default back. When `kicks` binds `kick`, B sends `kick` during a fight and `crouch` otherwise, and the choice is fixed at the press.

### Who uses it

| Item | Use |
| --- | --- |
| `gamepad-support` | `takeMenus`, `takeVehicle` with the driving `source(id)`, `setRumbleGain`, `read` |
| `crouch-and-sneak`, `kicks`, `emotes-and-gestures`, `held-item-wheel` | `bindAction` |
| `aim-mode`, `block-and-dodge` | `bindAction('aim')`, through one shared right-mouse owner |
| `melee-targeting` | `takeAssist` and the right stick from `read` |
| `player-hit-reactions`, `camera-feel-effects`, `shooting-and-gunplay` | `rumble` |
| `control-and-comfort-options` | Remapping, hold or toggle, stick sensitivity, inversion and dead zones, as a layer over the default table |
| `crosshair-and-target-feedback`, `hint-and-tip-system`, `action-progress-indicators` | `device` and `glyph` |

### What must change

- **`src/input.ts`.** Add `padX`, `padY`, `padRun`, `padJump` and `padAnalog`. `tick` adds the pad vector, joins `padJump` to `jumpHeld`, and keeps the permission lines last. `clear` zeroes these fields and calls a new `onPadClear` hook, which marks buttons stale. Do not use the existing `onClear`. It holds one function, `player-activity-state` owns it, and a cancelled touch jump also calls it. Do not reuse `stickX` and `stickY`, because the touch stick zeroes them on release. Leave `lastInput` alone, because no code reads it.
- **`src/main.ts`.** Call `readPads` first in `frame`, outside the pause test, unless `freeze` is on. The module reaches the map through `ctx.city.map(false)`, which already calls `toggle`. Add a getter to the `walk` object for `gamepadQA`.
- **`src/lift.ts`.** `sync` writes a text `kbd`. Give it one trusted drawing function from this module, add the device to `identity`, and keep the spoken label separate. The adjacent seat hint "A D" becomes a left-right stick drawing.
- **`src/connections.ts`.** Move the KeyT branch into one method that both the key and `throw` call, with the same custody and enabled tests. `phone` calls the same open or close choice as KeyP. Do not dispatch false keyboard events, which would set the device back to `keyboard`.
- **`src/things/ui-framework`.** Add `setDevice(name)`, which emits the existing `device` notice without running a command. The framework now learns of a device only from keys, pointers and `dispatch`.
- **`src/things/interaction-arbitration/thing.ts`.** `edge` already takes a device. The view's device is fixed to `keyboard`, so fill it from `pads.device()`. Slots, choice and timing stay as they are.
- **`src/main.css`.** Line 130 hides `#act kbd` and `#act .changeSeat` on coarse pointers. Show both when `data-input` is `gamepad`. Line 15 hides the reticle with `.free-cursor`, and line 16 hides the cursor only without that class. Reverse both for the same value, and keep the other hiding classes.

Rumble has these sources:

- **Landings:** `flight.onFlight` with kind `landingResolved` and its `outcome`.
- **Player hit:** `damage.subscribe` with kind `resolved`, target `player` and `loss` above 0. Skip cause `landing` and any event whose contact has producer `exposure`, which covers fire and breath.
- **Own hits:** the same `resolved` event with actor `player`, cause `fist` and any other target. It is a person when `damage.hasBody(target)` is true and otherwise a wall or object. A thrown item has cause `impact` and gives no punch rumble. Do not use the arbitration `contact` notice. It has no slot field and cannot tell a person from a wall.
- **Heavy and lunge hits:** `punching.onStroke`, once that exists. Stop using the `fist` events when it binds, so one hit never counts twice.

Damage listeners run inside the damage commit, so a slow one delays every hit. Listeners only copy the event. The call to the pad happens after the update.

### Existing callers

The new `Controls` fields default to 0 and false, so a page with no pad behaves as before. These existing checks touch `Controls`, the device notice or the prompt and must still pass: `tests/play.mjs`, `tools/things/interaction-arbitration/check.mjs`, `tools/things/ui-framework/check.mjs`, `map-check.mjs` and `panel-check.mjs` beside it, `tools/things/map-icon-set/phone-check.mjs`, `tests/contact.mjs`, `tools/things/physics-and-ragdoll/throws.mjs`, `qa.ts` of player-controller, jump-and-landing, exterior-door-family and interaction-arbitration, and `fixtures.ts` of player-activity-state. No file is deleted and no save key changes.

### Test pad

On a localhost `?qa` page offer `walk.gamepadQA`. Nothing like it exists today. Milestone 1 delivers it, except `hit` and `land` (milestone 4) and `opponent` (milestone 5). It replaces only the source of pads, the clock used for pad and mouse timing, and the actuator. Everything after `getGamepads` is the real path.

- `connect(options)` and `disconnect()` add or remove a standard pad.
- `set({left, right, buttons})` sets raw values. Up on a stick is −1, as in the W3C mapping.
- `advance(seconds)` repeats one `readPads` and one world update of 1/60 s. It makes the update only if the map, travel and lift picker are closed, the same test as `frame`. A bare `walk.update` would run the world behind an open map. `frames(n)` makes readings without world updates.
- `mouse(dx, dy)` sends one mouse movement at the simulated time to the device chooser.
- `opponent({id, x, z, vx, vz, mode, rise, blocked})`, with `rise` its height above the player, puts a test fighter in the list that the assist reads. `blocked` makes its line of sight fail. It changes no health, is not in `encounters.active` and draws nothing.
- `hit(loss)` and `land(outcome)` send a test event to the rumble chooser.
- `trace()` returns edges, chosen device, look angles, assist values and every `playEffect` call.
- `reset({device})` stands the player at F, clears inputs, opponents and effects, connects a pad with nothing pressed and freezes the frame loop. The device in use is `gamepad` unless the option names another. Without this, the assist and rumble checks would run with `keyboard` selected and do nothing.

F is the camera spec's open spot in Waterloo Park, feet at (588.2, −2.1355, 172.3), yaw 0 facing north, pitch 0.18, with 25 m clear to the north. The build's checks must use this pad. The build computer has no controller.

## Coverage

The controls cover the one local player everywhere in Waterloo and Kitchener, indoors and out, on foot, swimming, climbing, seated and fighting. There is no list of places and no random choice. The table under Layout covers all 16 buttons that are read, and both sticks. Actions with an owner in the present game are sprint, jump, interact, throw, primary, distance, menu and phone. The others are wired and silent until their items bind them.

Every part of the wish is covered as follows:

| Wish | Where |
| --- | --- |
| Left stick with analog speed | Moving, milestone 1 |
| Right stick camera | Looking, milestone 1 |
| Triggers for attack and aim | Layout, milestone 2. The aim pose belongs to `aim-mode` and the guard to `block-and-dodge` |
| Jump, interact, crouch and sprint on face buttons | Layout, milestones 1 and 2. The crouched body belongs to `crouch-and-sneak` |
| Gamepad glyphs | Prompts, milestone 3 |
| Rumble on hits and landings | Rumble, milestone 4 |
| Aim assist only for fights | Aim assist, milestone 5 |

## Art direction

Draw the glyphs as original line art that suits any brand. Use no Xbox, PlayStation or Nintendo letters, shapes, colours or logos, because the page cannot reliably know which pad is held.

- **Face buttons.** Four circles in a diamond, each 6 px across with centres 7 px from the middle. The button to press is filled gold `#ffcf36`. The others are outlines in white at 55% opacity.
- **Triggers and bumpers.** A trigger is a tall rounded tab and a bumper is a flat rounded bar. Each carries a plain "L" or "R" in the existing Inter bold.
- **Sticks.** A 16 px ring with a 7 px dot. A press adds a short downward arrow. A direction moves the dot 4 px.
- **D-pad.** A 16 px plus sign with one arm filled gold.
- **View and Menu.** Two overlapping outlines, and three short lines.

Each drawing is inline SVG in a 22 × 22 CSS px box with 1.5 px strokes, set in the present `#act` pill with no key border. The widest prompt grows by at most 6 px. The lit button differs by fill as well as colour, so it reads without colour. The spoken name is a position, such as "top face button", through `localized-text-system`. Check the drawings at 100% and 200% browser zoom and over snow, night and grass. The pill's dark background gives the contrast.

There are 17 symbols: four face buttons, two bumpers, two triggers, two stick presses, one left-right stick push, four D-pad arms, View and Menu. At most three are on screen. They add no triangles, draw calls or textures. Nothing is drawn at reduced detail. The item adds no sound.

## Milestones

```json
[
  {"title": "Move, sprint, jump and look with a standard pad", "goal": "Add the pad reader outside the pause test, dead zones, analog speed, sprint, jump, the look curve, the device choice and the synthetic test pad."},
  {"title": "Put every body action on its button", "goal": "Send interact, primary, throw, phone, distance, menu and basic menu steps to their owners, and add stale buttons, disconnection and action binding for later items."},
  {"title": "Switch prompts to gamepad drawings", "goal": "Draw the original button symbols, switch every prompt with the device in use, and show the reticle for a pad."},
  {"title": "Rumble on landings and hits", "goal": "Play one chosen effect for each landing, hit given and hit taken, with a gain, safe refusal and a stop on pause."},
  {"title": "Steady the camera in fights", "goal": "Slow the view near an opponent and follow part of their movement during a fight only, with a hand-over to melee targeting."}
]
```

## Acceptance checks

Run `node tools/things/gamepad-controls/check.mjs N OUT` for milestone N. It uses the test pad on the `?qa` page. Unless a check says otherwise, call `gamepadQA.reset()` first, use a 1440 × 900 view and take the player view from the normal follow camera at F. The wide view stands at (595.2, 3.8645, 177.3) and looks at (588.2, −1.1355, 170.3). None of these checks has been run, and `check.mjs` and `gamepadQA` do not exist until milestone 1 delivers them. The expected numbers come from the formulas above.

1. **Milestone 1, curves.** Test the pure functions in Node at every row of the two stick tables. Require m, a, t and k within 0.0002 and speeds within 0.002. Repeat at eight stick angles and require the angle to stay within 0.0001 rad. Send NaN, 2 and −2 and require finite output within limits.
2. **Milestone 1, walking pace in the player view.** Hold the left stick at (0, −0.595) for 2 s. Require a northward speed of 1.43 ± 0.03 m/s over the last second. Repeat at −0.42, −0.75, −0.85 and −1 and require 0.58, 2.70, 4.09 and 5.80 m/s, each ± 2%. Require sideways drift below 0.02 m. Hold A at −0.595 and require 5.8 m/s, or 7.0 m/s if locomotion gaits is built. Save the view at 1.5 s of each run. The body faces north and the reticle stays centred.
3. **Milestone 1, looking.** Hold the right stick at (0.61, 0) for 1 s and then centre it for 0.2 s. Require a yaw change of −0.618 ± 0.012 rad. Hold (1, 0) for 1 s. Require −(0.390 + 0.813 + 0.6 × 3.9) = −3.543 ± 0.07 rad. Return to F and hold (0, 1) for 0.5 s. Require pitch to rise by 0.80 ± 0.03, from 0.18 to 0.98. Hold it for 1 s more and require exactly 1.22.
4. **Milestone 1, jump in the wide view.** From the wide view, run at full stick for 1 s, press X for 0.1 s and advance 1 s. Require one jump, one landing and the same highest point within 0.01 m as a second run from the same start with W and Shift held and Space pressed at the same step. The three saved frames show the run, the flight and the landing.
5. **Milestone 1, edge case of a worn stick.** Start with `reset({device: 'keyboard'})` and use `mouse` for the movements. Set the left stick to 0.23 and the right to 0.26 for 10 s. Require no movement, no turn and device `keyboard`. Set the left stick to 0.33 and require the device to stay `keyboard`. Set it to 0.35 for two readings and require `gamepad`. Move the mouse 7 px within 0.25 s, one second later, and require no change. Move it 9 px and require `mouse`.
6. **Milestone 2, sit with Y in the player view.** After `gamepadQA.reset()`, call `walk.arbitrationQA.reset({live: true})`, which exists today. It stands the player at the arbitration spec's Tatham bench pose A at (37.20973, 42.02292), yaw 0.88497, pitch 0.78. Its clock moves only through its own `advanceTo`, which takes whole milliseconds, so for each step make one pad reading with `frames(1)` and then move that clock on by 10 ms. Press Y for 0.1 s. Require one down edge, one up edge and one commit of "Sit down", with the player seated afterwards. Reset both again, repeat with E and require the same action, target and commit count.
7. **Milestone 2, attack and throw in the wide view.** At F with free hands, move RT through 0.29, 0.30, 0.25, 0.20 and 0.30, holding each for 0.6 s. Require exactly two swings, starting at the two 0.30 readings. Give the player a coffee with `equipProduct` from `tools/things/physics-and-ragdoll/throws.mjs`, which waits until the cup is visible in the hand, and press RB. Require one throw at 9 m/s forward. Equip another and require the same start velocity from T. The wide frames show the arm extended and the item in the air.
8. **Milestone 2, edge case of a held button.** Start on a page with the map open. Press and hold RT, Y and X, then press and hold B to close the map, and advance 1 s. Require no swing, jump, interaction or crouch. Release and press RT and require one swing. Open the map with Menu while running and require the world to pause and every action to end. Repeat with `disconnect()` during a run. Require `walk.controls.input` to be zero after the next reading, the map to open once and one notice. Disconnect again with the map already open and require it to stay open.
9. **Milestone 2, lift.** Use the Dana Porter Library lift, placed as the `pose` helper in `tools/things/ui-framework/check.mjs` does it: load and enter the layout whose building `ref` is `LIB`, put the player at `r.lift`, wait for `r.ready` and update once. The player is on floor 2 and the picker offers 1, 2, 3 and 6 to 10. Press Y and require the picker to open with 2 in focus. Press D-pad right, which moves the focus to 3, and then A. Require one choice of floor 3. In a second run press B and require the picker to close with no choice.
10. **Milestone 3, prompt in the player view.** At the bench of check 6, reset with device `keyboard`. Save the prompt with the keyboard and then after one stick push held for two readings. Require the diamond with its top dot lit within one frame, the same label, the same centre within 1 px and a width change of at most 6 px. Press a key and require "E" again. Repeat at 390 × 844 with a coarse pointer and require the drawing to be visible.
11. **Milestone 3, wide view.** Save a 1440 × 900 page holding all 17 symbols at 100% and 200% beside the present `E` key. A reviewer must tell the four face buttons apart, find no brand mark and see no clipped line. Save the prompt over snow and at night as well.
12. **Milestone 3, edge case of two devices.** Start with device `keyboard`. Alternate a stick push to 0.60, held for two readings, and an 8 px `mouse` move every 0.1 s for 3 s. Require at most one device change. Walk with W while turning with the pad. Require both to work.
13. **Milestone 4, landing in the player view.** At F, make a standing jump with X. On level ground the drop is near 0, so the code should give `soft`. Read the outcome from `landingResolved` and require exactly one `playEffect` call that matches its row in the table. Send each of the six outcomes through `land` and compare every row.
14. **Milestone 4, hits in the wide view.** Send `hit` with 5, 20, 30 and 100. Require strong values of 0.458, 0.783, 1 and 1 within 0.001 and times of 160, 280, 360 and 360 ms. Send `hit(0)` and require no call. There is no resident at F, so stage one real punch as `tests/contact.mjs` does: `walk.go(45.899, 42.648, 5.342, 0.22)` beside resident 100064, then press RT. Require that resident in `crowd.selected`, one `resolved` event with cause `fist` and one call from the "own quick punch" row. Save the wide frame at contact. Reset to F, swing into empty air and require no call.
15. **Milestone 4, edge cases.** Cause a real fall that hurts, with `walk.jumpTest.release(10)` set up and stepped as `tools/things/jump-and-landing/high-falls.mjs` does today. Require outcome `injury`, a loss of 30 and one call only, from the `injury` row. Reset. In one update send `land('soft')` and `hit(20)` and require only the hit. During a `hard` landing send `soft` after 50 ms and require no call. Send it with 30 ms left and require one. Pause during an effect and require a reset. Make the actuator reject with `NotSupportedError` and require no uncaught error and no later call. Set the gain to 0.5 and then 0 and require halved values and then no call.
16. **Milestone 5, slowdown in the player view.** The device must be `gamepad` before the first reading, as `reset()` leaves it. Use `opponent` to place a `fight` opponent at (588.2, 170.3), 2 m north. Hold the right stick at (0.61, 0). The first yaw rate must be 0.618 × 0.55 = 0.340 rad/s ± 2%, and the turn after 1 s must be 0.461 ± 0.01 rad against 0.618 without an opponent. Hold (1, 0) and require the same turn as in check 3.
17. **Milestone 5, follow in the wide view.** Move that opponent east at 1 m/s for 0.5 s. With both sticks centred require a yaw change of exactly 0. Repeat with the right stick at (0, 0.30) and require a turn of −0.090 ± 0.01 rad, while the opponent's bearing changes by −0.245 rad. That push is past the 0.27 dead zone but too small to select the pad, so the device must again be `gamepad` from the reset.
18. **Milestone 5, edge case of no fight.** Repeat check 16 with modes `run`, `down` and `return`, with a fighter at 5.1 m, with one 0.8 m higher or lower, with one marked `blocked` and with none in the list while a resident walks past. F is open park with no wall, so `blocked` stands in for one. In a Node test, also require the line test to call `life.visible`. Require 0.618 ± 0.012 rad each time. Swap between two fighters 30° apart and require no jump in yaw above the stick's own rate. Swing while 15° away from a fighter and require the punch to keep the view's yaw.
19. **Milestones 1 to 5, performance.** On the build Mac, warm the reader up with 1,000 calls and a connected test pad. Then time 100 batches of 100 calls and divide each batch by 100, because the browser clock is too coarse for one call. Require a median of at most 0.05 ms and a 99th percentile of at most 0.20 ms per call. These limits are chosen as about 0.3% and 1.2% of a 16.7 ms frame. Nothing has been measured, so the builder records the first real figures here and lowers the limits if they are far below. The test pad does not include the browser's own `getGamepads` cost, which needs a real pad. Compare `renderer.info` at F with and without the pad and require the same draw calls and triangles. The game can only stop and start all features together, with `walk.things.stop` and `restart`. Do that 20 times and compare the browser's own listener and DOM node counts, read through its DevTools metrics after a garbage collection, with the same run on the build before this item. Require no extra growth.
20. **Milestones 1 to 5, regression.** Run the checks listed under Existing callers with no pad connected and require the same results as before the change.

No reduced-detail check is needed, because nothing is drawn at reduced detail.

A person with a real controller must also play for ten minutes and judge the walking range, the look speed and boost, the trigger points, the assist and each rumble strength. This does not block a build. Record the pad, browser and any changed value here.

## Out of scope

- Stick navigation, key repeat and scrolling in the phone, wheels, map and settings, vehicle pedals and steering, and the vibration setting belong to `gamepad-support`.
- Remapping, hold or toggle choices, sensitivity, inversion and saved preferences belong to `control-and-comfort-options`.
- The bodies and rules of crouching, aiming, guarding, dodging, kicking and emotes belong to `crouch-and-sneak`, `aim-mode`, `block-and-dodge`, `kicks` and `emotes-and-gestures`.
- Soft lock, target switching and fight framing belong to `melee-targeting`. Firearm aim assist belongs to `shooting-and-gunplay`.
- Stamina limits on sprinting belong to `sprint-and-stamina`. The touch layout belongs to `touch-body-controls` and `touch-hud-layout`.
- Motion sensors, touchpads, trigger motors, controller speakers and lights, pads without the standard mapping, several players and drawings for a particular brand are not included.
