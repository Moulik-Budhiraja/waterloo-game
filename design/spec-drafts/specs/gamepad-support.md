# Gamepad support

## Summary

This item lets a player use the whole game from a standard gamepad without reaching for a keyboard or mouse. The stick and D-pad move through the phone, map, weather page, settings, lift picker, bus-duty buttons and every menu panel. The triggers become pedals. The radio wheel opens from the D-pad. A strip of button drawings shows what the buttons do on the current page. One setting changes the strength of vibration or turns it off.

[Gamepad controls](gamepad-controls.md) is a separate item that comes first. It reads the pad, moves the body, chooses the device in use, draws the button symbols and plays rumble for landings and hits. This item builds on it and repeats none of it. Neither item is built today, and the game has no gamepad code.

No outcome is tied to a button. Each pad action sends a command that a key, a click or a touch already sends, so its result, refusals and animations stay the same.

## References

No footage was timed and no controller was used for this draft. The writing computer cannot run the game or play video. Values marked "chosen" need the feel pass in the last check. All pages were read on 24 December 2026.

- [Xbox Accessibility Guideline 112, UI navigation](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112). Menus must work with digital input alone, with the same select, back, tab and page buttons on every screen. Hints stay in one place. A map needs a text list too. It also asks for looping lists; Moving through a page says why this item does not loop.
- [Xbox Accessibility Guideline 110, haptic feedback](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/110). Players must be able to turn vibration off and change its strength, and vibration must never be the only signal.
- [Microsoft, gamepad and remote control interactions](https://learn.microsoft.com/en-us/windows/uwp/ui-input/gamepad-and-remote-interactions). The left stick and D-pad both act as arrows. Triggers page or zoom. A map needs a free pointer. A slider beside other controls can trap focus.
- [Game accessibility guidelines, full list](https://gameaccessibilityguidelines.com/full-list/). "Ensure that all areas of the user interface can be accessed using the same input method as the gameplay", and "Include toggle/slider for any haptics".
- [GTA BOOM, GTA 5 controls](https://www.gtaboom.com/gta-5-controls-pc-keyboard-playstation-and-xbox-ec1a), 26 April 2015. Source of the pedals, RB handbrake, D-pad up for the phone and held D-pad left for the radio wheel.
- [Keymap, GTA V controls](https://keymap.io/controls/gta-v/), 21 December 2026. Right stick press looks behind and View changes the camera.
- [Microsoft, SystemParametersInfo](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-systemparametersinfow). Windows key repeat starts after about 250 ms to 1 s and runs at about 2.5 to 30 repeats a second.
- [W3C Gamepad, Working Draft of 19 November 2026](https://www.w3.org/TR/gamepad/). It gives the button numbers used here. The browser hides a pad until it is used and stops effects when the page is hidden.
- [MDN, playEffect](https://developer.mozilla.org/en-US/docs/Web/API/GamepadHapticActuator/playEffect). A `dual-rumble` effect takes strong and weak strengths from 0 to 1. Not every widely used browser has the method.
- Project files read: [UI framework](ui-framework.md), [Settings menu](settings-menu.md), [Control and comfort options](control-and-comfort-options.md), [Driving controls and camera](driving-controls-and-camera.md), [Radio station wheel](radio-station-wheel.md), [Held item wheel](held-item-wheel.md), [Pause menu](pause-menu.md), [Full map screen](full-map-screen.md), and the code in [the framework](../../src/things/ui-framework/thing.ts), [its map](../../src/things/ui-framework/map.ts), [its panels](../../src/things/ui-framework/panels.ts), [driving.ts](../../src/driving.ts), [cycles.ts](../../src/cycles.ts) and [shift.ts](../../src/shift.ts).

## Player experience

I press up on the D-pad and the phone rises. A dark outline sits on the first app. I push the stick right and the outline moves one app. I hold it down and, after a short wait, it walks down the list. The bottom button opens the app and the right button goes back.

I press Menu. My thumb was still on the stick from running, but nothing jumps. I press the left face button and a small ring appears on the map. It creeps when I lean on the stick and crosses the chart in about a second at a full push. I drop a pin with the bottom button. The left face button takes me to Travel here, and I press the bottom button to go.

In a car I squeeze the right trigger halfway and the car pulls away at half power. I brake with the left trigger, and when the car has stopped the same trigger backs it up. I clip a wall and the pad thumps. I hold left on the D-pad, point at a station with the right stick and let go.

The thump is stronger than I like. In Settings, under Controls, I move Vibration down to 40%. The pad gives one short pulse at the new strength, so I know what I chose.

It would feel wrong if the outline skipped two rows for one push, a slider or page trapped me, running carried over into the menu, a hint named a dead button, or the pad buzzed while I read the map.

## Behaviour and numbers

### Who receives the pad

Only one of these receives the pad at a time. The first true row wins.

| Order | State | What the pad does |
| --- | --- | --- |
| 1 | Travel is running, the page is hidden or unfocused | Nothing |
| 2 | On-screen keyboard open | Types |
| 3 | A held-item or radio wheel is open | Points and chooses |
| 4 | Framework panel, phone, lift picker or map open | Moves through the page |
| 5 | Driving, cycling or bus duty | Pedals, steering and duty controls |
| 6 | Otherwise | Body actions of `gamepad-controls` |

The state is read once per pad reading. When it changes, every button that is down becomes stale, which is the rule of `gamepad-controls`: it does nothing until it has been seen up. There is one exception. The button that opened a wheel by being held stays live, because its release makes the choice.

Rows 3 and 4 add one rule for the sticks. A stick that is already pushed when the page opens does nothing until it has returned inside 0.35. So running into the map never moves the outline. When the page closes, a held left stick walks again at once, as `gamepad-controls` specifies.

### Buttons on pages

Buttons are named by their Xbox name and W3C number. The game shows drawings, not these names.

| Control | Any page | Map with the chart focused |
| --- | --- | --- |
| Left stick | One step in a direction | Moves the ring smoothly |
| D-pad, 12 to 15 | One step in a direction | Moves the ring 10 px |
| A, 0 | Select | Drops a pin at the ring |
| B, 1 | Back one level, then close. On the phone see below | The same |
| X, 2 | On the map, goes to the chart | Goes to the pin's Travel button, or to the last list control |
| LB, 4 and RB, 5 | Previous and next control in Tab order. In the pause menu, previous and next tab | The same |
| LT, 6 and RT, 7 | Page up and page down | Zoom out and in, once `full-map-screen` exists |
| Right stick | Scrolls up and down | Pans, once `full-map-screen` exists |
| Menu, 9 | Back. On the phone, close | Back |
| D-pad up, 12, on foot or in a vehicle | Opens the phone | |

Y, View and the stick presses do nothing on a page, except Y in the on-screen keyboard.

X is needed because the D-pad moves the ring while the chart has focus, so it cannot also leave the chart.

**The phone needs its own rule.** Today the framework's `back` closes the whole phone from any page (`ctx.city.close()`), as P and Escape do. So on the phone B clicks the page's enabled Back choice, and closes the phone only when the page has none, as on the home page (`data-page="phone-home"`). The control names there are bound text, so this item adds a fixed `data-role="back"` to the Back choice in `phonePage`. Menu closes the whole phone, and never also opens the map in that press. The phone's Map and Weather apps leave the phone for the map, and B there closes the map.

Opening a phone page focuses the panel box, not a control, because `phonePage` passes no `initial`. With the pad in use, this item focuses the first enabled control after each phone page opens. The Write a message page is the exception: it already focuses its text field.

### Stick steps and repeats

Use the raw length d of the left stick, before the walking dead zone, so that comfort settings for walking cannot change menus.

- A step starts when d reaches 0.55 and the stick is armed. It is armed again when d falls to 0.35. Both are chosen. The gap of 0.20 stops a shaking thumb from stepping twice.
- The direction is the larger of the two axes. While held, it changes only when the other axis is at least 1.25 times as large. That is chosen so that a push near a diagonal does not flicker. A change of direction counts as a new push.
- The first step happens in the same reading. The second comes 0.40 s later, then one every 0.10 s. Both are chosen, inside the Windows ranges above.
- The D-pad uses the same times. If two D-pad buttons are down, the latest press wins. If the D-pad and the stick are both in use, the D-pad wins until it is released.
- Schedule each repeat from the time it was due, and give at most one step per reading. After a stall longer than 0.25 s, start the interval again and do not catch up.
- A, B, X and Menu never repeat. LB, RB and the triggers repeat with the same times. A trigger is down at 0.30 and up at 0.20, as in `gamepad-controls`.

Held for 1.05 s, a direction gives 1 step at 0 and repeats at 0.40, 0.50, 0.60, 0.70, 0.80, 0.90 and 1.00. That is 8 steps.

### Moving through a page

In framework panels, the phone and the lift picker, send the framework command `up`, `down`, `left`, `right`, `accept`, `back`, `previous` or `next` through `ui.dispatch` with device `gamepad`. Those commands already work there and keep the rules of `navigate()`: rows by position, disabled controls skipped, and a stop at each end. Lists do not loop, because the keyboard stops at the ends too, and both devices should be equal. That is chosen. LB and RB do loop, because Tab does.

The map ignores all of these commands today except `back`. Add a `command` path to `bindMap` with these rules, in order:

1. An open settings section receives the command first, as now. If it did not use the command, the next rules apply inside the open child page only, because its siblings are inert. This matters today: the sound-mix section on the captions page (`#cc-page`, opened by `#cc-open` beside Resume) uses only `accept` on its buttons and left and right on its ranges. If it owned every command, focus would be trapped.
2. If an input is focused and the command is `left` or `right`, change the value as described below.
3. If the chart is focused, a direction moves the ring 10 px. That is today's step with Shift, and [Pause menu](pause-menu.md) plans the same number.
4. Otherwise a direction moves focus by position. Take every visible, enabled button and input of the page with `tabIndex` 0 or more, outside `#chart`. The ten number pins inside the chart have −1 and repeat the list. Keep those whose centre lies more than 1 px away in the wanted direction. The score is the gap between the facing edges plus twice the sideways gap. The sideways gap is 0 when the two controls overlap sideways. The lowest score wins, and a tie goes to the earlier control in the document. If none qualifies, focus stays.
5. The chart is never chosen by rule 4. Only X and the bumpers reach it.

The factor of 2 is chosen so that straight-ahead controls beat diagonal ones. `navigate()` cannot be reused, because it compares `offsetTop` within one panel, and the map has several positioned boxes.

Skip links when moving by pad. `#credit` and `#source` open a new browser tab, which a browser may block from a pad press.

After focus moves, scroll the control into view with 12 px to spare, at once and without a smooth scroll. The outline must show for a pad even if the mouse was used last. A browser may withhold the present `:focus-visible` style after a mouse click. So give each page's own outline to `:focus` under `body[data-input="gamepad"]`, and show the chart ring for the same condition.

If the focused control disappears when a page redraws, focus the control with the same `data-control`. If there is none, focus the first enabled control of the page.

### Ranges

Left and right change a focused range and up and down leave it, so a range never traps the outline. One tap is one `step` of that range.

Holding repeats at the normal times. A range with 100 steps or fewer always moves one step. A longer range speeds up: the first 5 repeats move 1 step, the next 10 move 5 steps and all later ones move 30 steps. These sizes are chosen for the clock slider, which has 1,440 minutes. Its whole length then takes 1 + 5 + 50 = 56 minutes by 1.80 s, and the other 1,383 of its 1,439 steps take 1,383 / 30 = 46.1, so 47 repeats from 1.90 s to 6.50 s.

Send `input` for each step. Send `change` once, when the direction is released or focus leaves. That matches a mouse drag. Both events matter: `#timeOfDay` listens only to `input`, while `#cc-scale` and the sound-mix ranges save on `change`. In a framework panel use the existing `adjust` command with the new value. It fires `input` and runs the item's handler on every step, so a handler that returns a promise loses the steps sent while it is pending. On the map, add `adjust` to the new path. The sound-mix section and the rows of `settings-menu` receive `left` and `right` and use their own step.

### Scrolling

The right stick scrolls the nearest scrolling box around the focus, or the page's own box. Speed is 900 px/s × k, where t = clamp((r − 0.27) / 0.68, 0, 1), k = 0.30 t + 0.70 t³ and r is the length of the right stick. This is the look curve of `gamepad-controls`. Only the vertical share is used. The 900 px/s is chosen, about one screen a second. RT and LT scroll by 90% of the box's height and keep the focus if it is still visible. Otherwise focus goes to the first enabled control that is fully visible. Scrolling with the stick follows the same focus rule when the stick returns to the centre.

### The map ring

With the chart focused, the left stick moves the ring at 720 px/s × (0.30 m + 0.70 m³), where m = clamp((d − 0.24) / 0.71, 0, 1). [Full map screen](full-map-screen.md) uses 240 px/s for a held arrow and 720 px/s with Shift, so 720 keeps one top speed. The curve is chosen for fine control near the centre.

| d | m | Speed, px/s |
| --- | --- | --- |
| 0.24 | 0 | 0 |
| 0.42 | 0.2535 | 63 |
| 0.595 | 0.5000 | 171 |
| 0.75 | 0.7183 | 342 |
| 0.95 to 1 | 1 | 720 |

At 1440 × 900 the chart side is min(0.86 × 900, 0.65 × 1440) = 774 px, so a full push crosses it in 774 / 720 = 1.08 s. Use the time between pad readings, limited to 0.084 s. The ring stops at the edges and keeps its place when focus leaves and returns. Opening the map starts it at the middle, as today.

A on the chart calls the same `hud.dropPin` as Enter. Focus stays on the chart, so the player can correct the pin. X then goes to `#depart`. `dropPin` is asynchronous and hides `#depart` until the place is resolved, so until then X goes to the last list control. Travelling always needs that second, separate press. While a pin is set, `#conditions` (Time & weather) is hidden.

When `full-map-screen` is built it owns the ring, the pan near the edges and the zoom. This item then sends it the ring movement and two more values: a pan of 720 px/s × k from the right stick, and a zoom rate of factor 4 per second × the trigger pull, which is that spec's held-zoom rate at a full pull. Until then the map has one fixed view, and the triggers and right stick do nothing on it.

### Hint strip

While the pad is the device in use and a page is open, show one strip of hints. It is centred at the bottom of the screen, 32 px high, with its middle in the empty band under the chart. At 1440 × 900 that band is (900 − 774) / 2 = 63 px. The strip is a direct child of `#game` above `#overlay`, because `.paused #hud` is not displayed. It takes no focus or clicks and is `aria-hidden`. It has at most five hints in this fixed order: A, B, X, LB with RB, LT with RT.

| Page | Hints |
| --- | --- |
| Phone, panel, lift picker | A Select, B Close, or B Back on a phone page with a Back choice |
| Map list | A Select, B Close, X Chart |
| Map chart, no pin | A Drop pin, B Close, X Places |
| Map chart, pin set | A Drop pin, B Close, X Travel |
| Focused range | Left and right Change, B Back |
| Pause menu | As the page, and LB RB Tab |
| Page that scrolls | As the page, and LT RT Page |
| On-screen keyboard | A Type, B Close, X Delete, Y Space |

Show a hint only when its command would do something now. On the bottom level the word is Close, and on a deeper level it is Back. If the strip would touch a visible control or text, hide all of it. Measure this when the page, window size, language or text size changes, not on every frame. All hints also appear on the Controls for this device page of `settings-menu`, once that is built.

Switch the other prompts with the device too:

- `#resume` shows the B drawing in place of `Esc`.
- The world prompt changes as `gamepad-controls` specifies.
- `#help` shows Move, Look, Run, Jump and Map with their pad drawings. It is inside `#hud`, so it shows only while the map is closed.
- The keyboard digit hints on the destination list stay, because they are place numbers that match the chart.

The strip changes on the frame after the device changes and never moves other controls.

### Pedals and steering

These apply in a car. Bicycles differ as described below.

| Control | Action |
| --- | --- |
| RT, 7 | Throttle, analog |
| LT, 6 | Brake while moving forward, then reverse |
| Left stick, sideways | Steer |
| Right stick | Look around |
| RB, 5 | Handbrake while held |
| Right stick press, 11, held | Look behind |
| View, 8 | Next camera |
| Y, 3 | Get out, through the same prompt as E |
| D-pad up, 12 | Phone. The car brakes to a stop, as with P today |
| D-pad left, 14 and right, 15 | Radio wheel, and previous station |
| Menu, 9 | Map |

RT, LT, RB, the right stick press and View follow GTA V. A, B, X, LB and the left stick press do nothing in a car.

A pedal's strength is a = clamp((v − 0.12) / 0.83, 0, 1) for trigger value v. The 0.12 is XInput's 30/255 rounded up. Full strength at 0.95 is chosen because worn triggers may not reach 1. So v = 0.12 gives 0, 0.535 gives 0.500 and 0.95 gives 1. The attack thresholds of 0.30 and 0.20 do not apply to pedals.

Steering is s = sign(x) × m^1.4 with m = clamp((|x| − 0.24) / 0.71, 0, 1). The exponent of 1.4 is the touch steering curve in [Driving controls and camera](driving-controls-and-camera.md), and 0.24 is the pad's own dead zone. |x| of 0.42, 0.595, 0.75 and 0.95 gives 0.146, 0.379, 0.629 and 1. Only the sideways axis counts, so pushing the stick forward never drives the car.

**With `driving-controls-and-camera`.** Send `{throttle: RT, brake: LT, steer: s, hand, look, rear}` to `source('gamepad')` at each pad reading. That item decides what the two pedals mean at the present speed. Above 0.5 m/s RT drives and LT brakes. Between −0.5 and 0.5 m/s LT reverses. Below −0.5 m/s RT brakes. Give `look` as yaw and pitch rates in radians a second, from the look curve with the player's stick speed and inversion. Its owner recentres the view.

**Without it.** Set `input.forward` to RT − LT and `input.right` to s, and set `input.jump` while RB is down. `Controls.tick` rewrites `forward` and `right` on every update, and `gamepad-controls` limits their joint length to 1, which would cut full throttle with full steering to 0.707 each. So the pedals need their own `Controls` fields, applied after that limit and only in a vehicle. RB passes `permits('jump')`, which the framework treats as transport control in a car, so it is allowed.

The car code already brakes when the throttle opposes the speed, and reverses after that with the same trigger held. A net pedal below 0.05 coasts. The handbrake latch stays on until the car stops, for RB as for Space. The camera then has no look-behind and no other view, so those two buttons do nothing and show no hint. The right stick turns the camera, but the car code pulls it back behind the car at rate 5 a second. So a full push at 2.6 rad/s holds it only about 2.6 / 5 = 0.52 rad to the side.

**Bicycles and the motorcycle.** `cycles.ts` reads the same `Input`, but rides a fixed route. It only tests whether `forward` is above 0.15, so RT is not analog until [Bicycle riding](bicycle-riding.md) is built. RT must reach a = 0.15, which is v = 0.2445. LT brakes and never reverses, the stick moves the rider only sideways within the lane, and RB does nothing.

These use R and F, not E. Beside a stand or while riding, Y calls `cycles.act(false)`, which is R, and X calls `cycles.act(true)`, which is F. X is chosen. While moving, the first Y stops the machine and the next gets off. The two buttons `cycle` and `cycleExtra` show the Y and X drawings. `gamepad-controls` must not also send its own X or Y action there. Opening the phone or the map sets the speed to 0 at once.

When `bicycle-riding` is built, fill its analog record instead: RT pedals, LT is the rear brake, RB is the front brake and X hops while riding.

**Bus duty.** This is a separate page with buttons for doors, ramp, passengers and departure. It has no pedals. Give focus to the first enabled button of its panel. The stick and D-pad move between buttons, A presses one and View changes the camera. All of them call the panel's own `command`. `Controls.tick` does not run on duty and `ui.dispatch` answers `unhandled` for this panel, so this item moves the focus itself with the rule of `focus.ts`. The panel rebuilds its buttons when the choices change, so keep focus on the same `data-command` when it is still there. Leave is an ordinary button, reached and pressed like the others.

### Wheels

**Radio.** In a car, send D-pad left as `press` and `release` to the radio wheel's `command`, with device `gamepad` and the pad reading's time. The wheel applies its own times: a release before 200 ms is a tap for the next station, and holding opens it. While it is open, send the right stick to `point`. Send `previous` for D-pad right. B sends `cancel`, and the later release of D-pad left then does nothing. A fixed radio opened by holding Y uses the same pointing.

**Held items.** [Held item wheel](held-item-wheel.md) already reads LB, the D-pad and the right stick itself. This item does not duplicate that. It must keep its own routes closed while that wheel is open and show the matching hints.

**Pointing.** A direction counts when the right stick's length is 0.50 or more, the value the held-item wheel uses. Below that, the last highlight stays, so letting go of the stick before the button is safe. Send the direction as an offset of 96 px from the wheel's middle. That is chosen, well outside the radio wheel's 24 px dead zone. The camera must not turn while a wheel is open. A wheel added later registers the same way, through `wheel(owner, handlers)` below.

### Vibration

Add one row, Vibration, to the Controls section of settings. It is a range from 0% to 100% in steps of 10%, and starts at 100%. Its value v sets the gain v / 100 on every effect. 0% reads "Off" and makes no call to the pad at all. The step and the starting value are chosen.

When the player commits a value above 0, play one test pulse of 0.60 strong and 0.40 weak for 200 ms, times the gain. At 40% that is 0.24 and 0.16. While a direction is held, wait until it is released, so there is one pulse and not a buzz. The row is disabled when the pad has no `vibrationActuator`, and its note says "This controller cannot vibrate in this browser". The saved value is kept.

Add these effects to the table in `gamepad-controls`. All are chosen.

| Event | Strong | Weak | Time, ms |
| --- | --- | --- | --- |
| Car hits something | min(1, 0.25 + e / 12) | 0.5 × strong | min(320, 100 + 20 e) |
| Test pulse | 0.60 | 0.40 | 200 |

Here e is the speed change in one update that braking cannot explain: |v after − v before| − 14 × the update time, in m/s. The strongest brakes in `road-contact.ts` give 13 × 1.07 = 13.91 m/s², so 14 keeps every stop silent. Play the effect when e is 0.8 or more. Values of 0.8, 5 and 9 give strong values of 0.317, 0.667 and 1.0 and times of 116, 200 and 280 ms.

Compare `drive.speed` from one `update` of this item to the next. While physics drives the car, `physics-and-ragdoll` writes that speed in its own later step, so this item lists it in `requires` and runs after it. The value is forward speed only, so a purely sideways hit may stay silent. Ignore an update in which `drive.car` changes, the player travels, or this item has just started.

This rule is for cars only. `cycles.speed` drops to 0 on arrival, on getting off and when a page opens, none of which is an impact. Bicycle impacts wait for the `bump` and `crash` events of `bicycle-riding`.

The engine, road, gear changes, menus and typing do not vibrate. Every impact also has its sound and movement, so vibration is never the only signal.

### Typing

A pad has no letters. When A is pressed on a text field, open an on-screen keyboard. One shipped page has a text field today: Write a message on the phone, a `<textarea>` that `compose()` in `messaging-backend` adds. It saves its draft on every `input` and has no length limit. Map search and save names plan others, and the framework already offers type `field`. `navigate` and `adjust` know only `input`, and `accept` only clicks, so milestone 6 adds `textarea` to all three.

The keyboard cannot be a framework panel. The framework refuses a second blocking panel, and its menu is at most 390 px wide. So it is a separate section in `#game`, removed when the page closes. Focus stays on the text field. The keyboard keeps its own highlighted key, moved by `focus.ts`, and the framework passes it no commands while route row 2 is active. It sits at the bottom of the window, with a line above the keys that repeats the end of the text, because it may cover the field.

The keyboard has four rows of ten keys: `1234567890`, `qwertyuiop`, `asdfghjkl'` and `zxcvbnm-.@`. A fifth row holds Shift, Accents, Space, Delete and Done. Accents replaces the letter rows with é è ê ë à â ç î ï ô û ù ü ÿ œ æ, which are the accented letters of French, until it is pressed again. Shift lasts for one letter. X deletes one character and repeats, Y types a space, and LB and RB move the caret. Done or B closes the keyboard and keeps the text.
Send each new value through `adjust` with the field as target, which sets it and fires `input`, so the page's own checks run. Setting a value in code skips the browser's `maxlength`, so the keyboard must itself stop at that length. Each key is at least 44 × 44 px, so the grid is 10 × 44 + 9 × 4 = 476 px wide. In a window narrower than 500 px, use rows of five keys, 236 px wide. That makes eight letter rows and one row of commands, 9 × 44 + 8 × 4 = 428 px high, which leaves 52 px of a 480 px window for the text line. Because the field keeps the focus, a physical key types into it as usual and closes the on-screen keyboard.

### One press from start to finish

| Moment | What happens |
| --- | --- |
| Press | The next pad reading sends one command. Focus or the page changes in that frame |
| Hold | Repeats as set out above. X repeats only in the keyboard |
| Release | A range sends `change` and vibration plays its test. A held wheel makes its choice |
| Cancel | Page closing, disconnection, focus loss or travel stops the repeat, sends `cancel` once to an open wheel and sets the pedals to 0 |
| Buffer | None. A press while a page is busy or travelling is lost, as with keys |
| Contact and miss | Pages have neither. A vehicle impact belongs to the driving code. The pad only reports it |
| Recovery | The stick must return inside 0.35 before the next step, unless it is repeating |

A choice becomes final when `accept` clicks the control, as with a mouse click.

## States and edge cases

- **Disconnection on a page.** The page stays open with its focus, any repeat stops, an open wheel cancels and the on-screen keyboard closes with its text kept. The strip disappears when the device changes. `gamepad-controls` shows its one notice.
- **Disconnection while driving.** Pedals, steering and handbrake go to 0 in the same reading. `gamepad-controls` then opens the map, which stops the world. On bus duty the map cannot open, so the duty panel stays and works by keyboard.
- **Two pads.** Only the pad chosen by `gamepad-controls` is read. When another takes over, all its buttons start stale.
- **Pad and mouse together.** Both work. A mouse click moves the focus, and the next pad step starts from there. The strip follows the device rule of `gamepad-controls`.
- **A pad press with no focus.** If focus is outside the page or on the page's own box, the first direction focuses the first enabled control and does not move further.
- **Page with no controls.** Directions scroll it. B closes it.
- **Page that redraws while held.** The repeat continues from the control that has focus afterwards.
- **Map refused.** In custody, during travel or on duty, `toggle` refuses. Menu then does nothing, as M does.
- **Phone refused.** When `phone()` refuses, no page opens and D-pad up stays with the world.
- **Phone in a car.** Opening it latches the brake, as now. A bicycle stops at once. The pedals are ignored while it is open, and the car stops. Both triggers must be released before they work again.
- **Knocked down or out.** `Controls.permits` and the page owners decide what may open.
- **Slow frame.** The repeat never catches up. Ring and scroll movement use at most 0.084 s.
- **Several panels.** The framework's top panel receives the commands and the strip describes it.
- **Longer text.** Hint labels come from `localized-text-system` in English and French. The longest French strip decides whether it fits.
- **No vibration support, or a refused effect.** The setting is disabled, or the refusal is ignored.
- **Error in this item.** Each lease callback catches its own errors. After an error it releases all its leases, sets the pedals to 0, logs once and leaves the simple menu commands of `gamepad-controls` in place. An uncaught throw in `update` stops this feature and those that require it. `setup` must not throw, because one throw there stops every feature and the map.
- **Stop and restart.** Stopping releases the leases, gain, settings row, wheel handlers and source, removes the strip and keyboard, and is safe to do twice. After a restart every held button and stick must be released first. A test pulse that finishes late changes nothing.
- **Saving.** Only the vibration value is saved, by `settings-menu`. A missing or damaged value becomes 100%.
- **Walls, doors, floors, time, light, weather and season** change nothing in the menus. In vehicles they act through the driving code.

## Interfaces

Put code in `src/things/gamepad-support/`: `steps.ts` for stick steps, repeats and range sizes, `focus.ts` for the choice by position, `pedals.ts` for the curves, `hints.ts`, `keys.ts` for typing and `thing.ts` for setup. The first three are pure functions with no browser calls. Checks go in `tools/things/gamepad-support/` and `tests/gamepad-support.test.mjs`. No asset file is needed.

### Offered

```ts
type WheelHandlers = {open(): boolean, point(x: number, y: number, at: number): void, cancel(at: number): void}
interface PadSupport {
  wheel(owner: string, handlers: WheelHandlers): () => void
  hints(owner: string, page: string, list: readonly {button: number, label: string}[]): () => void
  route(): 'none'|'keyboard'|'wheel'|'page'|'vehicle'|'duty'|'body'
  subscribe(fn: (route: string) => void): () => void
}
```

`wheel` and `hints` throw on a second registration by the same owner and return a remover that may be called twice. A wheel handler that throws is removed and logged once.

### Needed from others

Four needed items are specs only today: `gamepad-controls`, `settings-menu`, `control-and-comfort-options` and `driving-controls-and-camera`. The feature host stops the whole game if `requires` names a feature that is not installed. So add an ID to `requires` only in the change that starts to use it.

`gamepad-controls` is not in this item's `deps` in the wishlist, although both specs rely on it. Its owner should build it first. **If it is absent**, the builder of this item builds its milestone 1 and 2 parts to that spec's exact interface, in `src/things/gamepad-controls/`. There must never be two pad readers.

| Owner | What this item uses | What is missing, and what to do |
| --- | --- | --- |
| `gamepad-controls` | `read`, `device`, `subscribe`, `takeMenus`, `takeVehicle`, `rumble`, `setRumbleGain`, `glyph`, `gamepadQA` | Four additions, listed below |
| `ui-framework`, built | `dispatch`, `subscribe`, panels, map | The map command path, `adjust` on the map, the ring movement, the focus outline, the phone's Back role and `textarea` support. This item adds them to `map.ts`, `thing.ts` and the styles |
| `physics-and-ragdoll`, built | `drive.speed` after its step | Nothing. Listed in `requires` for the order, from milestone 4 |
| `messaging-backend`, built | Its Write a message field | Nothing |
| `settings-menu` | `register` with a range, `value`, `subscribe` | None. The row uses `apply`, so that item stores the value |
| `control-and-comfort-options` | `look('stick')`, `label`, and its `glyph` provider | It holds the framework's only `glyph` provider, so give it the pad names and do not bind a second one |
| `driving-controls-and-camera` | `source('gamepad')` | Until it is built, use the interim mapping of pedals |
| `radio-station-wheel` | `command`, `point`, `read().state` | Its signatures are `command(name, device, at)` and `point(x, y, device)`, so the third value of `WheelHandlers.point` is not passed on. Only the radio part of milestone 7 waits for it. Its owner must confirm that `point` takes pixels from the wheel's middle |
| `held-item-wheel` | Nothing. It reads the pad itself | Its open state, through `wheel()`, for the route and hints |
| `pause-menu` | Its `previous` and `next` tab commands | It gives up its `takeMenus` lease when this item is installed |
| `full-map-screen` | Ring, pan and zoom | Until it is built, the ring only |

The four additions to `gamepad-controls`:

1. `holdLook(owner)` stops the right stick turning the camera until released. The held-item wheel needs it too.
2. `rumble` accepts `preview: true`, which may play while the world is paused. Its normal rule forbids rumble on the map, and Settings lives inside the map. Only the settings test may use it.
3. While `takeVehicle` has an owner and the player is in a car, on a bicycle or on bus duty, send no sprint, crouch, jump, item, throw, aim, primary, shoulder, distance, emote or previous and next item edges. Keep interact, phone and menu.
4. `takeMenus` calls its owner on every reading while a page is open, including pages where the world is running, such as the phone.

### Changes to existing code

- **`src/things/ui-framework/map.ts`.** Add `command(name, phase, data)` beside `keyboard`, and return it from `bindMap`. `keyboard` keeps its behaviour. Both use the same `point`, `cursor()` and `dropPin` lines.
- **`src/things/ui-framework/thing.ts`.** In `dispatch`, the map branch calls `campus.command` when no settings section used the command. Add the commands `swap`, `ring` with `point: [dx, dy]` in CSS pixels, and `scroll` with `value`. `settings-menu` plans `mapSubview(back, keys)` and `pause-menu` plans `mapPress` for the same job, so whichever is built first owns one shared path. Give the phone's Back choice its role and accept `textarea` in `navigate`, `adjust` and `accept`.
- **`src/map-settings.ts` and `src/things/audio-mix-and-priorities/menu.ts`.** `settingsCommand` and `Section.command` return nothing today. Make a section return true only when it used the command, and pass that value on.
- **`src/lift.ts` and `index.html`.** `#resume` and `#help` gain a place for the drawing beside each `kbd`. The accessible names do not change.
- **`src/controls.ts`.** Pedal fields applied after the length limit, shared with `gamepad-controls`.
- **`src/shift.ts`.** Return the panel node and its `command` from `shift(...)`. The key listener stays.
- **`src/main.ts`.** Add a `padSupportQA` getter to `walk`. The feature `Context` holds neither the duty nor `cycles`, so `main.ts` must also pass both to this item, for example through a WeakMap keyed by the city.

`dispatch` with `gamepad` has one caller today, `tools/things/audio-mix-and-priorities/preferences.mjs`, line 107. It drives an open settings section, which still receives the command first. These checks touch the changed code and must still pass: `check.mjs`, `map-check.mjs` and `panel-check.mjs` in `tools/things/ui-framework/`, `tests/ui-framework.test.mjs`, `tests/free-roam.test.mjs`, `tests/bus-duty.test.mjs` and `tests/cycle-ride.mjs`.
`interface-sound-set` plays its move sound for focus changes caused by a pad. A framework notice holds only `type`, `serial` and `snapshot` today, so the cause is a new field. Whichever item is built first adds it, and `navigate` and the new map path set it to `gamepad`.

### Test control

`walk.padSupportQA` exists only on a localhost `?qa` page. Milestone 1 delivers it with these parts, except where noted.

- `trace()` returns each command with its time, the route, the focused control and the ring position.
- `panel(name)` opens a framework panel through the normal `register` and `present`. `list` has 12 buttons in one column. `grid` has 9 buttons in 3 columns with the fifth disabled. `long` has 40 buttons. `field` has one text field and arrives in milestone 6. Each sets `initial` to its first control, because `paint` otherwise focuses the close button. Only the bumpers reach that button.
- `reach()` lists every enabled button and input with `tabIndex` 0 or more on the open page, and marks the ones that have had focus. It leaves out the links and the pins inside `#chart`.
- `car()` (milestone 5) finds the parked car nearest to the point F of `gamepad-controls`, leaving out traffic cars and cars that fail `drive.operable`. It stands the player 1.61 m to the side of the car's door, calls `drive.enter`, and runs one update so that `controls.reconcile` records the driver. `tools/things/physics-and-ragdoll/cars.mjs` enters a car in the same way. It returns the car and the clear straight distance ahead, and throws if no car is accepted or that distance is under 30 m.
- `impact(before, after, dt)` (milestone 4) sends one speed pair to the impact rule.
- `wheel()` (milestone 7) registers a test wheel that records its calls.

The pad itself comes from `walk.gamepadQA`: `connect`, `set`, `frames`, `advance`, `reset` and `trace`. `frames(n)` makes n readings 1/60 s apart without moving the world. It is the right clock for pages.

## Coverage

The item covers the one local player everywhere in both cities, wherever a page or vehicle can be used. It needs no list of places, and it makes no random choice.

| Wish | Where |
| --- | --- |
| Full play | Body actions come from `gamepad-controls`. Pedals, bicycles and bus duty are in milestone 5 |
| Menu navigation | Panels, phone and lift picker in milestone 1, map, weather and settings in milestone 2, typing in milestone 6 |
| Prompts that switch with the device | The world prompt is in `gamepad-controls`. The strip, Resume and help are in milestone 3 |
| Vibration with an intensity setting | Milestone 4 |
| Phone by stick | Milestone 1 |
| Map by stick | Milestone 2 |
| Wheels by stick | Milestone 7. The held-item wheel reads its own stick |

Later pages work without changes if they are framework panels, map child pages or settings sections. A page with its own keys must accept the framework commands.

## Art direction

Use the framework's tokens and add no new colours. Each page keeps its present focus outline, 3 px wide. Panels have gold, `#ffcf36`, inset by 3 px, and the pale phone has ink, `#192123`. The map and weather page have white, inset by 3 px on most controls and 1 px outside Resume and the list. The lift has white, 1 px outside.

The strip is one row on `--glass`, with an 8 px corner radius, 32 px high, 12 px padding at the sides and 18 px between hints. The text is Inter 600 at 14 px, in `#f6f4eb`. Each hint has the 22 px drawing from `gamepad-controls`, a 7 px gap and one word. The drawings show the position of a button, with no letters, colours or logos of a real controller maker.

The chart ring stays the framework's 12 px ring. It has no trail and no glow. The on-screen keyboard uses the framework's menu surface with keys of 44 px and 4 px gaps. The highlighted key has the gold outline of a panel button.

Nothing slides or fades. A pad step and its outline appear in the same frame. Nothing is drawn in the world or at reduced detail, so no reduced-detail comparison is needed.

It should look like the menus were always made for a pad, not like a console overlay on a web page.

## Milestones

```json
[
  {"title": "Move through the phone, panels and lift with a stick", "goal": "Take the menu lease, add stick steps, repeats, the re-centre rule, scrolling and a focus outline that always shows, so every phone page, framework panel and lift stop can be reached and used."},
  {"title": "Use the whole map, weather page and settings with a pad", "goal": "Add the map command path, focus by position, the smooth chart ring, pins, ranges and page steps, so a pad reaches every map control and can drop a pin and travel to it."},
  {"title": "Show button hints that follow the device", "goal": "Add the hint strip and switch the Resume and help prompts with the device in use, in English and French, without covering any control."},
  {"title": "Set the strength of vibration", "goal": "Add the Vibration range with a test pulse, apply it to every effect, and add an effect for vehicle impacts."},
  {"title": "Drive, cycle and run bus duty with a pad", "goal": "Add analog pedals, steering, handbrake, look and camera buttons for cars and bicycles, and focus movement for the bus-duty panel."},
  {"title": "Type with a pad", "goal": "Open an on-screen keyboard with French accents from any framework text field and send its text through the field's own rules."},
  {"title": "Point at wheels and finish the full pass", "goal": "Drive the radio wheel from D-pad left and the right stick, hold the camera for every wheel, and pass the full matrix, the time limit and the feel review."}
]
```

## Acceptance checks

None of these checks has been run, and the tools they name do not exist yet. Run them with `node tools/things/gamepad-support/check.mjs N OUT` for milestone N. The build computer has no controller, so every check uses the test pad.

**Common setup S.** Load `?qa` in a fresh browser context at 1440 × 900, scale 1, text 100%, English, with empty storage. Wait for `body.ready`, `walk.things.ready` and the fonts. Call `gamepadQA.reset()`, which stands the player at F in Waterloo Park, feet at (588.2, −2.1355, 172.3), and freezes the loop. Set `walk.waterloo.set({sky: 'Clear', minute: 720})`. The player view is the normal camera there. The wide view of the world stands at (595.2, 3.8645, 177.3) and looks at (588.2, −1.1355, 170.3). Pages are flat, so for a page the wide view is the whole 1440 × 900 window, and the normal view is the page at 1:1 around the outline.

1. **Milestone 1, one push and a hold, normal view.** At S open `panel('list')` with focus on button 1. Set the left stick to (0, 1) for 3 readings and centre it: focus is on button 2 and there is one command. Return to button 1 and hold (0, 1) for 63 readings, which is 1.05 s. Expect 8 commands, 1 + 7 repeats, and focus on button 9. Hold on until 2 s: focus stops on 12 and stays. Repeat all of this with D-pad down and require the same trace.
2. **Milestone 1, thresholds.** On `list`, set the stick to (0, 0.54): no command. At 0.55 there is one. Lower it to 0.36 and raise it to 0.60 within 0.40 s: no second push. Lower it to 0.35 and raise it to 0.60: one more. Set (0.60, 0.70) while Down is held: the direction stays Down, because 0.70 is larger. Set (0.80, 0.60): the ratio is 1.33, above 1.25, so one Right is sent. In `grid`, Right from button 4 goes to 6, because 5 is disabled.
3. **Milestone 1, phone, wide view.** At S press D-pad up and release it. The phone opens in that reading with one outlined control. Using only the stick, A, B and the bumpers, open each enabled app that is a phone page, and return with B: the home page is back and the phone is still open. Map and Weather leave the phone for the map: B closes the map, and the phone is opened again. `reach()` marks every enabled control of the first page. B on the first page closes the phone, and the player has not moved. Record the whole window.
4. **Milestone 1, edge case of a held stick and a lost pad.** Hold the left stick at (0, −1) so the player runs, and press D-pad up. The phone opens and no direction is sent for 60 readings. Centre the stick and push again: one step. Close the phone, open `panel('long')` and hold Down. Call `disconnect()` during the hold: the repeat stops, the panel stays open, and the Down key then moves one step. Click a button with the mouse, reconnect and push once: the outline is visible on the next control.
5. **Milestone 2, map list, wide view.** At S press Menu. Focus is on Resume. Push Down once: focus goes to destination 1, the nearest below. Push Down 9 times: destination 10. Push Down again: Time & weather. Then use directions, X and bumpers until `reach()` marks every enabled button and input of the map and, after A on Time & weather, of the weather page. Do the same on the captions page, reached with A on `#cc-open` beside Resume, including its sound-mix rows. No link and no pin inside the chart receives focus.
6. **Milestone 2, chart ring, normal view.** With the chart focused through X, the chart side is 774 px and the ring is at 0.5, 0.5. Set the stick to (0.595, 0) for 60 readings: the ring moves 171 px and reaches 0.5 + 171 / 774 = 0.721 ± 0.005. Reopen the map and set (0.95, 0) for 30 readings: 360 px, to 0.965 ± 0.010. One D-pad press moves 10 px, which is 0.0129 and 38.1 m. Reopen the map, so that the ring is back in the middle at world (95.8, 30.5), and press D-pad right 13 times and down 4 times. The ring is then at about (591.1, 182.9), 11 m from F in Waterloo Park. Press A and wait for `#depart` to show: one pin appears. X goes to `#depart`. The player has not travelled. Press A: travel starts once.
7. **Milestone 2, edge case of the clock slider.** On the weather page focus `#timeOfDay` at 720. One D-pad right gives 721. Return to 720 and hold Right for 117 readings, which is 1.95 s. The steps are 1 at the press, 5 × 1 from 0.40 to 0.80, 10 × 5 from 0.90 to 1.80 and 1 × 30 at 1.90, so 1 + 5 + 50 + 30 = 86 and the value is 806. Up and Down leave the slider. Then open the captions page and change and restore one switch, `#cc-scale` and one sound-mix range: each saves once, when the direction is released. After `settings-menu` is built, repeat this with one row of each kind there.
8. **Milestone 3, strip on the map, wide view.** At S open the map with Menu. The strip reads Select, Close and Chart in that order, 32 px high, inside the 63 px band under the chart, and its box touches no other visible control. Press X: Drop pin, Close and Places. Drop a pin at the place of check 6 and wait for `#depart`: the last hint reads Travel. Close the map and open the phone: Select and Close, and after opening an app Select and Back.
9. **Milestone 3, prompts and the device, normal view.** With the map closed, compare close pictures of the help line for `gamepad` and `keyboard`. With the map open, do the same for Resume and the strip. Send `gamepadQA.mouse(9, 0)` after 0.60 s without pad input: the strip is gone and Resume shows Esc on the next frame. Press D-pad down: they return. Nothing else on the page moves by more than 0.5 px.
10. **Milestone 3, edge case of space and language.** Repeat check 8 at 960 × 540, 480 × 320 and 320 × 480, in English and French, with text at 100% and 200%. At 960 × 540 the band is 0.07 × 540 = 38 px, so the strip may show only if it touches nothing. In every case the strip is either complete and clear of all controls or fully hidden, and, once `settings-menu` exists, its Controls page lists the same hints.
11. **Milestone 4, the setting, normal view.** In Settings, Controls, focus Vibration at 100%. Press Left 6 times and release: 40%, and one test pulse for each release at the value shown. The last has strong 0.24 and weak 0.16 for 200 ms. Hold Left until the value is 0%: it reads Off and makes no call. Set 50% and return to play. `gamepadQA.land('hard')` gives strong 0.35 and weak 0.20 for 260 ms. Reload: the value is still 50%.
12. **Milestone 4, impacts, wide view.** Stand at the world's wide view with the value at 100%. Send `impact(10, 9.2, 1/60)`: e = 0.8 − 0.233 = 0.567, so no effect. Send `impact(10, 8.96, 1/60)`: e = 1.04 − 0.233 = 0.807, strong 0.317 and 116 ms. Send `impact(12, 2.7667, 1/60)`: e = 9.0, strong 1.0, weak 0.5 and 280 ms. Send `impact(20, 18.832, 0.084)`: the strongest braking takes 13.91 × 0.084 = 1.168 m/s, so e = 1.168 − 1.176 = −0.008 and there is no effect. The picture does not change.
13. **Milestone 4, edge case of no vibration.** Connect a test pad with no actuator. The row is disabled with its note, the saved value stays 50% and a landing raises no error. Make the actuator reject once: play goes on and nothing is logged twice.
14. **Milestone 5, pedals, normal view.** Call `car()`. From rest hold RT at 0.535 for 1 s of `advance` and note the recorded pedal and the speed. Reload, call `car()` again and repeat with RT at 1. The pedals are 0.500 ± 0.005 and 1, and the first speed is above 0 and below the second. Add a full stick to RT at 1: the throttle stays 1 and the steering reaches 1. Hold RT until 5 m/s, then hold LT: the speed falls to 0 and then becomes negative with one press. With `driving-controls-and-camera` installed, also require brake 1 above 0.5 m/s and throttle −1 below it.
15. **Milestone 5, steering and handbrake, wide view.** Move the camera 14 m behind and 8 m above the car. At 5 m/s hold the stick at (0.595, 0) for 1 s. The recorded steer input is 0.379 ± 0.005. (0.24, 0) gives 0 and (0, −1) gives 0 for both steer and throttle. Press RB: the car brakes, and today's latch holds until it stops. Press Y at rest: the player gets out once.
16. **Milestone 5, edge cases of the phone, a lost pad and duty.** Hold RT and press D-pad up: the car stops by itself. Close the phone with RT still held: no throttle until RT is released and pressed. Hold RT and call `disconnect()`: the throttle is 0 in that reading and the map opens. Reach and rent a bicycle as `tests/cycle-ride.mjs` does, mount it with Y, ride for 5 s with RT and the stick, then press Y to stop and Y again to get off or be returned to the stand. For duty, load `?shift=1&qa` without `gamepadQA.reset()`, because a frozen loop makes the panel refuse every command. Call `gamepadQA.connect()` and `walk.freeze(false)`, and wait on the state of the panel. With only directions, A and View, open the doors and serve Ren through talk, offer, present and board, then change the camera. Each press runs one panel command.
17. **Milestone 6, typing, normal view.** Open `panel('field')` and press A. Type "Café 12" with the stick, A, Accents and Y. The field holds exactly that text after each letter. X twice leaves "Café ". Done closes the keyboard and focus is on the field with the text kept. Then use the real field: accept Nora's offer as `tools/things/messaging-backend/check.mjs` does, open Messages, Conversations, Nora and Write a message with the pad, type "ok", press Done and send it. One message with that text is sent.
18. **Milestone 6, wide view and edge cases.** At 1440 × 900 the grid is 476 px wide, and every key is at least 44 × 44 px. At 320 × 480 the rows have five keys, are 236 px wide, and all nine rows (428 px) and the text line stay on the screen. Press a physical letter: it is typed and the grid closes. Disconnect while typing: the text stays. A field with a limit of 5 characters keeps 5.
19. **Milestone 7, wheel, normal and wide view.** Register `wheel()`, open it and set the right stick to (0, −0.49): no point. At (0, −0.50): one point 96 px straight up. Centre the stick: the highlight stays. The camera yaw does not change in either world view while the wheel is open, and it turns again afterwards. If `radio-station-wheel` is built, press D-pad left for 150 ms in a car with radio: the next station. Hold it for 600 ms, point and release: that station is tuned once.
20. **Milestone 7, edge case of cancelling.** With the radio or test wheel held open, press B: one `cancel`, and the release of the hold does nothing. Repeat with `disconnect()` and with a page that loses focus. Stop and restart the features with the wheel open and buttons held: nothing fires until each button has been released, and no strip, lease or pedal value is left behind. Force an error in the menu callback: D-pad, A and B still work through the simple commands of `gamepad-controls`.
21. **Milestone 7, time limit.** On Ralph, at S, take 600 readings with the `long` panel open and Down held, and 600 with the chart ring moving. Time this item's own callback with `performance.now()` around it. Report the median and the 95th percentile over blocks of 20 readings, because one call is shorter than the clock can show. The limits are 0.05 ms and 0.20 ms for each reading, chosen and not yet measured. Then compare the median frame time of play at F with the item running and stopped, in the same session. The difference is at most 0.10 ms, and draw calls are equal.
22. **Milestone 7, full pass and feel.** Repeat checks 1, 3, 5, 6, 8, 11, 14 and 17 in English and French. Pass all the existing checks named under Interfaces. A person with a real standard pad then plays for 20 minutes and judges the values marked chosen: the 0.55 and 0.35 thresholds, the 0.40 s and 0.10 s repeats, the ring and scroll speeds, the pedal and steering curves and the vibration strengths. The build computer has no pad, so this part stays open until someone does it, and the report must say so.

## Out of scope

- Reading the pad, body actions, the device choice, button drawings, aim help and rumble for landings and hits belong to `gamepad-controls`.
- Changing buttons, stick speed and inversion belong to `control-and-comfort-options`.
- What pedals do to a car, recentring and camera views belong to `driving-controls-and-camera` and `vehicle-handling-physics`. Bicycle physics belongs to `bicycle-riding`.
- The look, times and choices of the wheels belong to `held-item-wheel` and `radio-station-wheel`. An emote wheel belongs to its own item.
- Map zoom, pan and layers belong to `full-map-screen` and `map-search-and-layers`. The tabs belong to `pause-menu`.
- Spoken menus belong to `screen-reader-menus`, and move sounds to `interface-sound-set`.
- Steering wheels, flight sticks, motion sensors, touchpads, adaptive triggers, and pads outside the standard mapping.
- A second local player.
