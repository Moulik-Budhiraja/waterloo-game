# Screen reader and keyboard-only menus

## Summary

A player who cannot see the screen, or who cannot use a mouse, can open and use every menu in Waterloo Walk, including the map, the phone, the laptop and the lift. Every control has a spoken name, a role, its current value and, when it is disabled, a reason. Keyboard focus is always somewhere useful, and results that used to appear only as brief text are reported to screen readers. Players without a screen reader can turn on menu narration, which reads the focused control aloud with the browser's own voice. Narration is off by default and has its own speed, pitch, volume, detail and voice. The menus keep their present appearance, and this item changes no game rule.

## References

This spec was written on 24 December 2026 on a computer that cannot run the game or play video. No footage was timed and no acceptance check was run for it. Statements about today's game come from reading its code. Narration timings are marked chosen.

- [Game Accessibility Guidelines, full list](https://gameaccessibilityguidelines.com/full-list/), undated. It asks games to "Ensure screen reader support, including menus & installers". Take this as the goal of the item.
- [Xbox Accessibility Guideline 106, archived page](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/106), updated 2 December 2026, and the [current page on screen narration](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-106-screen-narration), undated. Take the reading order of name, role, value and position. Also take interruption when focus moves, adjustable speed and pitch, and silence for decoration.
- [ARIA keyboard interface guide](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), undated. Take Tab between groups, arrows inside a group, and the difference between focus and selection. The [modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), undated, supports a wrapping Tab order, Escape to close, and focus returning to the opener.
- [WCAG 4.1.3, status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), updated 4 October 2026. Take the rule that a result must reach a screen reader without moving focus.
- [WCAG 2.1.4, character key shortcuts](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), updated 4 October 2026. A shortcut made of one letter needs a way to turn it off or change it.
- [MDN on the application role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/application_role), 20 November 2026. The role passes keys to the page, and it belongs on the smallest possible element.
- [MDN on SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis), 27 May 2025, and on [speech rate](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance/rate), 26 June 2023. The rate runs from 0.1 to 10 with a normal value of 1, and an engine may limit it further.
- [Chromium notice about speech without a user action](https://groups.google.com/a/chromium.org/g/blink-dev/c/WsnBm53M4Pc). From Chrome 71, speech fails with `not-allowed` until the player has pressed a key or clicked.
- [A developer guide to speechSynthesis](https://textintoaudio.com/speechsynthesis-developer-guide), reviewed 22 December 2026. It reports that network voices stop after about 15 seconds, that the voice list may start empty, and that network voices send the text away from the computer. This is a secondary source, so the design below protects against each problem without depending on the exact number.
- [Chromium issue 40720649](https://issues.chromium.org/issues/40720649) and [Read Aloud change 540](https://github.com/Read-Aloud/read-aloud/pull/540), read through search results. Speech requested immediately after a cancel can be lost, and Chromium without a window can have no voices. Take the need for a pause after cancelling and for a simulated voice in automated checks.
- [The Last of Us Part II accessibility page](https://www.playstation.com/en-us/games/the-last-of-us-part-ii/accessibility/), undated. Take spoken on-screen text with its own volume.
- [Forza Motorsport accessibility](https://support.forza.net/hc/en-us/articles/46524064744851-Forza-Motorsport-Accessibility-Support), read only as a search result because the page refused to open. It describes narration of the first item on arrival and then of each highlighted option, with speed, pitch, volume and voice settings.
- [An article about a community mod for GTA V](https://uppercutcrit.com/grand-theft-accessibility-a-mod-to-make-gta-v-blind-friendly/) reports that the original game has no menu narration. This item therefore aims beyond the usual benchmark.
- The [interface framework](ui-framework.md) and the [settings menu](settings-menu.md) are the two dependencies. The framework spec recorded this game on 19 December 2026 at 25 samples per second. It counted zero added samples when a menu opened, and six intervals of 40 ms, 240 ms in total, for the phone pickup. This item must not add to either.
- Current behaviour comes from [the framework](../../src/things/ui-framework/thing.ts), [its panels](../../src/things/ui-framework/panels.ts), [its map focus](../../src/things/ui-framework/map.ts), [phone pages](../../src/connections.ts), [device services](../../src/device-services.ts), [the lift](../../src/lift.ts), [the map](../../src/hud.ts), [the duty panel](../../src/shift.ts), [cycle buttons](../../src/cycles.ts) and [caption placement](../../src/things/subtitles-and-captions/band.ts).

## Player experience

I am standing on the path at Arts Quad. I press N and a voice says "Narration on. Press N to turn it off." I press P. The phone comes up at its usual speed, and the voice tells me that this is the phone home page, how much money I have and how many choices there are.

I press Tab and the arrow keys. Each choice is read as I reach it: "Find work, button, 1 of 12." If I move on quickly, the voice drops the old choice and reads the new one. I never wait for it. I press Enter. The next page has a title and some text, and both are read before I choose. If a page changes under me, my place is kept.

I put away the phone and press M. Focus starts on Resume, as today, and the voice says that this is the map. I move to the list of destinations and press Enter on one, or move to the map itself and use the arrows. When I stop moving, I hear how far the point is from me, in which direction, and what is near it. When I travel, I hear that travel has started and then where I arrived.

If I use my own screen reader, I leave narration off. The same names, roles and results reach my screen reader, and nothing is spoken twice by the game. If I can see but cannot use a mouse, I hear nothing new. I can simply reach every control, see the outline around it and never lose my place.

A good version is brief, immediate and predictable. A bad version talks over itself, repeats the clock, reads icons, or goes silent just after I have pressed something.

## Behaviour and numbers

### What must be reachable

A menu is any surface in this table. The list was made from the code. Every row except Settings is the required coverage for milestones 1 and 2.

| Surface | State today, from the code | Required change |
|---|---|---|
| Scene | `#scene` can be focused and has a long label but no role. | Add `role="application"`, so that movement keys reach the game under a screen reader. |
| Play buttons | The browser's own Tab order reaches them. | Keep the order. Give each one a name and a state. |
| Map | Focus starts on Resume and wraps through every control. The ten chart pins leave the Tab order because the destinations list repeats them. | Name the destinations group, and describe the point under the map cursor. |
| Time and weather | It is a page inside the map. The time already has a spoken clock value, each sky has `aria-pressed`, and both groups have names. | Keep these. Check them with the audit. |
| Travel in progress | The overlay becomes inert, focus is lost and nothing is announced. | Announce start, arrival, cancellation and failure. |
| Phone | Every page focuses the panel. A redraw loses the player's place. | Keep focus on a redraw. Link the body text to the dialog. |
| Laptop and Dana Porter computer | They use the same panel as the phone. | Make the same changes, with the device named in the title. |
| Resident conversation and custody pages | They use the same panel. | Make the same changes. Never announce a countdown. |
| Lift | Stops have names and a current mark. Choosing a stop moves the player at once, with no ride. | Announce the new floor. |
| Framework panels | Labels hide the detail text and the shortcut. A redraw already keeps focus, and errors already use an `output` status. | Include the detail, and add a tab list around tabs. |
| CC and Audio pages | They open today from `#cc-open`, inside the map. | Check them and narrate them. Do not rebuild them. |
| Settings | Not built. Its [spec](settings-menu.md) supplies roles and keys. | From milestone 3, check it and narrate it. |
| Depot desk button | It is `dutyButton` in `src/main.ts`, with key J. | Give it a name and a state. |
| Duty panel, with `?shift` | It has no name. Its buttons are rebuilt when the set of commands changes, and its text contains the clock. | Make it a named region, keep focus, and announce changed messages only. |
| Cycle buttons | Every click drops focus to the page body. | After keyboard use, return focus to `#scene`. |

### Names, roles and descriptions

1. Put `role="application"` on `#scene` and on the map canvas `#full` only. Do not put it on any panel, because a screen reader user needs the normal reading commands there.
2. Keep the `strong` element and the ID of `#phone-heading`, because many existing tools select them. Add `role="heading"` and `aria-level="2"`.
3. The title of the phone home page is only an amount of money today. Keep the visible title. Add a hidden label outside the panel, with the ID `srm-client` and the text "Phone home", and set the panel's `aria-labelledby` to `srm-client phone-heading` on that page only. Laptop and Computer titles already name the device. Fill the label through the localized text service, as every hidden name here must be.
4. Give the body paragraph the ID `srm-body`, and point the panel's `aria-describedby` at it when it has text. Remove the attribute when it is empty, and in `city.close()`, which already removes `aria-labelledby`.
5. Give each list of choices `role="group"` and the page title as its name. The destinations `nav` takes the name "Destinations". The skies and weather groups already have names.
6. A choice with the class `risk` gets the description "This has consequences." This is chosen because the red colour is the only warning today, and a general sentence does not reveal more than the colour does.
7. A framework control's name is its label followed by its detail. Its value goes in `aria-valuetext`, its pressed state in `aria-pressed` or `aria-checked`, and a disabled reason in `aria-description`. The shortcut goes in `aria-keyshortcuts`, not in the name.
8. When adjacent framework items have the type `tab`, wrap them in one element with `role="tablist"`. No code in `src` uses that type today, so no present page changes.
9. Mark icons, repeated shortcut glyphs, battery art and the drawn map pin with `aria-hidden="true"`. Do not hide a glyph that is the only name of a control.

### Keyboard rules

These rules extend the framework's and do not replace any existing key.

| Key | Where | Result |
|---|---|---|
| Tab, Shift+Tab | Every blocking menu | Moves to the next or previous enabled control and wraps, as today |
| Arrows | Lists and grids | Moves as today |
| Home, End | Lists and grids outside a text field or range | Moves to the first or last enabled choice. On the chart, Home still centres the cursor. |
| Enter, Space | A focused control | Activates it once |
| Escape | Every blocking menu | As today: it closes the phone, the lift and the whole map, including from the weather page. On the CC and Audio pages it goes back one page. |
| F6, Shift+F6 | A panel with at least two focus groups | Moves to the next or previous group and wraps |
| N | Anywhere outside a text field | Turns narration on or off |
| R | A blocking menu with narration on | Repeats the current control |
| Shift+R | A blocking menu with narration on | Reads the page from its title |
| Control alone | Narration is speaking | Stops the current speech |

N and F6 are not used by the game's code today, and no menu uses Control alone. R mounts a cycle in play and is a command on duty, so its narration meaning exists only inside blocking menus. If a framework item in the open panel has its own binding to R, the item wins. The Settings row "Narration shortcut" turns N off, which satisfies WCAG 2.1.4. The later `control-and-comfort-options` item may move the keys.

A disabled control is skipped by Tab and arrows, as both dependencies require. It must still be discoverable. The page introduction ends with "2 unavailable" when two controls are disabled, and Shift+R reads each disabled control with its reason. In a screen reader the control stays in the normal reading order.

### Focus rules

Apply the first rule that matches.

1. If the same page is drawn again, focus the control with the same `data-control` value. If it has gone or is disabled, use the enabled choice now at the old index, then the next, then the previous one, then Close. Framework panels already do this. The phone does not, because `show()` replaces its children first. It must record the page, the focused `data-control` and the index before it does so. A `data-control` value is English text that can contain a count, which is why the index is needed.
2. If a different page opens, focus the panel, as today.
3. If the panel already had focus, focusing it again produces no browser event. In that case send the title and body to the status line, so that a page chosen with a digit key is not silent.
4. If a panel closes, focus the element that opened it. If that element is gone, hidden, inert or `body`, focus `#scene`. The map and the lift always focus `#scene`, as today.
5. While travel makes the overlay inert, focus the status element described below, which has `tabindex="-1"` for this purpose. `#scene` cannot take focus then, because opening the map makes it inert until the map closes. Do not remove that, or clicks would reach the game. On cancellation or a loading error focus Resume, on a rejected landing focus Clear pin, and on arrival focus `#scene`, all as today.

"The same page" means that the `data-page` value before and after the redraw is equal. That value is the English title unless a page gives its own ID. Give an ID to every page whose title holds a changing value, such as a courier heading or a resident's page. No click or key may leave `document.activeElement` on `body` for more than one animation frame. That limit is chosen because a rebuilt page needs one frame to receive focus.

### Status line

Create one visually hidden `span` with `role="status"`, `aria-live="polite"` and `data-ui-live`. It must be a `span`, because the phone's page layout moves `p`, `div` and `strong` children, and `panels.ts` finds its own error line by looking for `output`.

At the moment of each write, put the element in the innermost open dialog: the CC, Audio or Settings page, then `#overlay`, `#phonePanel`, the framework panel or `#lift`. If none is open, or during travel, put it in `body`. The caption log is not a full model for this, because it never moves into the map. Opening a menu makes every other child of `body` inert, so the three loops that do this must skip `[data-ui-live]`. They are the open event in `ui-framework/map.ts`, and `changed('open')` and `surface()` in `ui-framework/thing.ts`. The phone calls `replaceChildren()` on every page, so the element must be put back by the next write.

Write a new message by clearing the text and setting it 50 ms later. The delay is chosen so that two equal messages are both reported.

| Event | English text | Repeats |
|---|---|---|
| Travel starts | "Travelling to {place}" | Once for each travel |
| Travel arrives | "Arrived at {place}" | Once for each travel |
| Travel is cancelled | "Travel cancelled" | Once for each travel |
| Landing is rejected, or loading fails | The visible text, such as "Landing no longer clear" or "Travel unavailable. Try again." | Once for each travel |
| Lift stop chosen | "{building}, floor {name}" | Once for each change of floor or building |
| Map cursor rests | "{distance} {direction}. Nearest: {place}, {distance}" | Once after each cursor key, or when the chart gets keyboard focus |
| Action result | The text given to `notify()` | Once for each call |
| Duty message changes | The new message only | Once for each change |
| Page changes with no focus change | Title and body | Once for each page |

`main.ts` reports a loading error to the map as `cancel`, the same kind as a real cancellation. Do not say "Travel cancelled" for it. No key cancels travel today: every key is swallowed until it ends, and only the game's activity service can cancel it. `#pinTravel` is already a polite live region, so do not repeat what it says about a dropped pin.

An action result is announced if a menu is open, or if the action itself closed the menu no more than 4 seconds of real time before. Four seconds is chosen to match the time for which `notify()` keeps its text. That time is game time and stops while the game is paused, so it cannot be used as the measure. Some actions call `notify()` before they close the menu, such as Put down satchel. Write their message after the close, or it is lost with the panel. Outside this window the text belongs to play and is not announced.

Never announce a clock tick, battery level, weather refresh, custody countdown, signal change or minimap movement. A player can read any of these with Shift+R or with their own screen reader.

### Map cursor

The chart covers 2,949 m in both directions. Read this and the centre from `hud.mapProjection`, which holds `east` 95.76, `south` 30.51 and `width` 2949, and read the player's position from `hud.mapPose`. With fractions u and v from 0 to 1 across the square chart, the point is:

- x = 95.76 + (u − 0.5) × 2949
- z = 30.51 + (v − 0.5) × 2949

Z increases to the south. One arrow press moves 1 CSS pixel and Shift moves 10, as today, so a press covers 2949 / S metres for a chart S pixels wide. A held arrow moves once, because the map ignores repeated key events. At 960 by 540 the style sheet makes the chart 0.72 × 540 = 388.8 pixels wide, so a press covers 7.585 m, or 75.85 m with Shift.

Wait until 300 ms after the last cursor key, then announce once. This delay is chosen so that quick separate presses give one message, and it still feels like an answer to stopping. How fast real players press has not been measured. Direction is one of eight, each covering 45 degrees and centred on its compass point. A distance below 5 m reads "At your position". From 5 m to below 100 m, round to 1 m. From 100 m to below 1,000 m, round to 10 m. From 1,000 m, round to 0.1 km. The longest possible distance is the diagonal, 2949 × √2 = 4,170.5 m, which reads "4.2 kilometres". These steps are chosen because a finer number does not help the player to choose a point.

The nearest place is the closest of the destinations in the Fast travel list. If two are equally close, use the one earlier in the list. After Home at Arts Quad the point is (95.76, 30.51) and the player is at (57.8, 58.1). The point is 37.96 m east and 27.59 m north. The distance is √(37.96² + 27.59²) = 46.93 m and the bearing is 54.0 degrees, so the line is "47 metres north-east. Nearest: Arts Quad, 47 metres."

### Narration

Narration is a second route for players who do not use a screen reader. It reads the same accessible names from the page and speaks them with `speechSynthesis`. It writes nothing into the page, so a player's own screen reader never hears narration text as a live message. The two voices would still overlap, and the Settings note says so: "Leave this off if you use a screen reader."

These rows are registered in the Accessibility section of Settings. The settings menu is not built yet, so milestone 3 needs its first milestone to be finished.

| Row | ID | Values | Default |
|---|---|---|---|
| Menu narration | `screen-reader-menus.narration` | On or off | Off |
| Narration speed | `screen-reader-menus.rate` | 50 to 300 percent, step 25 | 100 |
| Narration pitch | `screen-reader-menus.pitch` | 50 to 150 percent, step 10 | 100 |
| Narration volume | `screen-reader-menus.volume` | 10 to 100 percent, step 10 | 100 |
| Narration detail | `screen-reader-menus.detail` | Full or Short | Full |
| Narration shortcut | `screen-reader-menus.shortcut` | On or off | On |
| Voice | `screen-reader-menus.voice` | A page listing voices | Automatic |

This feature stores the seven values itself, in one device record with the ID `screen-reader-menus`, version 1. Its fields are `narration`, `rate`, `pitch`, `volume`, `detail`, `shortcut` and `voice`. Settings can store a value for an owner, but it gives that owner no way to change it, so the N key could not turn narration on. Each row therefore uses the `source` form of the settings contract, with `read`, `commit`, `subscribe` and `record`, and the registration passes a `write` function so that Undo and Restore defaults work. N calls the same `commit`. Voice is a row of type `page`, which holds no value in Settings. Accept a saved voice name of at most 512 characters, which is a chosen limit, and use Automatic for anything longer.

All ranges are chosen. A speed of 300 percent serves experienced listeners, and engines may limit higher values. A volume of 0 is not offered because the toggle already gives silence. Divide each percentage by 100 for the browser. Changing speed, pitch, volume or voice reads the row again with the new value, and that reading is the preview.

**What is said.** In Full detail the order is name, role, value or state, reason, position. Examples are "Find work, button, 1 of 12" and "Master volume, slider, 80 percent, 1 of 7". Short detail leaves out the role of plain buttons, the position and hints. It keeps the role of every other control, because a slider and a button need different keys. A new page reads its title, its body, the number of choices and the number unavailable. If a specific control received focus, that control follows. A hint such as "Use the arrow keys to change this" is read once for each kind of control in a session.

**When it is said.**

| Event | Wait | Effect on current speech |
|---|---|---|
| Focus moves or a page opens | 40 ms after the last such event | Interrupts it |
| A range or value changes | 200 ms after the last change | Interrupts it |
| A command fails | 0 ms | Interrupts it |
| A status line message | 0 ms | Waits for it to finish |

The 40 ms wait is chosen because a page opening and its focus change arrive as two events and must become one sentence. It equals one sample of the framework recording, so it is not visible as a delay. The 200 ms wait is chosen so that a held slider key reads only the final value. At most 3 status messages wait. A newer message with the same key replaces the older one. If a fourth key arrives, drop the oldest. Three is chosen because a longer queue would describe events that are already over.

**Safe lengths.** Divide text at sentence ends, then commas, then spaces. A piece has at most min(180, 180 × rate) characters. With an assumed 15 characters per second at normal speed, the time is characters / (15 × rate):

| Rate | Longest piece | Estimated time |
|---|---|---|
| 0.5 | 90 characters | 90 / 7.5 = 12 s |
| 1 | 180 characters | 180 / 15 = 12 s |
| 3 | 180 characters | 180 / 45 = 4 s |

Each is below the reported cutoff of 15 seconds. The value 15 characters per second is chosen as an ordinary speaking speed and must be compared with a real voice. A piece that has not ended after 3 × its estimated time + 2 s is treated as lost. For 180 characters at normal speed this is 3 × 12 + 2 = 38 s.

**Cancelling.** Call `cancel()` only when the engine reports that it is speaking or has pending speech. Request the next piece in a later task. Every sentence has a generation number, and a callback with an old number is ignored.

**Voices.** Automatic uses the first local voice that matches the game's full locale, then a local voice with the same language, then the default local voice. A network voice is used only if the player chooses it. Its name on the Voice page ends with "online, sends text to its provider". For text in another language inside a sentence, split it into pieces and use a voice for that language if a local one exists.

**Privacy.** A text field reads its label and its value. A password field reads its label and the number of characters. Typed characters are never narrated one at a time. The phone shell decides what is visible on a locked or revoked device, and narration reads only the names that remain after that decision.

**Game sound.** Speech does not pass through the game's mixer, and that mixer has no way today to lower game sound for outside speech. Leave game levels unchanged. The player has a separate narration volume and the existing Audio settings. Narration does not repeat resident speech or captions.

### Timeline of one action

The player has narration on and presses P in play.

1. At 0 ms the framework accepts P, opens the phone and focuses the panel in the same task, as today.
2. The `open` and `focus` events arrive and restart the 40 ms wait.
3. At 40 ms the page is read from its final content, and the sentence is made.
4. If speech is active it is cancelled, and the new piece is requested in the next task. The request is made no later than 80 ms after the key. The voice engine then adds its own delay, which this item cannot control.
5. The pickup continues for its 240 ms and is never delayed by speech.
6. If the player presses P again at any time, the phone closes at once. Its unfinished sentence is cancelled, and nothing is read except a waiting action result.

## States and edge cases

**Engine states.** The states are `off`, `waiting`, `idle`, `speaking` and `unavailable`. Turning narration on enters `waiting` until a voice is known, then `idle`. Failure enters `unavailable`. Turning it off cancels speech, clears the queue and enters `off` from any state.

- **No voices yet.** Read the voice list at once, listen for `voiceschanged`, and read the list again every 250 ms for at most 2,000 ms. The limit is chosen because a longer silence looks broken. Then show "No voice is available on this computer" in the row. Keep the toggle on, and recover if a voice appears later.
- **Speech does not start.** If a piece has no `start` event after 2,000 ms, cancel it and try once more. If the second attempt fails, enter `unavailable` and show the reason. The next change to the toggle or voice tries again.
- **Speech is not allowed.** After a reload the saved setting may be on before the player has pressed anything. Hold only the newest sentence until the first key or pointer press.
- **Voice removed.** If the saved voice is missing, use Automatic, keep the saved choice and say so on the Voice page.
- **Browser has no speech support.** Show the toggle disabled with "This browser has no speech". Roles, focus and the status line still work.
- **Page hidden or closed.** Cancel speech and clear the queue. On return say nothing until the next focus change or R.
- **Storage refused.** Every value works for the session. Settings shows its own "not saved" message, because each row names our record. The Voice page says the same.
- **Late results.** A voice callback or travel result that belongs to a replaced page or travel is ignored. Compare its generation number. A lift stop is chosen at once and has no late result.
- **Life loaded or restarted.** Clear the queue and pending results. Device settings do not change, because they are not part of a life.
- **Language changed.** Read the current control once in the new language. Choose the automatic voice again. Clear waiting messages in the old language.
- **Held key.** The framework already ignores repeats in panels and on the map. N, R and F6 also act once for each press.
- **Text entry.** N and R type letters in a text field. A range input is not a text field, so N, R and Control work there. Never act while an input method is composing.
- **Shortcut with other modifiers.** N, R and F6 with Control, Alt or Meta are ignored and stay with the browser. Control stops speech on its key press alone and is not consumed, so copy and paste still work.
- **Two menus at once.** The framework allows one blocking owner. Narration follows `read().owner` and ignores focus elsewhere.
- **Arrested while a menu is open.** The custody page interrupts the old sentence. Its text is read once. Each second changes only the paragraph, and that change is not announced.
- **Feature failure.** An error that leaves `setup` stops every feature and the map, because the feature host treats it as a failed start. Put the whole body of `setup` inside a catch. On an error, remove this feature's changes, log one warning, offer the interface below with functions that do nothing, and leave the menus as they are today. An error in `update` releases only this feature and the features that require it.

**When two rules could apply.** An error comes before a new page, a new page before a value, and a value before a status message. The explicit R command comes before all of them. If the visible label and an accessible name disagree, the visible label is correct and the name must be fixed.

## Interfaces

### Files

Code goes in `src/things/screen-reader-menus/`. Use `thing.ts` for setup, `names.ts` for reading the page, `status.ts` for the status line, `speech.ts` for the engine and `keys.ts` for shortcuts. Tools go in `tools/things/screen-reader-menus/`, and the test is `tests/screen-reader-menus.test.mjs`. Only `speech.ts` may use the browser's speech functions.

### Offered to other items

```ts
interface ScreenReaderMenus {
 announce(text:Line,options?:{key?:string}):void
 describe(node:HTMLElement):Spoken
 group(node:HTMLElement,name:Line):()=>void
 state():{narration:boolean,engine:'off'|'waiting'|'idle'|'speaking'|'unavailable',reason:string}
 subscribe(fn:()=>void):()=>void
}
interface Spoken {name:string,role:string,value:string,reason:string,position?:[number,number],lang:string}
```

`announce` writes one status message and offers it to narration. `describe` is a pure read. `group` marks a focus group and returns its removal. A caller never sends text directly to the voice.

The feature requires `save-state`, `ui-framework` and `localized-text-system`, and from milestone 3 also `settings-menu`. Run each `subscribe` listener inside its own catch, so that one bad listener cannot stop the others.

### Needed from existing files

| File | Change |
|---|---|
| `ui-framework/thing.ts` | Add `shortcut(owner, handler)`. Call handlers at the start of `keyboard()`, after `log`, and before the modifier guard. Skip them while composing and in text fields. A handler that returns true consumes the key. |
| `ui-framework/thing.ts` | Skip `[data-ui-live]` in both inert loops. Add Home, End and F6 for the lift, whose keys are handled here. |
| `ui-framework/panels.ts` | Add Home, End and F6 in `navigate()`, the full label and the tab list. The redraw rule is already met by `paint()`. |
| `ui-framework/map.ts` | Skip `[data-ui-live]` in the open event. Add Home, End and F6 for destinations and skies. Report the resting map point, and focus the status element during travel. |
| `src/main.ts` | Add a hook that reports each travel as `start`, `arrived`, `cancelled`, `rejected` or `failed`, with the place, a generation number and the visible text. `hud.mapEvent` cannot do this: it has no arrival kind, and it sends `cancel` for a loading error. Name the depot button. Add the `walk.narrationQA` getter. |
| `src/connections.ts` | Add the heading role, description and group in `show()`. Record focus before `replaceChildren()` and pass the control to focus to the framework's `surface()`, through a second argument to `phonePage()`. Add page IDs where titles change. Send `notify()` text to `announce`. |
| `src/lift.ts`, `src/shift.ts`, `src/cycles.ts` | Report the new floor after `choose`, name the duty region and keep its focus, and replace the unconditional `blur()`. |
| `src/map-settings.ts` | Register the seven rows with `settings(ui).register('screen-reader-menus', options, write)`, when settings-menu exists. |
| `index.html` | Add the two application roles, and the name of the destinations list through `data-name` and a localized message. |

The shortcut hook is necessary because the framework's listener runs first and stops the event, so a separate key listener in this feature would never receive a key inside a panel. Do not take any of the framework's single-provider bindings. `text` and `icon` already have providers, and `sound`, `glyph` and `input` are free for later items. Narration needs only `subscribe`.

Keep every present ID, `data-control` value and `data-ui-body` value. Delete the unconditional `button.blur()` in the cycle controls. Replace nothing else.

### Existing tools and tests to keep passing

- `tests/ui-framework.test.mjs` and `tools/things/ui-framework/{check,fixture,map-check,panel-check}.mjs`. They check the Tab order from Resume, the pressed sky and the label "Close".
- The localized text inventory, its `writers.json` and `fr-CA-pending.json`. Every new line goes through that service.
- `tools/things/subtitles-and-captions/inventory.mjs`. It stops at any unknown file containing the word `speechSynthesis`. Add `src/things/screen-reader-menus/speech.ts` as the one allowed file, and describe it as menu narration.
- The audio mix, phone network, messaging, wallet, food, clock and relationship tools that select `#phonePanel` or `#phone-heading`.

### Hooks for later items

| Item | Hook |
|---|---|
| `french-localization` | Every spoken line is a text service message with a note about its use. This is the only item in the wishlist that depends directly on this one. |
| `laptop-desktop-shell` | Mark the taskbar and each window with `group(node, name)`. Announce opening and closing. F6 then works without more code. |
| `phone-shell` | Keep one real control for each choice, hide mirrored screens, and use `announce` for errors and action results. |
| `gamepad-support` | Move real browser focus. Narration then follows without a separate route. |
| `pause-menu` and `title-screen` | Build with the framework and run the page audit below. |
| `control-and-comfort-options` | Read and replace the four shortcuts by owner name. |
| `audio-mix-and-priorities` | Optional. It can use `state()` to lower game sound while the engine is `speaking`. |

### Test controls

None of these exist today. With `?qa`, provide `walk.narrationQA`. Milestone 1 delivers `audit()`. Milestone 2 delivers `trace()` for status messages and `fault('setup')`. Milestone 3 delivers `engine()`, `read()` and the speech part of `trace()`. Milestone 4 delivers `panel()` and the other faults. Milestone 5 delivers `laptop()`. An unknown name throws an error.

- `engine('fake' | 'browser')` selects the voice. The fake engine starts a piece in the next task and ends it after characters / (15 × rate) seconds. It has a local English voice, a local French voice and one online voice.
- `read()` returns the state, queue, current sentence and generation.
- `trace()` returns status messages and speech requests, each with its text, reason and `performance.now()` time.
- `audit()` returns each focusable control in the open surface with its name, role, value, reason and position, and a list of errors.
- `fault(name)` accepts `no-voices`, `late-voices`, `no-start`, `no-end`, `not-allowed`, `storage` and `setup`. `fault()` clears it. The `setup` fault is kept in the module, so it survives `walk.things.stop()` and makes the next start throw inside the caught part of `setup`. No fault survives a reload.
- `panel()` opens a framework panel with a title, a body, two disabled controls with reasons, one item bound to R and one text field. `panel({r:false})` leaves out the R item, and `panel(false)` removes the panel.
- `laptop()` opens a panel with a four-button taskbar group and a six-button window group, and `laptop(false)` removes it.

`audit()` reports an error for an empty name, a name that lacks the visible label, a missing role, a repeated ID, a visible enabled control that Tab cannot reach, and an exposed decorative image. Compare only the letters of a label, because "×" is correctly named "Close". Accept a chart pin outside the Tab order when a destination row does the same thing: the ten pins show only a digit. The play view also reports an error if `document.activeElement` is `body` after a keyboard action.

## Coverage

Milestones 1 and 2 cover every row of the surface table except Settings. Milestone 5 runs the audit again over each of these pages, in English and in French.

- The map, its weather page, a dropped pin, travel in progress and travel failure.
- All six phone home tiles, each contextual row that the QA state can create, and the page behind each one.
- Laptop pages for home, inbox, conversations, listings, sign out, pairing and checking the phone. The laptop opens only after the player has bought the listed one, so `offers.fold.buyer` must be `player`.
- The computer home page at its Dana Porter seat. The player must be sitting, within 0.85 m of (−19.936, 47.16) and within 0.6 m of height 6.788, and must have allowed the sign-in from the phone.
- One resident conversation with somebody from `walk.crowd.selected`, whose ID is a number. A body made by an activity cannot be talked to.
- One custody review and one duty panel. A counter purchase shows a notice and not a menu, so check that its result is reported.
- The lift list at Dana Porter with its eight stops.
- Each Settings section, including the Voice page.

The full laptop desktop has no spec yet. This item covers every laptop page that exists and proves the focus group contract with the test panel. The desktop's own item must pass `audit()` with its real windows.

Main English lines and their proposed French are below. The French is chosen and must be reviewed by `french-localization`.

| English | French |
|---|---|
| Menu narration | Narration des menus |
| Narration on. Press N to turn it off. | Narration activée. Appuyez sur N pour la désactiver. |
| Narration off. | Narration désactivée. |
| Phone home | Accueil du téléphone |
| Destinations | Destinations |
| Travelling to {place} | En route vers {place} |
| Arrived at {place} | Arrivée : {place} |
| Travel cancelled | Déplacement annulé |
| At your position | À votre position |
| This has consequences. | Cette action a des conséquences. |
| {count} unavailable | Non disponibles : {count} |
| No voice is available on this computer | Aucune voix n'est disponible sur cet ordinateur |

## Art direction

Almost everything in this item is heard. The visible menus must look the same before and after it, apart from the points here.

- Keep each present focus outline. It is gold `#ffcf36` in play, on the map and on most panels, white in the lift, and dark ink on the phone in daylight and on selected rows. It must be fully visible around the focused control, with no edge cut off by the panel or the screen. Scroll a control into view before the next painted frame.
- Show the outline after keyboard use. Do not show it after a mouse click or touch.
- Add seven settings rows with the settings menu's own style. They use panel colour `#172222f5`, ink `#192123` and targets of at least 44 by 44 CSS pixels. Draw no new icon.
- An unavailable voice shows its reason in the row's normal reason line. Do not add a flashing warning.
- Hidden text is 1 by 1 CSS pixel, clipped and positioned absolutely, so that it changes no layout and creates no scroll bar.
- Do not show a speech bubble, a waveform or a caption for narration. A player who needs text already sees the menu.
- Speech should sound plain. Do not add an effect, a tone or music to it.

The visible failure to look for is a menu that moves by a pixel when a hidden label is added. Compare the same page before and after the change.

## Milestones

```json
[
 {"title":"Name every present menu and control","goal":"Add names, roles, descriptions, groups and the page audit to the scene, map, phone, laptop, computer, lift, duty and framework surfaces with no visible change."},
 {"title":"Keep keyboard focus and report results","goal":"Add focus retention, Home and End, the status line, map cursor descriptions, travel and lift reports, and results of closed menus for keyboard and screen reader players."},
 {"title":"Speak menus with optional narration","goal":"Add the speech engine, sentence order, timing rules, the N shortcut and the Accessibility settings, with narration off by default. The first milestone of the settings menu must be finished first."},
 {"title":"Control the voice and recover from faults","goal":"Add repeat, page reading, stopping, voice choice, language pieces, long text and recovery from missing, silent or refused voices."},
 {"title":"Finish laptop groups, French and full coverage","goal":"Add focus groups with F6, prove the laptop contract, supply French lines, audit every listed page and confirm the cost limits."}
]
```

## Acceptance checks

All checks run on Ralph, the Apple silicon Mac mini, with no other device. None has been run yet.

**Setup S.** Use a new Chrome context with Metal, `?qa`, 960 by 540 CSS pixels, device ratio 1, empty storage, `Math.random` seeded with 12345 and the whole `Date` class replaced so that it starts at 19 December 2026 17:00 UTC and runs at normal speed. Replacing `Date.now` alone does not set the game's date. Answer `**/conditions` with `{clock, report:null}` for the same instant. Wait for the body class `ready`, `walk.things.ready === true` and `document.fonts.ready`.

Do not use the capture harness for these checks. Its list of keys has no N, Home, End, F6 or Control, and it replaces the browser's timers, so the waits in this spec could not be measured. If a later harness removes those limits, the equal case fields are `when` 2026-12-19T12:00:00-05:00 and `seed` 12345.

**Pose Q.** After S, call `walk.freeze()`, `walk.waterloo.set({sky:'Clear',minute:720})`, `await walk.go(57.8,58.1,1.438,0.084)`, `walk.update(0,true)` and `walk.render()`. The normal player view has its eye at (62.590, 6.994, 58.740). The wide view has its eye at (61.632, 7.267, 58.612), looks at 1.2 m above the player's feet and uses a vertical field of 76 degrees.

**Pose L.** Stand at the Dana Porter level 2 lift, (−25.07038, 6.788, 34.02171), with yaw 2.034216 and pitch 0.063, and wait for `room.ready`. The wide eye is (−22.753, 8.691, 32.676).

Send inputs on a 40 ms grid. "By 80 ms" means that the time in `trace()` is no more than 80 ms after the time of the accepted key. From milestone 3, use the fake voice except where a check names the browser voice.

1. **Milestone 1, names.** At Q open the map, weather, phone home, Wallet and Activity pages in turn, and wait for the framework's `open` or `change` event each time. `audit()` must return zero errors on each. The map must list ten destinations and the weather page six skies. Phone home must list six tiles plus its contextual rows, twelve choices in this state.
2. **Milestone 1, accessibility tree.** With phone home open, read Chrome's accessibility tree through its debugging protocol. The dialog's name must be "Phone home" followed by the visible balance, and its description must be the visible body text. The title must be a level 2 heading. An open phone makes `#scene` and `#full` inert, so close it, read the tree in play for `#scene`, and read it again with the map open for `#full`. In the page itself, those two must be the only elements with the application role.
3. **Milestone 1, appearance.** Before the change, save the normal view, the wide view and each page from check 1. After it, save them again at the same pose. The bounding box of every visible control must be equal, and the page images must have zero changed pixels. As the edge case, repeat phone home at 320 by 480 and 480 by 320 and require no horizontal scroll bar.
4. **Milestone 2, keyboard only.** At Q use no pointer. Press P, wait for `open`, and press Tab once for each enabled control plus once more. Focus must visit every enabled control in the Tab order that `audit()` returns, and wrap to the first. Focus a choice, press End and Home, and require the last and first enabled choices. Press Escape and require focus on `#scene`. Repeat with the map, the weather page and the lift at L. On the map focus starts on Resume, so one Tab for each control returns to Resume. Save the normal and wide views at L with the lift list open. The outline that each surface uses today must be fully inside the screen each time.
5. **Milestone 2, focus kept.** On phone home press 2 to open Wallet, focus Back, and call `walk.city.wallet()` to draw the same page again. Focus must still be on Back after one animation frame. Then return to phone home, focus the panel itself and press 2. `trace()` must gain exactly one status message, with the title and body of Wallet.
6. **Milestone 2, map cursor.** At Q open the map, focus the chart, press Home and wait 400 ms. That covers the 300 ms rest and the 50 ms write delay, 350 ms in total, rounded up to the 40 ms grid. The message must be "47 metres north-east. Nearest: Arts Quad, 47 metres." Read the chart width S. Press Shift+Right once and wait 400 ms. The point must move 29,490 / S metres to the east. For the expected S = 388.8 this is 75.85 m, so the point is 113.81 m east and 27.59 m north, 117.11 m away at a bearing of 76.4 degrees, and the message is "120 metres east. Nearest: Arts Quad, 120 metres." For another S, calculate the expected line in the same way: S = 500 gives 58.98 m, 100.79 m away at 74.1 degrees, and "100 metres east". Ten presses 40 ms apart must produce one message.
7. **Milestone 2, travel and lift.** At Q open the map and press 2 to travel to University Shops Plaza. Require one "Travelling to" message, focus on the status element while the overlay is inert, one "Arrived at" message after the new travel hook reports arrival, and then focus on `#scene`. Repeat, and cancel after the start with `walk.controls.activity.cancel(walk.controls.activity.read().action.token,'check')`, because no key can. Require "Travel cancelled" once and focus on Resume. For a rejected landing, use reduced motion, drop a pin, make `walk.phys.blocked` return true for that point, as test 6 of `map-check.mjs` does, and press Travel. Require "Landing no longer clear" once and focus on Clear pin. Then make a place's loading throw. Require "Travel unavailable. Try again." once, focus on Resume and no "Travel cancelled". At L choose floor 3 in the lift list and require one message naming floor 3 within 80 ms.
8. **Milestone 2, results and silence.** At Q wait until `walk.city.satchels.model` exists. Call `walk.crowd.encounters.drop(100064,walk.p,walk.p.heading,walk.phys)` and then `walk.city.pickup(100064)`, and require `true` from both. Call `walk.step(1/60)` until `walk.crowd.encounters.carrying` is 100064. Choose Put down satchel from the phone. "Dropped satchel" must appear in the status line once, although the phone has closed. Then keep phone home open, call `walk.waterloo.set({sky:'Clear',minute:725})` and `walk.update(0,true)`. Next reach a custody review by the route in `tests/custody-play.mjs`, and advance ten seconds with 600 calls of `walk.step(1/60)`. No clock or countdown message may appear in the trace.
9. **Milestone 3, off by default.** After S, open and close the map, phone and Settings. There must be zero speech requests. Press N at 0 ms. "Narration on. Press N to turn it off." must be requested by 80 ms. It has 37 characters, so the fake voice ends it 37 / 15 = 2.47 s after it starts. At 3,000 ms press P. One sentence starting "Phone home" must be requested by 3,080 ms.
10. **Milestone 3, quick movement.** With phone home open, focus on the panel and speech active, press Down five times, 80 ms apart. This gives five focus changes, and each wait of 40 ms ends before the next key. Every old sentence must be cancelled, and only the fifth may finish. It must read "Contacts, button, 9 of 12". Repeat with several focus changes inside one 40 ms interval and require one sentence. In Full detail the choice Find work must read "Find work, button, 1 of 12". In Short detail it must read "Find work".
11. **Milestone 3, settings.** This check needs the settings menu's first milestone. Turn narration on with N. In Settings, Accessibility, hold Right on Narration speed from 100 to 300 percent. The value is read once, by 280 ms after the last change, which is the 200 ms wait plus two 40 ms samples. Reload in the same browser context, keeping its storage, and wait for the same ready signals as in S. Speed must be 300 percent and narration must still be on. Turn Narration shortcut off, close Settings and press N. Nothing may change. Save the Settings page over the normal view and the wide view.
12. **Milestone 4, reading controls.** Turn narration on and call `panel({r:false})`. R must repeat the same sentence. Shift+R must read the title, body, all controls and both reasons in document order. Control must stop speech by 80 ms. Close it and call `panel()`. The item bound to R must now receive R instead, with no repeated sentence. Typing "nr" in a text field must enter both letters and change nothing else.
13. **Milestone 4, faults.** Apply each fault at Q with narration on. With `no-voices`, the reason must appear between 2,000 and 2,100 ms. With `late-voices` at 1,000 ms, speech must follow without a reason. With `no-start`, there must be exactly two attempts and then a reason, no later than 2 × 2,000 + 100 = 4,100 ms. With `no-end`, a piece of 180 characters at normal speed must be abandoned 38 s after its request, to within 250 ms. With `not-allowed` applied and the page reloaded with narration on, the fault must be set again before any key, and only the newest sentence may be spoken after the first key. With `storage`, a new speed must work at once and the "not saved" message must show. The phone must open, move focus and close normally during every fault.
14. **Milestone 4, long text and languages.** Open a page with a body of 1,000 characters through `walk.city.show(title, body, choices)`, at rates 0.5, 1 and 3. No piece may exceed 90, 180 and 180 characters. The joined pieces must equal the original text apart from spaces at the joins. Change the language to French in Settings, Language, and require one new reading with the French voice. The online voice must never be used until it is chosen on the Voice page.
15. **Milestone 4, real voice.** In a headed Chrome window on Ralph, select the browser voice. Open phone home, move through all its choices and use R, Shift+R and Control. A listener must hear each sentence once, with no lost first word. Record the time from request to `start` and the real characters per second at rates 0.5, 1 and 3. If any piece of text lasts 15 s or longer, reduce the 180-character limit.
16. **Milestone 5, laptop groups.** At Q call `laptop()`. F6 must move from the taskbar to the window and wrap back, and return to the last control used in each group. Tab must visit all ten buttons and Close, and wrap. The group name must be read once on each F6. Remove the panel and require focus on `#scene`. Save the normal and wide views with the panel open.
17. **Milestone 5, full coverage.** Visit every page in the Coverage section in English and in French, using only the keyboard. `audit()` must return zero errors on each page. In a headed Chrome window with VoiceOver on and narration off, complete four tasks with the screen off: travel to a destination, open Local listings, change a caption setting and ride the lift. List any control that VoiceOver does not name.
18. **Milestone 5, cost.** Nothing here has been measured. Before milestone 1, the builder must record today's phone opening frames, page nodes and event listeners with the same steps. On the production build at Q with the fake voice, open and close the phone 50 times after five warm-up openings. The feature's own work must have a median of no more than 2 ms for each narration event. This limit is chosen because it is 12 percent of a 16.7 ms frame. Scene draw calls and triangles must be equal with narration on and off. After the 50 openings, page nodes and event listeners must return to their values after the warm-up. The first frame with the phone open must arrive in the same number of frames as without this feature.
19. **Milestone 5, existing work.** Run the project's tests, both inventories and the framework, caption and audio mix tools named under Interfaces. All must pass. Then call `walk.narrationQA.fault('setup')`, `walk.things.stop()` and `await walk.things.restart()`. The error is thrown inside the caught part of `setup`, so `walk.things.ready` must become true, the phone and map must open as they do today, and the console must show exactly one warning from this feature. Clear the fault and restart again.

## Out of scope

- Describing the street, traffic, people or obstacles to a blind player during play. No wishlist item owns this today. This spec makes menus usable and does not claim that the whole game is playable without sight.
- Reading the health, money, clock or minimap displays aloud during play. The readout items own their accessible names.
- Changing the keys, which belongs to `control-and-comfort-options`, and gamepad input, which belongs to `gamepad-support`.
- Text size, interface scale and browser zoom, which belong to `text-size-and-ui-scale`. This includes the viewport tag that prevents zooming.
- Captions, resident speech, sound cues and lowering game sound, which belong to the caption and audio items.
- The design of the pause menu, title screen, phone shell and laptop desktop. They receive the hooks above.
- A recorded or generated narrator. The browser's voice needs no download and can read every changing line.
