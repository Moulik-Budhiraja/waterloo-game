# Control remapping and comfort options

## Summary

The player can change how the game is controlled and how much the camera moves, and every change applies at once and is remembered on that device. Mouse, touch, arrow-key and stick looking each have their own speed and inversion. Every game action except the fixed Escape key can be moved to another key or mouse button, and all prompts then show the new key. Sprint, crouch, aim and held actions can each work by holding or by pressing once, and an auto-run key keeps the player moving without a held key. Field of view, head bob, camera shake and the speed effect can be adjusted, and all three effects can be turned off. Breaking free from a grab can use normal tapping, slow tapping, a hold or a single press, with nearly the same result.

## References

No gameplay footage was timed, because the computer used cannot play video. Every timing is chosen, credited to another spec, or read from the current code. The web pages were read in December 2026.

* [Game accessibility guidelines, full list](https://gameaccessibilityguidelines.com/full-list/), undated. It asks for remapping, adjustable sensitivity and field of view, and alternatives to held and repeated inputs. Take the list of options.
* [Xbox Accessibility Guideline 107, Input](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107), updated 2 December 2026. Prompts should show the new mapping, X and Y inversion should be separate, and sensitivity should adjust by at least 50% either way. An option that needs neither quick taps nor a hold is the most accessible. Take the separate axes, the wide range and the single-press choice.
* [Xbox Accessibility Guideline 117, Visual distractions and motion](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117), updated 2 December 2026. It asks for shake and bob to be switched off, an adjustable field of view and a way to stop automatic camera movement. Halo Infinite scales shake from 0 to 100%. Take the percentage scale and the recentring choice.
* [The Last of Us Part II accessibility options](https://www.playstation.com/en-us/games/the-last-of-us-part-ii/accessibility/), undated page for the 2020 game. Holds can become toggles, repeated presses can become a hold, and camera shake and field of view have sliders. Take one choice per action instead of one switch for everything.
* [GTA V first-person controls guide](https://www.gtaboom.com/first-person-controls-settings-guide/), 24 December 2014. GTA V has separate look and aim sensitivities, a field of view setting, automatic camera levelling and head bobbing that can be switched off. Take the separate aiming speed.
* [Keyboard.getLayoutMap](https://developer.mozilla.org/en-US/docs/Web/API/Keyboard/getLayoutMap), MDN, 13 March 2025. It turns a physical key code into the character printed on the player's layout. It is asynchronous, needs a secure page and is missing from some browsers. Take the layout labels and always keep a fallback.
* `src/input.ts`, `src/camera.ts`, `src/main.ts` and `src/map-settings.ts` in the source at commit f70c840. They supply every value described below as current.
* `design/specs/third-person-camera.md`, `ui-framework.md`, `settings-menu.md`, `locomotion-gaits.md` and `driving-controls-and-camera.md`. They supply the hooks, limits and gait timings quoted below.

## Player experience

The player opens the map with M, opens the settings and chooses Controls. The rows sit in this order: mouse speed, inversion, press or hold, auto-run and "Keys and buttons". Dragging a speed row takes effect on the next mouse movement in the world.

In "Keys and buttons" each action has two buttons, one for the main key and one for a second key. The player presses the button beside Interact and it reads "Press a key". The player presses F. The button now reads F, and a line says "F now does Interact. Extra bike action moved to E." Back in the world, the prompt on the door shows F, and F opens the door. E no longer does.

A player who cannot hold keys sets Sprint to "Press once", presses Z and then Shift. The character runs across the quad while the player steers with the mouse alone. Pressing Z or S stops the run. A click on a bench seats the character, and the run has already ended, so the character stays seated.

A player who gets motion sick opens Accessibility, moves Head bob and Camera shake to 0% and turns the speed effect off. The view then moves only when the character or the player's own hand moves it. A wider field of view shows more of the street and makes turning feel slower.

When somebody grabs a player who chose slow tapping, two taps a second give the full struggle. A player who chose "Press once" presses one key and the character keeps struggling.

In a good version the prompt always matches the key, a latched run stops at the first attempt to stop it, and a wrong binding can be repaired with Escape and the mouse. A bad version shows E after the key has moved, keeps the character running behind an open menu, or loses the only key for Interact without saying so.

## Behaviour and numbers

### Options

All percentages are stored as whole numbers. A row commits on release or on each arrow-key step, and it previews while dragged.

| ID after `control-and-comfort-options.` | Section | Label | Values | Default |
|---|---|---|---|---|
| `mouse-x` | Controls | Mouse speed, sideways | 25 to 400%, step 5 | 100% |
| `mouse-y` | Controls | Mouse speed, up and down | 25 to 400%, step 5 | 100% |
| `mouse-aim` | Controls | Mouse speed while aiming | 25 to 100%, step 5 | 100% |
| `mouse-invert-x` | Controls | Reverse mouse sideways | off, on | off |
| `mouse-invert-y` | Controls | Reverse mouse up and down | off, on | off |
| `keys-look` | Controls | Arrow key look speed | 25 to 400%, step 5 | 100% |
| `touch-x`, `touch-y` | Controls | Touch look speed, two rows | 25 to 400%, step 5 | 100% |
| `touch-invert-x`, `touch-invert-y` | Controls | Reverse touch look, two rows | off, on | off |
| `touch-stick` | Controls | Movement stick sensitivity | 50 to 150%, step 5 | 100% |
| `stick-x`, `stick-y` | Controls | Look stick speed, two rows | 25 to 400%, step 5 | 100% |
| `stick-aim` | Controls | Look stick speed while aiming | 25 to 100%, step 5 | 100% |
| `stick-invert-x`, `stick-invert-y` | Controls | Reverse look stick, two rows | off, on | off |
| `sprint` | Controls | Sprint | hold, press once | hold |
| `crouch` | Controls | Crouch | hold, press once | press once |
| `aim` | Controls | Aim | hold, press once | hold |
| `held-actions` | Controls | Other held actions | hold, press once | hold |
| `auto-run-button` | Controls | Show auto-run button on touch | off, on | off |
| `keys` | Controls | Keys and buttons | opens a page | none |
| `field` | Display | Field of view | 45 to 75°, step 1 | 55° |
| `bob` | Accessibility | Head bob | 0 to 100%, step 10 | 100% |
| `shake` | Accessibility | Camera shake | 0 to 100%, step 10 | 100% |
| `speed-effect` | Accessibility | Speed effect | off, on | on |
| `recentre` | Accessibility | Turn camera behind vehicles | off, after 1 second, after 3 seconds | after 1 second |
| `break-free` | Accessibility | Breaking free | tap, tap slowly, hold, press once | tap |

The 25 to 400% range is the 0.25 to 4 range in `third-person-camera`. It exceeds the 50% adjustment asked for by guideline 107. The 45° to 75° range and the 55° default come from the same camera spec. The aiming rows stop at 100% because aiming is meant to slow the turn (chosen). The steps are chosen, and a keyboard can cross any range in at most 75 presses. Crouch defaults to pressing once because the `crouch-and-sneak` wishlist entry describes a toggle.

**What exists now.** None of these rows exist in the game today. Neither do the settings registry, `src/motion.ts`, the camera and vehicle `setOptions` functions, gaits, crouching, aiming, grabs, camera shake or head bob.

Show touch rows only when `navigator.maxTouchPoints` is above 0. Show look stick rows only after a pad reports a `gamepadconnected` event or a provider sends stick input. Hidden rows keep their stored values. Show the crouch and aim choices only when an owner has defined that action, as described under Bindings.

### Looking

Let g be the row's percentage divided by 100, and s be −1 when that axis is reversed and 1 otherwise. While `aim-mode` is active, g is also multiplied by the aiming percentage divided by 100.

| Device | Sideways | Up and down |
|---|---|---|
| Mouse | yaw change = −0.004 × g × s rad per movement unit | pitch change = +0.0036 × g × s rad per movement unit |
| Touch | the mouse rate × 1.42 | the mouse rate × 1.42 |
| Arrow keys | 2.16 × g rad/s | 1.36 × g rad/s |
| Look stick | the rate from `gamepad-controls` × g × s | the same rule |

The base rates are the ones in the current code. Pen dragging uses the touch rows without the factor of 1.42, as it does today. Arrow keys have no inversion, because each arrow can be remapped. The up arrow raises the camera, which makes the view look further down, as today.

Apply the gain once, in `Controls`, before it calls `cam.rotate` or changes the angles in `tick`. Do not put it in `Chase.rotate`, because other code and tests call that directly. The pitch clamp stays with the camera. Today it is −0.38 to 1.23 rad for dragging and mouse, and −0.38 to 1.22 rad for the arrows. `third-person-camera` makes both 1.22.

A mouse movement of 100 units therefore turns the camera 0.1 rad at 25%, 0.4 rad at 100% and 1.6 rad at 400%. An aiming row at 25% with a mouse row at 25% gives 0.0625. The camera spec accepts no gain below 0.25, so clamp the product to 0.25 to 4 from the start. The aiming row then has no effect when the mouse row is already 25%, and it can never raise the speed.

The movement stick's full deflection today is 0.32 of the stick's width from its centre. Divide 0.32 by the `touch-stick` fraction. The reach is 0.64 at 50%, 0.32 at 100% and 0.213 at 150%. On the usual 114 px stick these are 73.0, 36.5 and 24.3 px. On the 90 px stick of a low landscape window they are 57.6, 28.8 and 19.2 px. Pointer capture lets a thumb travel outside the circle, so 50% is still reachable. The thumb graphic keeps its limit of 0.30 of the width. The run threshold of 0.91 deflection stays.

### Field of view

F is the row's value, a vertical angle. Outside, the base field is F. Inside, it is F + 13°, which keeps today's 55° and 68°. Existing additions stay: up to 5° for a portrait window, up to 4° for running and up to 7° close to a wall.

`Chase.tick` writes 55 and 68 as literals and does not limit the total today. Milestone 1 adds one exported function to `src/camera.ts`, `ordinaryField(F, inside, portrait, running, near)`, which returns the sum limited to 35° to 95°, and `Chase.tick` uses it. The special views keep their own fields: the table and hand-over view near 41.86°, the lawn view and `CloseView`. When `third-person-camera` is built, it takes F through `setOptions`, applies the same limit and drops the 7°.

At F = 45 the smallest base field is 45° outside and 58° inside. At F = 75 the indoor base is 88°, and the largest sum is 75 + 13 + 5 + 4 + 7 = 104°, or 97° without the 7°. Both are limited to 95°. Vehicles receive F − 55 through their `field` option once it exists, so they get −10° to +20°. Until then cars and bikes use the ordinary follow field.

A change blends over 0.20 s, or applies at once with reduced motion. The world does not update or draw while the map is open, so the blend runs after the map closes. The 0.20 s matches the camera spec's zoom blend. `aim-mode` still submits its own narrower field for its own frames.

### Bob, shake, speed effect and recentring

The current camera has no head bob or shake. This item publishes the scales, and the owners of those effects multiply by them. `Chase.tick` can run more than once in one update, so an owner must set its offset from the time and never add to the last one.

* Head bob scales every periodic movement of the lens caused by footsteps, in first person and third person.
* Camera shake scales shake from trucks, kicks from punches, dips from landings and sway on buses.
* The speed effect covers the widening and the lens height change of running or driving fast. When it is off, the running addition of 4° and the running lens rise of 0.06 m are both 0, and the vehicle `speedField` option is false. Both numbers are `p.running` terms in `Chase.tick` today. Multiply those two terms by 0 or 1 there, and leave `p.running` alone because the body's motion uses it.
* At 0% an effect must add exactly 0 to position, rotation and field. Between 0 and 100% it is linear, so 50% halves the displacement.
* Recentring passes `recentreDelay` of `Infinity`, 1.00 s or 3.00 s to the vehicle camera. The 1.00 s is that spec's default, and 3.00 s is chosen as a clearly slower option inside its 0.3 to 10 s range.
* Recentring without that vehicle camera: the game already turns the view behind the vehicle all the time, with no wait. `Driving.step` does it at a rate of 5 per second and `src/cycles.ts` at 4 per second. Until the vehicle camera exists, Off skips those two lines, and 1 or 3 seconds skips them until that long after the last look input. So by default the view now waits 1 second after the player looks around. With no look input nothing changes.

Collision movement of the camera is never scaled, because it stops the lens passing through walls.

Reduce motion belongs to `settings-menu`. Until that exists, only the browser's own preference counts. When it is on, `bob`, `shake` and `speed-effect` read 0%, 0% and off, and `recentre` reads off, unless the player has changed that row. A row the player has changed always wins. The row shows the value in use with the note "Set by Reduce motion".

### Bindings

An action is what the game does. A binding is the physical key or mouse button that asks for it. Existing code tests physical codes such as `KeyE`. Those codes become the action's canonical code, and a translation layer turns the pressed key into the canonical code before any handler reads it. With default bindings the translation changes nothing, so existing tests and scripts that press default keys keep working.

| Action | Default | Second default | Context |
|---|---|---|---|
| Move forward, back, left, right | W, S, A, D | none | foot |
| Throttle, brake, steer left, steer right | W, S, A, D | none | vehicle |
| Sprint | Left Shift | Right Shift | foot |
| Air control | Left Shift | Right Shift | vehicle |
| Jump | Space | none | foot |
| Handbrake | Space | none | vehicle |
| Punch or use item | Left mouse | none | foot |
| Interact, enter or leave | E | none | shared |
| Turn view left, right; raise, lower camera | arrow keys | none | shared |
| Auto-run | Z | none | shared |
| Walk or jog | B | none | foot |
| Throw or put down | T | none | shared |
| Take or lock bike | R | none | shared |
| Extra bike action | F | none | shared |
| Phone | P | none | shared |
| Map | M | Escape, fixed | shared |
| Start work at the depot desk | J | none | foot |
| Camera nearer, camera farther | left bracket, right bracket | none | shared |
| Swap shoulder | X | none | foot |
| Aim | Right mouse | none | foot |
| Crouch | C | none | foot |
| Look behind | C | none | vehicle |
| Change vehicle camera | V | none | vehicle |
| Eleven bus duty commands | O R B H C G V L T A F | none | bus |

Z and B are chosen because no current handler or finished spec uses them and the left hand reaches them from W. All other defaults come from the current code or from the named dependency's spec. `define` below adds an action. Actions whose owner is not installed do not appear in the list, and their keys are free. Today 23 of the 33 actions have code behind them, and this item adds Auto-run. The other nine wait for their owners: Air control, Walk or jog, Camera nearer, Camera farther, Swap shoulder, Aim, Crouch, Look behind and Change vehicle camera. Later owners add their own rows in the same way, for example the item wheel, the horn and the first-person view.

A key can serve one action in each context. A shared action conflicts with foot and vehicle actions. A foot action does not conflict with a vehicle action. The bus context is separate, because during duty its panel takes its letters and the other handlers are disabled.

Test the contexts in this order. The bus context applies while the duty panel is not inert. The vehicle context applies while `PlayerActivity` reports a `support` role of `driver` or `rider`. The foot context applies otherwise. The order matters because duty also reports `driver`, as `duty-30`. In menus, the arrow keys, Enter, Space, Tab, Escape and the digits always keep their usual meaning and are never translated. Map and Phone keep their bound keys in menus so the same key closes what it opened. Nothing is translated while the event target is an `input`, `textarea`, `select` or editable element.

These inputs can be bound: any key with a non-empty `KeyboardEvent.code`, and the left, middle and right mouse buttons. These cannot:

* Escape, because the browser uses it to release the mouse and to leave full screen. It opens and closes the map in ordinary play, so a player can reach this page there. During bus duty and travel `toggle()` in `src/main.ts` refuses to open the map, and that stays. Bus duty is a separate page load, so its keys are changed in ordinary play before or after a shift.
* Tab, the F1 to F12 keys, Context Menu, and the Meta, Control and Alt keys. The game ignores key presses with those modifiers today, and Control with W closes the browser tab. For this reason Control is not offered for crouching, although the crouch item suggests it.
* The wheel, which keeps zooming.
* The digits 0 to 9, because menus and the lift use them.

Choosing one of these leaves the old binding in place and shows "That key is used by the browser or by menus. Choose another."

**Assigning.** Let the player assign key K to slot X.

1. If K is already in slot X, close the listening state and change nothing.
2. If K is in another slot Y that conflicts, X takes K and Y takes X's old key. If X was empty, Y becomes empty. A shared action can conflict with one foot slot and one vehicle slot at once, and then both take the old key, because those two contexts never conflict with each other.
3. If X's old key cannot go to Y because it conflicts with a third action, Y becomes empty.
4. If Y becomes empty and its action has no other key, show "[Action] has no key" in the status line and mark the row until it gets one.
5. Commit all affected slots as one change. Undo restores all of them.

Each row also has a Clear button, and the page has "Restore default keys". A cleared Map action still works through Escape.

**Listening.** Pressing a slot starts listening after the opening key has been released, so Enter does not bind itself. There is no time limit. The first allowed key press or mouse press is taken on its down edge, and its up edge is swallowed. Shift alone is a key. A key pressed while Shift is down binds without Shift. Escape, the Cancel button, a lost window focus or leaving the page cancels without a change. While listening, a left click anywhere except Cancel binds the left mouse button.

The listening state must see keys before the map does. The listener in `src/lift.ts` runs first and passes every key to the `ui-framework` filter. With the map open, that filter stops the event and uses Escape to go back, so a listener added later by this feature would never see the key. The lift listener therefore first calls `intercept(e)` from `src/bindings.ts`. While a slot is listening, `intercept` prevents the default, stops the event and returns true. Mouse presses use a capture listener on `mousedown`, and the `click` or `contextmenu` that follows is stopped too.

**Held keys.** The canonical code is fixed on the down edge. The same canonical code is released on the up edge, even if the context or the binding changed in between. If two physical keys give one canonical code, it is released when the last one goes up. Browser key repeats never create a new press.

**Mouse and key swaps.** A key bound to "Punch or use item" sends the same primary edge as the left button. A left button bound elsewhere still takes the first click to capture the mouse, and that click performs no action. Right-click never opens the browser menu over the world, as today. Clicks on buttons in the interface are never translated.

**Labels.** `label(action)` returns the text for the first filled slot. Letters and symbols come from `navigator.keyboard.getLayoutMap()` in upper case. If that is missing or fails, use the code with `Key` removed, or the symbol on a US keyboard. Named keys use translated text: Left Shift, Right Shift, Space, Enter, Backspace, the four arrows, Left mouse, Middle mouse and Right mouse. An action with no key shows a dash, and a prompt for it shows only the verb. Refresh labels when the layout promise resolves and on each `focus` event of the window.

### Hold or press once

"Hold" is active while the key is down. "Press once" becomes active on the down edge and ends on the next down edge. The up edge does nothing.

**Sprint.** With hold, `Controls.tick` sets `input.run` while Shift is down, as today. Once `locomotion-gaits` is built, its Shift rules apply unchanged, including the tap under 0.20 s that changes between walk and jog. With press once, a press sets a run request without putting Shift into `controls.keys`, so a tap never changes the walk or jog latch. `Controls.tick` adds the request to `input.run` before it asks `permits('run')`. Once gaits are built, the request goes through their `sprintSource(owner, reader)`. The run request ends on the second press, after 0.50 s with no movement input, on `Controls.clear`, or when `permits('run')` has been false for 0.50 s. The 0.50 s limits are chosen so that a quick change of direction or a landing does not cancel the run.

**Walk or jog.** This action changes the walk or jog latch in both modes, so no short tap has to be timed. It places the canonical left Shift in `controls.keys` on the first tick and removes it on the first later tick at which 0.05 s or more has passed. This lasts 0.050 s at 60 frames a second and 0.100 s at 10, below that spec's 0.12 s sprint limit and 0.20 s tap limit. If a frame is longer than 0.12 s, drop the pulse and try on the next frame. The action does not appear until `locomotion-gaits` is installed, because today's game has only one walking speed.

**Crouch and aim.** This item keeps the active state and the owners read it. The owner ends it with `settle` when standing up is forced, the item is put away or permission is lost. A press while the owner refuses the action does not become active.

**Other held actions.** This covers interactions that fill a ring while E or the left button is held. With press once, the up edge is kept back. For an offer that finishes when the hold time is crossed, send the up edge on the first tick after the crossing. For an offer that finishes on release, send it on the first tick after progress reaches 1. A second press before then cancels with no result. For that, call `controls.arbitration.cancel('comfort')`. Do not send the up edge early, because an offer with a tap would then do its tap action. Arbitration ignores a second down edge while the first is held, so the translator must catch the second press itself.

The only hold in the live game today is the door grip in `door-handling`: 0.30 s, on crossing, with a tap. Other interactions finish on the down edge, and this row changes nothing for them. An offer that has both a tap and a hold uses the press length: releasing before 0.30 s is a tap, and releasing later keeps the hold going. The 0.30 s is chosen to be longer than the 0.20 s tap used elsewhere. Look behind and handbrake follow this row too, and a second press ends them.

### Auto-run

Pressing Auto-run on foot sets forward input to 1 from the next tick. The gait is the one the player already has. While auto-run is active, a Sprint press always works as press once, whatever the Sprint row says. If Sprint was held at the moment auto-run started, the run request stays after release. Sideways input, looking, jumping and camera zoom work normally. The facing follows the camera as it does with W.

On a bike or in a car the same key holds the throttle at 1.

Auto-run stops on the first of these events, in the same tick:

* a second Auto-run press, a new press of forward, or any press of back or brake
* a movement stick deflection above 0.30 in any direction (chosen to ignore a resting thumb)
* `Controls.clear`, which already runs on menus, travel, lost focus and a hidden page
* an activity change that adds an `action` whose movement is `anchored` or `cancel-on-move`, or a `focus`, a seat, a change of `support`, or a `restraint` other than `free`
* `permits('move')` being false, or the body falling or being knocked down
* a horizontal speed below 0.20 m/s for 3.0 s, which means the way is blocked (chosen)
* a vehicle losing more than 5.0 m/s within 0.10 s, which means a crash (chosen)

It never restarts by itself. It does not start while any of these states is present, and the press then has no later effect. It also does nothing during bus duty, where `Controls.tick` does not run. This protects seats and pick-ups, which end when movement input is above 0.1 and 0.075. An action whose movement is `free`, such as opening a door, does not stop it. Because the activity change is handled before the next `Controls.tick`, the first tick after sitting has a forward input of 0. An active auto-run shows the word "Auto" beside a chevron, 32 px high, so the player knows why the character is moving. Register it with `ui-framework` as a passive `hud` in the `action` slot, which centres it above the interaction prompt. The framework hides a passive element when it finds no free place.

On touch, the optional button is 44 × 44 px, 8 px to the right of the movement stick and aligned with its bottom edge. It toggles on release inside the button.

### Breaking free

Nothing in the game can grab the player today, and `break-free` is only a wishlist entry. It will own grabs, strength, stamina, injury, police holds, crimes and the escape itself. This item turns input into an effort from 0 to 1. The owner multiplies its own rate by that effort.

A counted press is a down edge of the context button, or a press of left or right that differs from the last counted left or right press. In "tap slowly" a repeated press of the same movement key also counts, so one finger is enough. Two counted presses less than 0.05 s apart count once (chosen, to ignore a bouncing switch).

| Choice | Effort |
|---|---|
| Tap | min(1, presses in the last 1.0 s / 6) |
| Tap slowly | min(1, presses in the last 1.0 s / 2) |
| Hold | rises evenly from 0 to 1 over 0.833 s while the button or a side key is held, and falls to 0 over 1.0 s after release |
| Press once | after one press, rises from 0 to 1 over 0.833 s and stays there until the grab ends |

A press exactly 1.0 s old no longer counts. The six and two presses a second are chosen, as a brisk rate and an easy pace for one finger. The 0.833 s rise is 5/6 s, the time that six presses a second need to reach six counted presses.

No choice gives a large advantage. Over the first 5.0 s, tapping at six a second gives (1 + 2 + 3 + 4 + 5) / 6 × 1/6 + (5 − 0.833) = 0.417 + 4.167 = 4.583 effort-seconds. Hold and press once give 0.833 / 2 + 4.167 = 4.583. Slow tapping at two a second gives 0.5 × 0.5 + 4.5 = 4.750, which is 3.6% more. With no presses the effort is 0. At 20 presses a second the ratio is 3.33 and the result is limited to 1.

The prompt shows the matching instruction: "Tap", "Tap slowly", "Hold" or "Press once", with the bound key. A bar under it shows the effort. Show it with `ui-framework` as a `prompt`, whose `progress` draws the bar. While a prompt is active the framework takes the Interact key before `Controls` sees it, so count presses in the translator and not in `Controls.keys` or arbitration.

### Page layout and sound

The "Keys and buttons" page uses the settings content column. Each row is at least 52 px high, and each slot is 120 × 44 px with an 8 px gap. At widths under 600 px the slots go below the action name. Group headings are General, On foot, Vehicles and Bus duty. Sounds are the menu's existing move, choose, back and refused sounds. This item adds none.

## States and edge cases

**One press, from start to finish.** The down edge reaches the translator, which fixes the context and the canonical code. The existing handler then runs, and arbitration sees the edge. Holding adds nothing in the translator. The up edge releases the stored canonical code. A cancel, from blur, a menu or travel, releases every stored code and clears the latches. A press during a cancel is not buffered. A key that is still physically down after a menu closes does nothing until it is pressed again, as today. Jump buffering and hit timing stay with their owners.

**Listening.** The states are idle, waiting for release, listening, committed and cancelled. Only one slot can listen. Opening another slot cancels the first. Leaving the page removes the listeners.

**Changing a binding while its key is down.** The settings are open, so `Controls.clear` has already released everything.

**Late layout labels.** Each request to `getLayoutMap` carries a serial number. A result with an old serial, or one that arrives after teardown, is ignored.

**Storage.** The values live in this feature's device record, version 1, with the `device` scope. The feature host stores it in `localStorage` under `waterloo.thing.1.control-and-comfort-options` as `{version, data}`. The data are `{options: {id: value}, keys: {action: [code or null, code or null]}}`. `accepts` must return true for any plain object with those two objects in it, even when a value inside is wrong. If `accepts` refuses a record, the host protects it and never writes over it, so one bad value would stop every later save. Clean the values after loading. An option the player never changed is absent, so later defaults can still apply. Unknown options and actions are kept in the record but not used. A number outside its range is clamped to the nearest step. A wrong type is ignored. If two stored bindings conflict, the first in table order keeps the key and the other uses its default if that is free, or becomes empty.

If the record cannot be read, every option uses its default. If it cannot be written, changes last until the page closes, and the message in `settings-menu` tells the player. Until that menu exists, this item's own section shows the message.

**Failure while starting.** `setup` must not throw, because one failed setup stops every feature. An exception in `update` releases this feature and every feature that depends on it, so `update` must catch its own errors too. If the settings registry, the camera options or the layout map fails, record the failure in the trace, keep the others and use defaults for that part. If the feature is torn down, remove the translator first. Default keys then work through the identity translation, the latches are cleared, the camera gets its default options and the prompts show default labels. Starting it again reads the record and applies it once.

**Invalid camera options.** This applies once the camera has `setOptions`. The camera keeps its last valid set. The row returns to the value the camera kept, and the status line says "That value could not be used."

**Reduce motion changing while playing.** The affected rows update from the change event, because feature updates do not run while the map is open. An effect that is running drops to its new scale over 0.10 s (chosen, to avoid a jump).

**Other states.** Travel, death, detention, lifts and conversations clear latches but never change options. A police hold still accepts break-free effort, and its owner decides how much it achieves. Swimming accepts auto-run and sprint, and the two keep working when the player walks out of the water. Time of day, weather and season have no effect.

**Two tabs.** The save-state conflict rules apply. A change in one tab does not alter keys in the other until it reloads.

**Resetting.** "Restore defaults" in a settings section resets that section's rows. It does not reset keys, which have their own button. Undo restores both kinds until the player leaves the page.

## Interfaces

### Shared hooks

Create `src/bindings.ts`. It holds only the hook, so core files do not depend on a feature.

```ts
code(e:KeyboardEvent):string            // canonical code, or '' when unbound
button(e:MouseEvent):string             // 'Mouse0' | 'Mouse1' | 'Mouse2' | canonical key code | ''
label(action:string):string             // text for prompts
intercept(e:KeyboardEvent):boolean      // true when a listening key slot took the event
installBindings(provider):()=>void      // one provider; the remover restores identity
```

Until a provider is installed, `code` returns `e.code`, `button` returns the pressed button's own name, `label` returns the default and `intercept` returns false. The translator calculates the result once per event and stores it, so every handler of one event reads the same answer.

Replace each direct read as follows.

| Current reader | Change |
|---|---|
| `src/input.ts` keydown, keyup, mousedown and mouseup | Read `code(e)` and `button(e)`. Canonical `Mouse0` from either device sends the primary edge. Today the mouse handlers read only the left button on the canvas, so add the middle and right buttons there. Test the pointer lock on canonical W, A, S and D. Keep the Digit and Escape tests on `e.code`. |
| `src/connections.ts` near line 138 | P and T use `code(e)`. Digits, Enter, Space, Tab and Escape stay. |
| `src/lift.ts` | Call `intercept(e)` first. E and M use `code(e)`. Digits and Escape stay. |
| `src/cycles.ts` line 120 | R and F use `code(e)`. |
| `src/main.ts` line 402 | J uses `code(e)`. |
| `src/shift.ts` line 208 | Ask the provider for a bus command. With no change by the player it matches `e.key`, as today. A rebound command matches the physical code. |
| `src/things/ui-framework/thing.ts` and `map.ts` | P, E and M use `code(e)`. Focus, arrows, digits and Escape stay. |
| `src/things/movement-test-courses/sites.ts` | Log `code(e)`. |

The literal labels change too. `src/things/interaction-arbitration/index.ts` line 166 sets `glyph` to `'E'`, the `lift.sync` call near line 590 of `src/main.ts` passes `'E'`, and `sync` in `src/lift.ts` has `'E'` as its default. All three use `label('interact')`. Line 589 of `src/main.ts` shows `'A'` and `'D'` for moving to the next seat, so these use the labels of Move left and Move right. The help strip and the Resume button in `index.html` hold fixed text for W A S D and M and the text rows `shell.keys.mouse`, `shell.keys.shift`, `shell.keys.space` and `shell.keys.esc`. The strip builds its keys from `label`, and Esc stays.

Some text rows in `localized-text-system/messages.ts` hold a key letter inside a sentence: `cycle.panel.bike` and `cycle.panel.motor` (R), `cycle.panel.secondary` (F), `connections.hint.name-s-satchel-t-to-drop` (T), `response.hud.held` (P), `connections.notice.steer-with-wasd-or-the-stick-jump-to-brake` and `shell.play.scene`. Give each a `{key}` value in both languages and fill it from `label`. Bus duty buttons use the bound letters. Keep `binding: 'KeyE'` as the canonical code, because tests compare it.

Files in `tests/` and `tools/` that press default keys or add codes to `controls.keys` need no change, because default codes translate to themselves. Add a unit test that every default in the table returns itself.

### What this item provides

```ts
comfort.define({id,label,context,codes,order,owner}):()=>void
comfort.mode(id:'sprint'|'crouch'|'aim'|'held-actions'):'hold'|'press'
comfort.active(id:'sprint'|'crouch'|'aim'|'look-behind'|'handbrake'):boolean
comfort.settle(id,active:boolean):void          // the same ids; any other id throws
comfort.scale(id:'bob'|'shake'):number          // 0 to 1
comfort.speedEffect():boolean
comfort.look(device:'mouse'|'touch'|'pen'|'keys'|'stick'):{x:number,y:number}
comfort.effort(owner):{read():{effort,choice,label},end():void}
comfort.subscribe(fn):()=>void
```

* **`gamepad-support`** depends on this item. It reads `look('stick')`, the four stick inversion and speed rows, the mode choices and the effort choice. It can call `define` with pad button codes that begin with `Pad`, which form their own context and never conflict with keys. It owns pad glyphs, vibration and menu navigation.
* **`gamepad-controls`** multiplies its look rates by `look('stick')` before `inputLook`. The stick gain applies only there. That spec expects this item to change dead zones too, but there is no row for them, so they stay fixed.
* **`camera-feel-effects`** multiplies by `scale('shake')`, `scale('bob')` and `speedEffect()` before `submitFrame`.
* **`first-person-view`** multiplies its bob by `scale('bob')`, defines its own action and registers its own field row, because its lens differs from the follow camera.
* **`crouch-and-sneak`** and **`aim-mode`** define their action, read `active` and call `settle`.
* **`break-free`** opens one `effort` lease for each grab and ends it with the grab. A second lease for the same owner ends the first. While a lease is open, left and right still reach `controls.input`, and the grab's owner decides whether they move the body.
* **`sprint-and-stamina`** calls `settle('sprint', false)` when stamina reaches 0.
* **Fast travel** uses `mode('held-actions')` for its roughly 0.6 s pulls. With press once, one press performs one pull.

Until those owners exist, the values are published and nothing reads them.

### What this item uses

* **`third-person-camera`**: `setOptions(revision, values)` with gains, inversion, field and reduced motion. None of this is built. That spec lists one gain and not one for each device, so leave its gain at 1 and keep multiplying in `Controls`. Its running addition of 4° and 0.06 m needs a switch, so add `speedEffect` to the values it accepts. Until it is built, add `comfort:{field:55, speedEffect:true}` to `Chase` and let this feature set it. Whichever is built second removes the duplicate.
* **`ui-framework`**: `bind('input', …)`, `bind('glyph', …)`, `register`, `present`, `reserve` for the touch button and `tokens`. Each kind accepts one provider and throws on a second. Nobody binds these two today. The `input` provider renames commands sent through `dispatch`. It does not translate physical keys. `gamepad-support` also plans to bind glyphs, so it must supply its pad glyphs to this item's provider instead. The page opens inside the map as a `mapSubview`, because the framework refuses a blocking panel while the map is open. The map holds one child page at a time, so Back from this page must open the Controls section again. Game code and both framework providers read `src/bindings.ts` as the one source.
* **Settings registry**: `settings(ui).register(owner, options, write)` in `src/map-settings.ts`, as `settings-menu` defines it. Every row uses `source`, because this feature stores its own values. `write` commits several rows as one change. If the registry is still missing, add it there with exactly that shape. Also let the current bridge hold a list of sections, because the audio section uses its only place. The bridge then shows "Controls and comfort" below the audio entry, draws the rows with the `ui-framework` controls, has its own Restore defaults and Undo buttons, and gives the rows up when the full menu calls `takeSection`.
* **`src/motion.ts`** from `settings-menu`: `reduced()` and `onMotion`. If it is missing, use `matchMedia('(prefers-reduced-motion: reduce)')` and its change event.
* **Vehicles**: `setOptions({recentreDelay, invertY, gain, field, speedField})`. This is specified in `driving-controls-and-camera` and not built. Until then apply only the recentring switch described above, and store the other values.
* **`locomotion-gaits`**: the Shift rules and `sprintSource`, once built.
* **Interaction arbitration**: add `hold?: {duration, on, tap}` to `Winner`, copied from the offer's policy, so the press-once rule can see it. `Winner` has no such field today. Read the winner with `service.current()` and cancel with `cancel(reason)`, both on `controls.arbitration`.
* **Player activity**: `read`, `can` and its change events. **Feature host**: a device-scope record, `checkpoint` after a change and `onCleanup`.

New text goes in the text service's `messages.ts` in English and French, with the inventory files that the build checks. Styles go in `src/things/control-and-comfort-options/style.css`, imported by `src/main.css`.

### Test control

On loopback with `?qa`, provide `walk.controlsQA`. The name `walk.comfortQA` is taken: it belongs to `temperature-and-comfort`. Milestone 1 adds `read()`, `set(values)`, `reset()`, `look(device, x, y)`, `trace()`, `fault(name)` and `bench()`. `read()` includes the values, the current canonical keys, `input`, yaw, pitch, base field and latches. `look` calls the same function as a real event after the pointer lock and pause tests, because a page script cannot make a trusted mouse movement. `fault(name)` keeps the fault in module state, so it takes effect at the next start of the features.

Milestone 2 adds `assign(action, slot, code)`, `define(action)`, `layout(entries)` and `held(duration, on, tap)`. `held` registers one offer with arbitration, in front of the player's chest and at the highest priority, and logs commits, taps and cancels. The existing `walk.arbitrationQA` cannot replace it, because its `edge` function skips the keyboard. Milestone 3 adds `state(name)` for `anchored`, `seat`, `focus` and `driver`, which send those facts to player activity, `blocked`, which makes auto-run read a speed of 0, and `clear`. Milestone 4 adds `effect(bob, shake)`, which submits a fixed lens offset. Milestone 5 adds `grab()`, which opens an effort lease with no other effect. All are absent without `?qa`.

## Coverage

The options apply everywhere the player has control: on foot, swimming, on stairs, in all rooms, in lifts, on bikes, in cars, on buses, during bus duty and in the map, phone and settings. There are no placed instances and no map data. There is one record on each device, with 28 option rows including the page row, 33 bindable game actions in the table and 11 bus duty commands.

The last milestone checks every keyboard reader in `src`. A test searches `src/**/*.ts` for files that contain `KeyboardEvent`, `'keydown'` or `'keyup'`. In those files it reports each `e.code` or `e.key` that is not passed through `code(e)`, and fails when the line is not in a short allowed list. A search for `.code===` alone is not enough, because map data also has `code` fields and `map.ts` copies the key into a variable. The list holds the menu navigation, digits and text fields named above.

## Art direction

This item is interface only. It uses the framework's styles: ink `#192123`, panel `#172222f5`, gold `#ffcf36` with ink text on it, and note text `#d3dddc`. Text is Inter at 600 weight, 16/22 px for rows and 14/19 px for notes. Corners are 8 px on keys and 14 px on panels, and focus is a 3 px outline.

A key slot looks like the existing `kbd` key in the help strip. It grows with its label from 44 px to 120 px wide, so "Right Shift" fits on one line. A longer translated label wraps to a second line and is never cut off. The listening slot has a gold outline and the words "Press a key", with no blinking. An action with no key shows a dash and the text "No key", so colour is never the only sign.

The Auto marker is a 32 px high panel pill with a gold chevron and 14 px text. The `action` slot places it 8 px above the interaction prompt. It appears and disappears at once with reduced motion, and over 0.10 s otherwise.

There are no models, textures or draw calls in the world, and nothing has a reduced-detail form. The page may use at most 400 elements and the marker 3 (chosen, not measured). Compare the page with the current captions settings page for style.

## Milestones

```json
[
  {"title":"Look speed, inversion and field of view","goal":"Store the device record, show the option rows through the settings registry or its bridge, and apply speed and inversion for mouse, touch, arrows and stick plus the field of view, each exactly once."},
  {"title":"Remap every key and mouse button","goal":"Add the translation hook, the Keys and buttons page, conflict handling, undo and restore, and make prompts and help text show the bound key."},
  {"title":"Press once, auto-run and held actions","goal":"Let sprint, crouch, aim and held interactions work by one press, and add auto-run with every stopping rule and its marker."},
  {"title":"Bob, shake, speed effect and recentring","goal":"Publish the comfort scales, switch off the running lens changes, pass the vehicle recentring choice on and follow Reduce motion unless the player chose a value."},
  {"title":"Breaking free without fast tapping","goal":"Turn tap, slow tap, hold and single press into one effort value with the matching prompt, ready for the break-free item."},
  {"title":"Every control across the whole game","goal":"Cover vehicles, lifts, phone, bus duty, touch and both languages, and prove that no keyboard reader in the source bypasses the bindings."}
]
```

## Acceptance checks

**Setup S.** Use Chrome on Ralph with Metal, a new context, `?qa`, a 960 × 540 window and a device ratio of 1. Before the page loads, seed `Math.random` with 12345, replace the whole `Date` class with one that starts at 19 December 2026 17:00 UTC and runs on, and answer `**/conditions` with `{clock, report: null}` for that same instant. Replacing only `Date.now` is not enough. Wait for `body.ready`, for `walk.things.ready` to be true and for the fonts. Call `walk.freeze()` and `walk.waterloo.set({sky: 'Clear', minute: 720})`, then await `walk.go(57.8, 58.1, 1.438, 0.084)`, which is the Arts Quad at a floor of 5.207 m. Call `walk.update(0,true)` and `walk.render()`. The player camera's eye is near (62.590, 6.994, 58.740). These values come from the `settings-menu` spec.

**Wide view W.** Use a separate recording camera. Start at the player camera's eye, move 20% of the way toward a point 1.4 m above the feet, rise 0.35 m and look at a point 1.2 m above the feet with a 76° field. It does not follow the player's aim.

"Step n" means n calls of `walk.update(1/60)`. Keys are pressed through the browser's own input commands. Unless a check says otherwise, it starts from S with an empty record.

None of these checks has been run. They were traced through the code only. Everything reached through `walk.controlsQA` is delivered by the milestone named in the check. Setup S and the `walk` functions named in it exist today.

1. Milestone 1, normal view. Set yaw 0 and pitch 0.18 with `walk.chase.place(0, 0.18)` and call `look('mouse', −100, 20)`. Expect yaw 0.400 and pitch 0.18 + 20 × 0.0036 = 0.252, within 0.001. Reset the angles, set `mouse-x` to 50, `mouse-y` to 150 and `mouse-invert-y` on, and repeat. Expect yaw 0.200 and pitch 0.18 − 0.108 = 0.072.
2. Milestone 1, all devices. From yaw 0, hold the left arrow for step 15 with `keys-look` at 100 and then at 200. Expect 0.25 × 2.16 = 0.540 rad and 1.080 rad. Call `look('touch', −100, 0)` at 100% and expect 0.4 × 1.42 = 0.568. Set yaw to 0 again, turn `touch-invert-x` on and expect −0.568. No pad code exists yet, so for the stick only the published number can be checked. Set `stick-x` to 25 and expect `comfort.look('stick').x` to be 0.25.
3. Milestone 1, wide view. In W, with the player camera's yaw and pitch unchanged, set `field` to 45, 55 and 75. Expect base fields of 45°, 55° and 75° after step 13, which is longer than 0.20 s. Expect the player's position to be equal within 0.001 m in the three cases, and the figure in W to stand in the same place. Small idle movements are allowed. In the player view, expect more of the quad at each larger value.
4. Milestone 1, edge case. Before the page loads, write `{"version":1,"data":{"options":{"field":200,"mouse-x":"fast","zebra":1},"keys":{}}}` to the `localStorage` key given under Storage. Expect a field of 75°, a mouse speed of 100%, no error and `zebra` still stored after another option changes. S is outdoors in a wide window, so test the largest sum in a unit test: `ordinaryField(75, 1, 1, 1, 1)` returns 95, `ordinaryField(55, 0, 0, 0, 0)` returns 55 and `ordinaryField(55, 1, 0, 0, 0)` returns 68.
5. Milestone 1, storage and undo. Change `mouse-x` to 140 with the keyboard, reload, and expect 140. Restore defaults for Controls and expect 100. Choose Undo and expect 140.
6. Milestone 2, normal view. Open the page, choose the first Interact slot with Enter, release Enter and press F. Expect Interact on F, Extra bike action on E and one stored change. Close the map, call `walk.controlsQA.held(0.6, 'crossing')` and step 1. Expect the prompt to show F. Press E and expect no interact edge. Press F and expect canonical `KeyE` down and up once each.
7. Milestone 2, wide view. Swap Move forward to I with the page. In W, hold I for step 60. Expect the figure to move forward and `input.forward` to be 1. Hold W for step 60 and expect 0. Release both and expect `controls.keys` to be empty.
8. Milestone 2, edge cases. While listening, press Tab, F5, Control and 1 in turn. Expect the refusal text, the old binding and no page reload for the prevented keys. Press Escape and expect listening to be cancelled with the page still open. Clear Map, close the menu and press Escape. Expect the map to open.
9. Milestone 2, mouse and three-way conflict. Bind "Punch or use item" to G. Expect G to send one primary edge, and the left button to capture the mouse only. Swap shoulder is not installed today, so use `define` to add a foot action on X and a vehicle action on H. Assign the vehicle action to X and expect both to use X. Then assign Jump to P. Phone is shared and cannot take Space, because Handbrake has it in the vehicle context, so expect Phone to be empty and the page to say "Phone has no key". Choose Undo and expect both old keys back.
10. Milestone 2, labels. Call `layout({KeyQ:'a', KeyA:'q'})`. Expect Move left to show Q on the page and in the help strip. Make the layout call fail and expect A. Resolve an old layout request after a newer one and expect no change.
11. Milestone 3, normal view. Set Sprint to press once. Press and release Shift, then hold W for step 60. Expect `input.run` true throughout and no Shift in `controls.keys`. Press Shift again and expect false. Press it once more, release W for step 29 and expect the request to remain. After step 31 in total, expect it to have ended, because 31/60 = 0.517 s is over 0.50 s.
12. Milestone 3, wide view. In W, press Z and step 120. Expect forward input of 1, the Auto marker in the player view and the figure moving across the quad. Press S for one step and expect the forward latch to be off. Repeat with Z, W and an opened map as the stopping event. After the map closes, step 60 and expect no movement.
13. Milestone 3, edge cases. For each of `state('anchored')`, `state('seat')` and `state('focus')`, start auto-run and then set the state. Expect forward input of 0 on the first tick after it. Press Z during the state, clear the state, step 60 and expect 0. Then call `state('blocked')` and press Z. Expect auto-run active at step 179, which is 2.983 s, and ended by step 182, which is 3.033 s.
14. Milestone 3, held action. With `held(0.6, 'crossing')` and press once, press E for 0.05 s. Expect one commit at the first step at or after 0.60 s. Repeat, press E again at 0.30 s and expect a cancel with no commit. With the row on hold, release at 0.30 s and expect no commit. With `held(0.6, 'crossing', true)` and press once, release at 0.10 s and expect one tap. Then hold for 0.40 s, release, press again at 0.50 s and expect one cancel, no tap and no commit.
15. Milestone 4, normal view. Call `effect(0.040 m up, 0.50° yaw)`. Expect lens offsets of 0.040 m and 0.50° at 100%, 0.020 m and 0.25° at 50%, and exactly 0 at 0%. Hold W and Shift for step 60 with the speed effect on and off. Expect the off case to have a running field addition of 0° and a running rise of 0 m.
16. Milestone 4, wide view. In W, run for step 60 with the three effects off. Load the page again, repeat S and run with them at their defaults, so both runs start from the same state. Expect the same player position at every step within 0.001 m, which shows that comfort options do not change movement.
17. Milestone 4, edge case. Emulate the reduced motion preference on a new record. Expect 0%, 0%, off and off. Set `shake` to 30 and expect 30 while the others stay at 0 or off. Remove the preference and expect 100% bob, 30% shake, the speed effect on and recentring after 1 second. If the vehicle camera is installed, expect `recentreDelay` to be `Infinity` when off. Otherwise mount the plaza rental bike as in check 22, turn the view by 1 rad with `look` and step 120. Expect the yaw to stay with the row off, and to be back within 0.10 rad of the bike's yaw with the row at 1 second.
18. Milestone 5, normal view. Call `grab()`. In Tap, alternate A and D every 10 steps, which is six a second. Expect effort 1/6 at the first press, 3/6 at the third and 1 at the sixth, 50 steps after the first. Press only A and expect one counted press. Expect the prompt to show "Tap" and the bar to match the effort.
19. Milestone 5, wide view. In W, repeat with Tap slowly, pressing only A at steps 0 and 30. Expect 0.5 and then 1. Expect the figure's position to change by no more than normal A input produces, because the test grab does not move the body.
20. Milestone 5, edge cases. In Hold, hold E and expect effort 0.5 at step 25, which is 0.417 s, and 1 at step 50, within 0.02. Release and expect 0.5 after step 30 and 0 after step 60. In Press once, press E for one step and expect 1 at step 50 and at step 300. End the lease and expect 0. In every choice, integrate 300 steps and expect 4.58 effort-seconds, or 4.75 for slow tapping, within 0.10.
21. Milestone 6, normal view. For every action in the table whose owner is installed, 24 of the 33 today counting Auto-run, assign it to an unused key and press that key in its own context. Use `state('driver')` for the vehicle context and a separate `?qa&shift=1` load for the 11 bus commands. Expect the same canonical code, or the same bus command, as the default key gave. Report the owners that are not installed. Restore default keys and expect every slot to match the table.
22. Milestone 6, wide view. In W, repeat check 12 on foot at S. Then ride the plaza rental bike, which exists today. Stand within 2.45 m of `walk.cycles.vehicles[0].at` and press R three times, to rent it, put on the helmet and mount. `tests/cycle-ride.mjs` already does this. Press Z and step 120. Expect the figure and the bike to keep moving with no key down, and auto-run to end on S.
23. Milestone 6, edge cases. Emulate a 390 × 844 touch screen. Expect the touch rows, 44 px targets and no sideways scrolling. Turn the auto-run button on and expect it 8 px from the stick with no overlap with any reserved area. Set the language to French and expect no cut-off labels. For each of `fault('settings')`, `fault('camera')` and `fault('layout')`, call it, then `walk.things.stop()` and await `walk.things.restart()`. Expect `walk.things.ready` to be true, the fault in the trace and default keys to work. Restart once more without a fault and expect one translator and the stored bindings.
24. Milestone 6, source search. Run the reader test described under Coverage and expect no file outside the allowed list. Run the existing test suite and expect no change caused by default keys.
25. Milestone 6, performance. Run `bench()`, which times batches because one call is below the clock's resolution. Expect 10,000 translations in at most 10 ms and 10,000 idle option updates in at most 20 ms. Both limits are chosen and neither has been measured, so the builder must record the first results. At S, compare one rendered frame with an empty record and one with the marker hidden and every option changed except the field. Expect the same draw calls and triangles. Do not compare whole frame times: `settings-menu` found that repeats at S differ by 12 ms, far more than this feature costs. Expect the open page to hold at most 400 elements and no more than one record write for each committed change.

## Out of scope

* The settings screen, its sections, Reduce motion and the storage messages belong to `settings-menu`.
* Pad reading, dead zones and aim help belong to `gamepad-controls`. Pad glyphs, vibration and moving through menus with a stick belong to `gamepad-support`.
* The bob and shake themselves belong to `first-person-view` and `camera-feel-effects`.
* Crouching, aiming, stamina and gait speeds belong to `crouch-and-sneak`, `aim-mode`, `sprint-and-stamina` and `locomotion-gaits`.
* Grabs, escape chances, strength and crimes belong to `break-free`.
* Combat, aim and stamina assistance belong to `difficulty-and-assists`.
* The position and size of the other touch buttons belong to `touch-hud-layout`.
* Moving keys between devices and sharing key sets with other players are not included.
