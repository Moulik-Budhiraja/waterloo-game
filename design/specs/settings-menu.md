# Settings menu

## Summary

Waterloo Walk gets one Settings screen with seven sections: Display, Graphics, Audio, Controls, Gameplay, Accessibility and Language. The player opens it from the paused map, changes a value and sees the result at once in the same screen. Each section can be put back to its defaults with one button and brought back with Undo. Choices are kept on the device and never travel inside a saved life. Later features add a row through one registration call and never build a panel of their own. The screen replaces the temporary CC page and its Audio entry, while captions, sound levels and language keep their present owners and saved records.

## References

This spec was drafted on 23 December 2026 on a computer that cannot run the game or play video. The sources and the existing screens were then checked the same day in the running game on another computer. No footage was timed for this spec. Every duration below is either taken from a named earlier recording or marked chosen. Nothing in this item is built, so no acceptance check has been run. Where a value was measured in today's game, the text says so.

- [Game Accessibility Guidelines, full list](https://gameaccessibilityguidelines.com/full-list/), undated page. Take "Ensure that all settings are saved/remembered", "Provide separate volume controls or mutes for effects, speech and background / music" and "Allow gameplay to be fine-tuned by exposing as many variables as possible". The [page on remembering settings](https://gameaccessibilityguidelines.com/ensure-that-all-settings-are-savedremembered/) explains that setting many options again is hard work for many players.
- [Xbox Accessibility Guideline 114](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/114), updated 2 December 2026. Take labels beside their control, a plain description of each setting, a visible place in the menu hierarchy and "a visual simulation that depicts how a particular setting or option will alter the player's UI". The page is now an archive that points to newer Xbox documentation.
- [Xbox Accessibility Guideline 104](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/104), updated 2 December 2026. Take separate switches for kinds of captions and a sample line drawn with the current subtitle settings.
- [Fortnite colour settings guide](https://www.theclick.gg/fortnite-colorblind-settings/), 14 October 2026. It describes the path Settings, Video, Graphics, a mode with a strength slider, and the instruction to "Select Apply before leaving the menu". Take the short path from section to row. Leave out the Apply step, because a forgotten Apply loses work and this engine can change these values immediately.
- [GTA V graphics settings guide](https://thegameextras.com/guides/how-to-get-the-best-graphics-settings-in-gta-v-on-pc/), whose page shows an update date of 24 December 2026. It gives the path Settings, Graphics and a way to look at the result from the same menu. The site refused the second reading with error 403, so this entry rests on the first one alone. Take the idea that a graphics choice is judged on the real scene. The page does not document tabs, defaults or timing, and I take none of those from it.
- W3C patterns for [tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [radio groups](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) and [sliders](https://www.w3.org/WAI/ARIA/apg/patterns/slider/), undated pages. Take the roles, the arrow, Home and End keys, and immediate activation of a tab whose content is ready. The slider page warns that some touch screen readers cannot operate a slider, so ranges here also have step buttons.
- [WCAG 2.2 target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html), updated 9 November 2026. Take 44 by 44 CSS pixels.
- MDN on [requestFullscreen](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen), 30 October 2026, and [prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion), 10 December 2026. Full screen needs a fresh press by the player, can be refused, is missing in some browsers and is left with Escape.
- The [interface framework](ui-framework.md) and [save state](save-state.md) specs are the two dependencies. The framework spec recorded this game on 19 December 2026 at 25 samples per second. It counted zero added samples between an accepted map command and the changed screen, and six intervals of 40 ms, 240 ms in total, for the phone pickup. This spec reuses those two counts and credits them to that recording.
- Current behaviour comes from [the settings bridge](../../src/map-settings.ts), [the CC page](../../src/things/subtitles-and-captions/menu.ts), [the Audio page](../../src/things/audio-mix-and-priorities/menu.ts), [map focus](../../src/things/ui-framework/map.ts), [the main loop](../../src/main.ts), [the lens](../../src/lens.ts), [sound](../../src/sound.ts), [controls](../../src/input.ts), the [text service](../../src/things/localized-text-system/index.ts), the [feature host](../../src/things/feature-modules/index.ts) and the [save store](../../src/things/save-state/store.ts).

## Player experience

I press M on the path at Arts Quad. The map opens as it does today. Beside Resume there is a gear marked Settings. I click it and the Settings screen covers the map. Seven section names run down the left. The section I used last is open, or Display the first time. The street is still paused behind it, and nothing I press here moves me, turns the camera or drops a pin.

In Graphics a window shows the very view I left, at its true size on screen. I pick a higher render resolution and the railings and leaves in that window get cleaner straight away. In Audio I drag Music down. The number follows my finger, and when I let go I hear one short tone at the new level if the game's sound is on. In Accessibility I make subtitles larger and a sample line grows as I drag. If I change my mind during a drag, Escape puts the old value back and leaves me in the screen.

I choose Français and every word on the screen changes under me without a reload. The gold mark stays on my row. I press Restore defaults in Audio by mistake. All eight levels go back to 100%, and Undo sits right there to bring mine back. Restoring Audio never touches my captions.

Escape takes me back to the map with the gear selected. A second Escape puts me in the street exactly where I was. Tomorrow my choices are still there. If the browser refuses to store them, a line says so plainly, and they still last until I close the game.

On a phone the section names become a strip along the top that I can swipe. Rows are big enough for a thumb, and dragging the page never moves a slider by accident.

Defects a player would notice include a choice that does nothing until later without saying so, a slider that jumps when I scroll, a value that forgets itself, two places that change the same thing, a clipped French label and a second tap that lands in the street.

## Behaviour and numbers

All values without a named source are chosen, with the reason given beside them or at the head of their group. Positions and sizes are CSS pixels. Times are wall milliseconds, because the game clock is stopped while the map is open.

### Opening, moving and leaving

Today the paused map has a 44 by 44 CC button, `#cc-open`. It opens a card with Subtitles, Sound captions, Subtitle size, Recent captions, Restore defaults and an Audio entry, and that entry opens eight levels with Mute and Reset Audio. Put one button, `#settings-open`, in the overlay in place of `#cc-open`. Keep its 44 by 44 target and its present placement search beside Resume, with 8 clear on every side. Move that `anchor()` code from the caption menu. Its accessible name is Settings. At 960 × 540 the search puts the button at (769, 15) today, at 320 × 480 at (266, 40) and at 480 × 320 at (350, 1).

A completed click, Enter or Space opens the screen through `ui.mapSubview(back)`. The framework's `present()` refuses a blocking panel while the map is open, so do not use that route here. The screen appears in the same input task, matching the zero added samples of the framework recording. There is no entrance movement. Lock the other overlay children with `inert`, as the CC page does, and unlock only the ones this screen locked. Focus goes to the selected section tab. Remember the last section until the page is reloaded. Start with Display.

Escape and M do the innermost thing that is open, in this order:

1. If a drag or an unconfirmed preview is live, cancel it and stay on the same control.
2. If a row's own page is open, such as Recent captions, close it and focus the row that opened it.
3. Otherwise close Settings and focus `#settings-open`.

One delivered press performs one of these. A held key does nothing further, because repeats are ignored. The Back button skips the first case, since a pointer cannot press it during its own drag. Any live preview left by another device is cancelled first. The next Escape on the map resumes play through the existing toggle.

### Keyboard, pointer, touch and command order

The seven sections form a tab list with one Tab stop. Down and Up move between them in the side layout, Right and Left in the strip layout. Both pairs work in both layouts, since no other meaning exists there. Movement wraps from Language to Display and back. Home goes to Display and End to Language. Moving focus with a key shows that section immediately. A pointer shows it on the completed click. The framework drops a click if anything in the overlay scrolled between press and release, so never scroll the strip or a panel from a pointer press or from the focus that it causes. Scroll after the click instead. Tab goes from the selected section to the first enabled control in it, through the rows, to Restore defaults, Undo if present, Back, and round to the section list.

Rows use these controls:

- A toggle is a native button with `role=switch` and `aria-checked`. Click, Enter or Space flips it once. Pressing and releasing outside does nothing.
- A choice is a radio group with 2 to 6 buttons. A click selects. Arrow keys move and select with wrapping. Selecting the current value does nothing. Six is chosen because more no longer fits beside a label in the narrow layout. A later item with more values opens a page.
- A range is a native range input, a value readout and a minus and a plus button of 44 by 44. Arrows and the two buttons move one step. Home and End go to the ends. The buttons are disabled at the matching end.
- An action runs once per click. A page row opens a sub-page inside the same card.

A range drag has one timeline. Pointer down on the track takes capture for that pointer and starts a preview at that position. Moves update the preview. Release commits the last position once. Escape, `pointercancel`, lost capture, window blur, page hide, a hidden document or closing the screen cancels and shows the committed value again. A late `change` event from the native input after a cancel is ignored. A second pointer cannot start another range while one is captured. Reuse the pointer arithmetic in the present Audio page: value = round(min + (max − min) × (x − left − 8) / (width − 16), to the step), clamped to the ends. For a 216 wide 0 to 100 track, x offsets 8, 108 and 208 give 0, 50 and 100. Offsets below 8 and above 208 clamp to 0 and 100.

On touch, give the range `touch-action: pan-y`, so the browser decides between a drag and a scroll. The present Audio ranges use `none`, which makes a long page hard to scroll from a track. With `pan-y` tried on the present Effects range at 320 × 480, a finger that moved 40 up and 8 across fired `pointercancel` after about 20 pixels, scrolled the page by 36 and restored the old value. A finger that moved 40 across and 8 down kept the drag and committed. A move of 12 in any direction did not scroll and counted as a tap on the track. Do not add a second threshold in code.

Keyboard steps commit at once, one revision per delivered press. A held arrow repeats at the system's rate on a range, as today. Repeats on every other control are ignored. Nothing is buffered. If a setting is busy, a further press on it is dropped, never queued.

The framework currently swallows arrows on buttons inside a map child page. Add an optional second argument, `mapSubview(back, keys)`, where `keys(event)` returns true when it used the key. The map calls it in `keyboard()` after its Tab, Escape and M rules and after the line that leaves input elements alone, and before its other shortcuts. Callers with one argument behave as before. Digits, WASD, E and P stay consumed and do nothing here, as they do in the CC page today. Inputs keep their own keys. For other devices the framework already sends `back` to the child page and every other command to `settingsCommand` in `src/map-settings.ts`, which today reaches only the open Audio page. Extend it to reach this screen while it is open. Handle `up`, `down`, `left`, `right`, `next`, `previous` and `accept` there with the keyboard rules, so a later gamepad needs no special path.

### Values, previews and defaults

Each option holds one committed value and at most one preview. The displayed value is the preview if there is one. A commit applies the value, updates the screen, then saves, all in the same input task. If applying throws, put the previous value back, apply that, show "Could not change this setting" under the row and save nothing.

An option states when it takes effect:

- `live` is applied at once. Every first-party option in this spec is live.
- `reload` is saved at once and used on the next start. Show "Takes effect after a reload" under the row only while the saved value differs from the value the game started with, plus one Reload now button at the foot of that section. Reload now saves, checks that the record is durable and then reloads. If saving failed, it stays and shows the storage message. This mode exists for later items whose engine objects are built once, such as the shadow map and the antialiasing samples.

Restore defaults affects only the section on screen. It cancels a live preview, stores the current value of each changed option, applies the defaults in row order and saves once per owner. An owner with several rows supplies a `write` function that takes all its changes together, described under Interfaces. This is required for Audio: every row from `Mix.settings()` carries the revision it was read at, so after the first row commits, the others from the same reading are rejected. It skips disabled options, actions, pages and options that already have their default. With nothing to change, the button is disabled. Undo then appears next to it and puts those stored values back in reverse order. Undo lasts until the player changes a value in that section, chooses another section or leaves the screen. This is chosen over a confirmation box because it costs no extra press and loses nothing. Restoring one section never writes an option of another.

### Rows supplied by this item

| Section | Row | Control | Default | Saved by |
| --- | --- | --- | --- | --- |
| Display | Full screen | toggle | off | not saved, see below |
| Display | Control hints | choice: Until I move, Always, Never | Until I move | settings-menu |
| Display | Show frame rate | toggle | off | settings-menu |
| Display | On-screen display opacity | range 30 to 100% step 10 | 100% | settings-menu |
| Display | Place name, Small map, Readouts, Aiming dot | toggle each | on | settings-menu |
| Graphics | Graphics quality | choice: Full detail, Balanced, Performance | Full detail | settings-menu |
| Graphics | Render resolution | choice: 100%, 125%, 150% | 100% | settings-menu |
| Graphics | Frame rate limit | choice: No limit, 60, 30, 20 | No limit | settings-menu |
| Graphics | Scene detail, Edge smoothing, Shadow detail, Shadow updates, Reflections on vehicles, Sunbeams, Reflected sunlight, Raindrops, Snowflakes, People nearby, Rooms seen through glass | choice: Auto and 2 to 5 levels | Auto | settings-menu |
| Graphics | Contact shadows, Sun glare, Grass, Tree detail, When the game runs slowly | choice | as Full detail | settings-menu |
| Graphics | Brightness, Contrast, Colour | range, step 10% | 100% | settings-menu |
| Graphics | Colour vision filter | choice: None, Protanopia, Deuteranopia, Tritanopia, Greyscale | None | settings-menu |
| Audio | Master and seven buses | eight ranges 0 to 100% step 1, each with Mute | 100%, not muted | audio-mix-and-priorities |
| Audio | Play sound in the background | toggle | off | settings-menu |
| Controls | Controls for this device | page | none | nothing to save |
| Controls | Mouse, touch and arrow key look speed | range 25 to 300% step 25 | 100% | settings-menu |
| Controls | Invert up and down, Invert left and right | toggle each | off | settings-menu |
| Controls | Smooth camera turns, Lock the mouse while playing | toggle each | on | settings-menu |
| Controls | Run | choice: Hold, Press to start and stop | Hold | settings-menu |
| Controls | Wheel zoom | choice: On, Reversed, Off | On | settings-menu |
| Gameplay | Travel | choice: Fly there, Arrive at once | Fly there | settings-menu |
| Gameplay | Field of view | range 45 to 75° step 5 | 55° | settings-menu |
| Gameplay | Widen the view when running | toggle | on | settings-menu |
| Gameplay | Camera distance | choice: Close, Normal, Far | Normal | settings-menu |
| Gameplay | Camera shoulder | choice: Right, Left | Right | settings-menu |
| Gameplay | Cars on the road | choice: None, Light, Normal, Busy | Normal | settings-menu |
| Gameplay | Pause when I switch windows | toggle | off | settings-menu |
| Accessibility | Subtitles | toggle | on | subtitles-and-captions |
| Accessibility | Sound captions | toggle | on | subtitles-and-captions |
| Accessibility | Subtitle size | range 100 to 200% step 25 | 100% | localized-text-system |
| Accessibility | Text size | range 100 to 200% step 25 | 100% | localized-text-system |
| Accessibility | Solid backgrounds | toggle | off | settings-menu |
| Accessibility | Recent captions | page | none | nothing to save |
| Accessibility | Reduce motion | choice: Same as device, On, Off | Same as device | settings-menu |
| Language | Language | choice: English, Français | English | localized-text-system |

**Full screen** calls `document.documentElement.requestFullscreen()` inside the click. The switch shows on only after `fullscreenchange` confirms it. A refusal leaves it off and shows "Your browser did not allow full screen". When the browser leaves full screen by its own Escape, the switch follows the event and Settings stays open. Browsers do not allow a page to enter full screen without a press, so the value cannot honestly be restored at the next start. The note says "Lasts until you leave full screen". Where the method is missing or `document.fullscreenEnabled` is false, disable the row with "Not available in this browser". Restore defaults skips this row, because a layout change is not a forgotten preference.

**Control hints** governs the existing `#help` strip. Until I move keeps today's fade over 450 ms after the player has walked 3 m, which `main.ts` counts in its `steps` variable. Holding W at Arts Quad reached it after 1.72 s and 3.02 m. The count starts again each time the map closes or the player travels, so the strip comes back then, as now. Always overrides only the `.walking` rule. Never hides it. Other rules that hide the strip while driving, reading, in the lift, in a call, during a caption, under a menu, at enlarged text or on a small or touch screen still win. The strip has no display on a coarse pointer, at 740 wide or less, or at 520 high or less in landscape. In those cases disable the row and say "Shown only on a larger screen with a keyboard".

**Render resolution** multiplies the current pixel ratio through the existing `resolution` variable in `resize()`. The base ratio remains min(√(maxPixels / (width × height)), devicePixelRatio, 1.5), or 1.6 for a coarse pointer. The drawn size is floor(width × base × scale) by floor(height × base × scale). At 960 × 540 and device ratio 1 the base is min(2.542, 1, 1.5) = 1. The three choices draw 960 × 540 = 518,400, then 1,200 × 675 = 810,000, then 1,440 × 810 = 1,166,400 pixels. The increases are 1.5625 and 2.25 times. The largest desktop buffer follows from the present limit: 3,350,000 × 2.25 = 7,537,500 pixels. The main scene target holds 8 bytes of colour and 4 of depth with 2 samples, so that target alone grows from 3,350,000 × 24 = 80.4 MB to 7,537,500 × 24 = 180.9 MB. On a coarse pointer offer only 100% and 125%, giving at most 1,400,000 × 1.5625 = 2,187,500 pixels, chosen because phones share graphics memory with the browser. Disable a choice with "Too large for this device" if either drawn side would exceed `renderer.capabilities.maxTextureSize`. If the window later grows past that limit, draw at the largest offered scale that fits and keep the saved choice.

**Graphics quality** was added on 31 December 2026, after the full scene proved too heavy for a fanless laptop. Full detail is the default and is the reference picture. Balanced and Performance set the best step that the frame budget may use, so they combine with every render resolution. [graphics-quality.ts](../../src/graphics-quality.ts) lists what each one gives up. A note under the row says what changes, and the frozen world window shows it.

**The single rows** below it were added the same day at the owner's request. A row on Auto follows Graphics quality, and any other choice replaces only its own part, whichever quality is chosen. `details` in graphics-quality.ts holds the table, and [detail.ts](../../src/things/settings-menu/detail.ts) the rows. At its default every row leaves the game exactly as it was without the row. Rows that the paused picture cannot show do not ask for it. Scene detail draws the world alone at a share of the full picture, so text and menus stay sharp. When the game runs slowly chooses between keeping real time, which costs up to five physics steps in one frame, and at most two steps with a slower world. The frame rate limit counts turns from the last one due, so an uneven screen still averages the chosen rate, and Adaptive does not read a chosen limit as a slow machine.

Brightness, contrast, colour and the colour vision filter are one CSS filter on the scene and on its copy in Settings. With every one at its default there is no filter at all.

There is deliberately no render resolution below 100%. The [direction](../direction.md) asks that reduced detail cannot be told from full detail, and a smaller buffer on a sharp screen is visible. Automatic distance and device scaling stays with level-of-detail and performance-budget. The note under the two higher choices reads "Sharper edges. Uses more power and may run slower."

**Audio** renders `Mix.settings()` as it stands: master, then the seven buses in the mix's own order, with its names, percent text, mute names, preview, commit, toggle and reset. Keep its curve (percent / 100)². At 0, 25, 50 and 100% the amplitudes are 0, 0.0625, 0.25 and 1. The world stays silent while the map is open. The Mute switch belongs to its range row, through the `mute` field under Interfaces, so Restore defaults and Undo cover both parts.

After a committed level or an unmute, play one test tone if the speaker button is on. Use a sine at 660 Hz for 180 ms with a 10 ms linear rise, a 40 ms linear fall and a peak amplitude of 0.125, about −18 decibels relative to full scale. These are chosen to be short, clearly pitched on small speakers and well below any loud game sound. Multiply by the master amplitude and, for a bus row, that bus's amplitude. At 50% music and 100% master the peak is 0.125 × 0.25 × 1 = 0.03125. A mute or a zero on either plays nothing. A new commit stops the old tone with a 10 ms fall and starts the new one, so two never sound together. Holding a key on the range plays only when no further commit arrived for 120 ms, chosen to separate repeats from a finished choice. Dragging makes no sound until release. Every bus uses the same tone, since the row teaches loudness and not timbre.

Play the tone in its own small audio context, created on the first tone and closed on leaving Settings. The game suspends its own context while the map is open, and its clock was seen to stand still there. Resuming it for a tone would silently advance speech and music that are waiting for play to continue. With the speaker off, create no context and show "Turn on game sound to hear a test" under the Audio heading. This keeps the mix spec's rule that changing a value never starts game audio.

**Controls for this device** opens a page with the current bindings. With a keyboard list W A S D to move, the mouse or the arrow keys to look, the wheel to move the camera nearer or farther, Shift to run, Space to jump, click to punch or use the held item, E to interact, T to throw or put down what is carried, P for the phone and M or Escape for the map. Those are the bindings in `src/input.ts`, `src/connections.ts` and the framework. Keys that work only beside a bicycle or at the depot desk keep their own prompts. On a coarse pointer list the stick, dragging to look, the jump button and the action button. Reuse the `shell.help.*` and `shell.keys.*` messages in `kbd` elements. `ui.bind` only installs a provider and nothing public reads one back, so `gamepad-support` changes this page by registering its own page row, not through a glyph lookup. It is a reference and it changes nothing. Look speeds and inversion are rows beside it. Remapping arrives from `control-and-comfort-options`.

**Travel** set to Arrive at once uses the direct arrival that reduced motion already uses in `main.ts`. From Arts Quad to University Shops Plaza today, the flight took 18.4 s and the direct arrival 6.1 s, most of it loading, and both ended at the same place and view. It does not change destinations, cost, time of day or landing checks. A trip that has started keeps the mode it began with.

**Reduce motion** replaces the scattered device queries with one function, `reduced()`. Same as device follows the browser query, including a change made while the game runs. On and Off override it. When reduced, travel arrives directly whatever the Travel row says, the phone appears at rest without the 240 ms pickup and the storm flash term stays 0, as those three places do now. Off with a device that asks for less motion is allowed because the player chose it here. The Travel row then shows "Reduce motion is on, so you arrive at once" when that rule wins, and keeps its own value.

**Subtitle size** previews with `text.preview({subtitle})` and commits that handle. Present 1 to 2 as 100% to 200%. The caption owner's reset changes switches and size together, so call the individual owners for a changed row and never call it for a single value.

**Language** names each language in itself. Selecting one calls `text.configure({locale})`. The whole game changes in that task, focus stays on the chosen button and `lang` on the document follows the text service.

### What the preview area shows

Reserve one preview area at the top of a section that has something to show, so rows do not move while a value changes. In a section without one, omit it.

- Graphics shows the player's frozen view, 320 × 180, taken from the centre of the world canvas at its true screen scale. After a commit, call the world `render()` once and copy source rectangle ((W − 320r) / 2, (H − 180r) / 2, 320r, 180r) in the same task, where r is the drawn pixel ratio. At 960 × 540 the source is (320, 180, 320, 180) at 100% and (480, 270, 480, 270) at 150%. Give the preview canvas 320r × 180r pixels so the browser performs the same reduction that it performs for the full game view. Clamp the rectangle to a window smaller than 320 × 180 and centre it.
- Accessibility shows a sample subtitle, "Alex: See you at the library.", in the caption band's own colours and size. With Subtitles off it shows "Subtitles are off". With Sound captions on it adds "[Door opens]". Changing Reduce motion slides a small phone outline up once over the framework's 240 ms when motion is allowed, and places it at once when reduced.
- Display shows a copy of the hint strip for the chosen Control hints value. For Until I move it fades over 450 ms once, starting 1,000 ms after the choice, chosen to leave time to see it first.

Render the world once on opening Graphics and once per committed change to it. Merge several requests in one task into one render. Draw nothing while the screen is idle. If the world render throws, restore the previous scale and show the row's failure text.

### Layout

Use a card centred on the overlay with width min(880, 100% − 24) and height 100dvh − 24. At 960 × 540 that is 880 × 516 at (40, 12). Use 16 padding, a 44 high header with the section name and Back, and an 8 gap. From 620 of card width, place a 200 wide section list on the left. Seven 44 high tabs and six 8 gaps need 356. The body has 516 − 32 − 44 − 8 = 432, so all seven fit. Below 620 use a horizontal strip, 44 high, that scrolls to keep the selected tab visible, and reduce padding to 12.

At 480 × 320 the card is 456 × 296. The panel height is 296 − 24 − 44 − 8 − 44 − 8 = 168, which shows three 52 high rows. In this layout the preview area scrolls with the rows and is limited to 120 high, chosen to keep one row in view. At 320 × 480 the card is 296 × 456 and the panel is 328 high. Put a range's track on its own line under its label when the panel is narrower than 420.

Rows are at least 52 high with every target at least 44 by 44. The panel scrolls vertically and never sideways. At 200% text the section list becomes the strip and rows grow. Labels wrap at words and never use an ellipsis. Respect the safe area insets already used by the shell.

## States and edge cases

- The screen can open only when `mapSubview` accepts it. If travel is pending, another child is open or the map is closing, the click does nothing and leaves nothing half opened. If building the page throws after the subview was granted, release it, unlock the overlay and leave the map usable.
- If the map closes for any reason, cancel previews, stop the tone, close the screen and return no focus to a hidden control. Reopening shows committed values.
- A late result from full screen, a preview or a tone carries the screen's opening number. Ignore it when that number is no longer current, except that the full screen switch always reads the document's real state when shown.
- When an owner publishes a change during a drag, compare revisions. If the same option changed, cancel the drag and show the new value. If another option changed, keep the drag.
- A saved value that no longer passes its option's check uses the default on screen and in the game. Keep the stored value until the player changes that row, so a temporary fault in an update does not erase it.
- A stored value whose option is not registered stays in the record untouched. When the option appears later, even mid-screen, its value applies then and the row is inserted in order without moving focus or scroll by more than the inserted height.
- When an owner leaves, cancel its preview, close its page, remove its rows and keep its stored values. If focus was on a removed row, move to the next enabled row, then the previous one, then the section tab.
- A section with no rows says "Nothing to set here yet" and stays selectable. Display, Graphics and Gameplay are empty after milestone 1 and Gameplay after milestone 2. With this item complete, no section is empty.
- A disabled row stays visible with its reason and remains readable by a screen reader. It cannot be changed or reset.
- Storage states come from save state. For `pending`, `unavailable` or `conflict` on any owner shown in the section, show "Not saved on this device. Your choices last until you close the game." For `corrupt`, `newer`, `unsupported` or `migration-failed`, show "Older settings could not be read. Defaults are in use, and changes last until you close the game." The store never overwrites such a record, so a change made here is not saved. `empty` shows nothing. Clear the line when the status becomes `durable` or `upgraded`. A `pending` or `unavailable` record is retried at the next change. A `conflict` stays until the page is reloaded, even if the features restart. These rules were seen today with the caption and text records.
- A second tab follows save state's conflict rule. This screen adds no merge of its own.
- The feature host stops every feature when one `setup` throws. When this was forced today, the CC button disappeared and the map no longer opened. So `setup` in settings-menu must not throw. Build the whole screen first and take the leases described below last. If any part throws, undo what was built, log the error, take no lease and return a service whose `mount` and `mountOptions` throw "Settings unavailable". The caption owner's CC button and the Audio entry then stay, and the player can still reach captions and levels.
- An audio or caption `setup` that throws stops the whole game, as now, and this item does not change that. If the host releases one of them later because its `update` threw, only its rows go. The other sections work.
- A resize or rotation keeps the section, focus, scroll position by first visible row and committed values. It cancels a drag, since the track has moved under the finger.
- A hidden page cancels a drag and stops the tone. On return nothing plays.
- Reload, stop and restart of features restores committed values once and leaves one gear, one page and one set of listeners.
- While the settings record is missing, all owned options use defaults before the first visible frame. This item calls `checkpoint()` only after the player changes something. The host also writes every feature's record when the page is hidden, when features stop and on `walk.things.flush()`, so an empty `{"values":{}}` appears then, as defaults already do for captions, text and audio.

## Interfaces

### Registration

Put the registry in `src/map-settings.ts`, which owners already use without depending on this item. That lets audio, captions and `control-and-comfort-options` add rows with no dependency cycle.

```ts
type Section='display'|'graphics'|'audio'|'controls'|'gameplay'|'accessibility'|'language'
type Value=boolean|number|string
type Option={
  id:string, section:Section, order:number, label:Reference, note?:()=>Reference|undefined,
  type:'toggle'|'choice'|'range'|'action'|'page',
  choices?:readonly {value:string,label:Reference|Literal,disabled?:()=>Reference|undefined}[],
  min?:number, max?:number, step?:number, format?:(value:number)=>string,
  default?:Value, disabled?:()=>Reference|undefined, effect?:'live'|'reload',
  apply?:(value:Value)=>void,
  source?:{read():Value,commit(value:Value):Change,preview?(value:Value):Preview|undefined,subscribe(fn:()=>void):()=>void,record:string},
  mute?:{label:Reference,name():string,read():boolean,toggle():Change},
  run?:()=>void|Promise<void>, page?:(mount:HTMLElement)=>()=>void,
  preview?:'world'
}
type Write=(values:Readonly<Record<string,Value|{value:Value,muted:boolean}>>)=>Change
settings(ui).register(owner:string,options:readonly Option[],write?:Write):{refresh():void,remove():void}
settings(ui).value(id:string):Value|undefined
settings(ui).subscribe(id:string,fn:(value:Value)=>void):()=>void
```

An ID is `owner.name`, lower case words joined by hyphens, at most 60 characters on each side of the point. Reject the entire call before changing anything when an ID repeats, a value field is missing or has the wrong type, a default fails its own check, a range has min ≥ max or step ≤ 0, or a choice has fewer than 2 or more than 6 values. Sort rows by `order`, then ID. `remove` can be called twice safely. An option has either `apply`, and is stored by this item, or `source`, and is stored by its own owner. Giving both is an error. This rule keeps every value in exactly one record. `mute` is allowed only on a range that has a `source`. `Change` accepts the results the owners return now: `applied`, `unchanged` and `rejected` from the mix, and `changed`, `unchanged` and `rejected` from text and captions. Treat `rejected` as a failed change and show the row's failure text.

`write` commits several of an owner's rows as one change. Restore defaults and Undo use it when it is present and commit row by row otherwise. Each owner's function turns the values into its own patch and makes one `configure(patch)` call on the mix, captions or text service. A single Audio row must read `Mix.settings()` again for each commit, because its rows hold the revision they were read at.

`value` returns the option's default until the saved record has loaded. Afterwards registration applies the saved value once, before it returns. `subscribe` delivers committed values only. The owner receives previews through its own `source.preview`. An owned option that wants a live preview gives a `source` or is applied on commit, which is enough for toggles and choices.

### Record

`settings-menu` is a default `Thing` in `src/things/settings-menu/thing.ts` with version 1, `scope:'device'` and `requires:['save-state','ui-framework','localized-text-system']`. Its data is `{values:{[id]:boolean|number|string}}`. Accept a plain object with at most 256 values, valid IDs, finite numbers and strings of at most 64 characters. The limits are chosen to hold far more than the known requests while keeping a damaged record from growing. A new key is not a version change. A changed meaning of an existing key needs a new ID or a version with a migration. Save with `ctx.checkpoint()` after each commit. Watch the shown owners with the save-state service's `watch`, and read the present state of each with `snapshot(id).status`. The feature-modules build plugin finds the new `thing.ts` by itself.

The save-state probe creates a fixture with the ID `settings-menu` and integer data in its own isolated host. The real descriptor is not in that host, so keep the probe as it is. Its device-scope count remains correct.

### Hooks in the shell

- `src/main.ts` registers a small display host in a WeakMap keyed by `city`, like the exposure host: `setScale(scale)`, which sets `resolution` and calls `resize()`, `scaleLimit()`, `render()` and `canvas`. Milestone 2 adds it.
- A new `src/motion.ts` exports `reduced()`, `setMotion(value)` and `onMotion(fn)`. Replace the queries at travel in `main.ts` and the storm flash in `atmosphere.ts`. Set a `reduce-motion` class on the document for `handset.css` and replace its media query. Milestone 3 adds it. `tests/plaza-shortcut.mjs` only logs the browser query and needs no change.
- `src/map-settings.ts` keeps `host`, `section`, `takeSection` and `settingsCommand`, and gains `takeHost()`. That lease takes the caption owner's opener out of the document, closes its page and unbinds its card as the host. The release puts them back. It must work whether the caption owner starts before or after settings-menu, so an owner that arrives while the lease is held is only remembered. A second taker gets an error. While the lease is held, settings-menu may bind its own Audio panel with `host({controls,card,refresh})`. Milestone 1 does this, so the present Audio entry and its page work inside the Audio section. Milestone 2 replaces them with rows through `takeSection()`.
- `mapSubview(back, keys?)` is the only framework change.

### Moving existing behaviour

| Now | New owner |
| --- | --- |
| `#cc-open` and its placement | `#settings-open` in settings-menu |
| `#cc-speech`, `#cc-sounds`, `#cc-scale` | Accessibility rows, using `Captions.settings()` and the text service |
| `#cc-recent`, `#cc-transcript` | Recent captions page. Captions exports its `review()` rendering as the `page` function, so runs, translations and order stay the same. It is a private function in `menu.ts` now |
| `#cc-reset` | Restore defaults in Accessibility |
| `#mix-open`, `#mix-page`, `#mix-reset`, `mix-<key>`, `mix-<key>-mute` | Audio section, using `Mix.settings()` |

Give each control the ID `settings-` plus its option ID with the point changed to a hyphen. Update the selectors in `tools/things/subtitles-and-captions/` (`checks.mjs`, `fixture.mjs`, `spatial.mjs`) and `tools/things/audio-mix-and-priorities/` (`preferences.mjs`, `routes.mjs`). Keep every behaviour they assert, except that focus first lands on the section tab and one Escape now leaves Audio. Keep `tests/audio-mix-and-priorities.test.mjs` passing as the test of the fallback bridge. Leave `tools/world/findings/spec-audio-mix-and-priorities/replay.mjs` alone, because it records an older build. Keep `#audio`, `#resume`, `#conditions` and all map behaviour.

New text goes in the text service's `messages.ts` under `settings-menu.*` with English and French. Reuse the existing Back, Mute, caption and audio messages. The build runs `tools/things/localized-text-system/inventory.mjs`, which fails on interface text written directly in code, on an unknown message key and on a text assignment missing from `writers.json`. Update the entries there for the caption and audio menus and add the new ones. Every new message needs its French text, or `fr-CA-pending.json` no longer matches. Put the styles in `src/things/settings-menu/style.css` and import it at the top of `src/main.css`, beside the caption and audio styles.

### Hooks for later items

| Item | What it uses |
| --- | --- |
| `pause-menu` | `mount(container, back)` from the service puts the same screen in its Settings tab and hides `#settings-open`. One mount exists at a time. A second call throws and changes nothing |
| `title-screen` | The same `mount` before play. Graphics omits its world window until the display host exists. Outside the map a blocking framework panel may hold the container |
| `gamepad-support` | Command names above, and a vibration range in Controls |
| `text-size-and-ui-scale` | Text size, HUD scale and opacity in Display. It takes over the Subtitle size row by registering the same `source`, after this item removes its own |
| `colour-and-contrast-options` | Choices in Accessibility with the Graphics window through `preview:'world'` in its option |
| `screen-reader-menus` | Roles, names, live status line and a narration toggle in Accessibility |
| `difficulty-and-assists` | Ranges and choices in Gameplay |
| `audio-accessibility-options` | Mono, range and clarity rows in Audio, after the eight levels |
| `photosensitivity-safeguards` | `mountOptions(container, ids)` shows chosen rows alone on first launch and saves them in the same place |
| `content-filters` | Three toggles in Gameplay |

`preview:'world'` is the optional field that asks for the 320 × 180 window in that option's section. `control-and-comfort-options`, reticle, hurt effects, tap instead of hold, visual sound indicators and ear ringing do not depend on this item, so they register through `src/map-settings.ts`. If a later item needs a control this list lacks, it uses a `page` and draws its own controls inside the mount with the same focus rules.

Tools live in `tools/things/settings-menu/`, tests in `tests/settings-menu.test.mjs`. On loopback with `?qa` provide `walk.settingsQA` as a getter in `main.ts`, like `walk.mixQA`. It gives `read()` with values, previews, section, focus and owner revisions, `trace()`, `register()`, `renders()`, `tones()`, `storage()` with the save status of each shown owner, `image()` with the save-state `capture()` result, `mount()`, `mountOptions()`, `reset()` and `fault(name)`. A fault throws once at the named point: `subview`, `build`, `setup` or `render`. Keep the pending fault in module state, so it survives `walk.things.stop()` and `walk.things.restart()` and the getter still answers when setup failed. The current game has no public handle to `mapSubview` or save-state, so the checks need these. Milestone 1 adds all of them except `renders()` and `tones()`, which come with milestone 2, and `mount()` and `mountOptions()`, which come with milestone 4.

## Coverage

- One settings screen: the gear, the replacement table and the leases remove the CC and Audio panels. Milestones 1 and 2.
- Display, Graphics, Audio, Controls, Gameplay, Accessibility and Language: twelve kinds of row with at least one working row or page in each section. Milestone 1 does Language, Accessibility and Controls and hosts the present Audio page. Milestone 2 does Display, Graphics and Audio, milestone 3 Gameplay and Reduce motion.
- Live previews: world window, sample subtitle, hint strip, movement sample, percent and test tone, and the whole screen for language. The Travel row has a written note, since showing a flight would leave the paused place. Milestones 1 to 3.
- Defaults per section: Restore defaults and Undo. Milestone 3.
- Values saved per device: one owned record and three existing device records, all outside saved lives. Milestones 1 to 3.
- Every later item adds its option here: registry, `mount`, `mountOptions`, late arrival, pages and reload mode. The registry begins in milestone 1 and the rest is finished in milestone 4.
- Changes apply without a reload where the engine allows: all twelve rows are live. Reload mode covers engine objects made once.

All 10 wishlist items that depend on `settings-menu` appear in the hooks table.

## Art direction

Continue the existing interface. Use the overlay ground `#1c2928`, the panel `#172222`, white text, gold `#ffcf36` for the selected section, checked switch and range fill, and dark ink `#192123` on gold. Use Inter 700 at 20/25 for the section name, 600 at 16/22 for rows and 600 at 14/19 in `#d3dddc` for notes, all multiplied by the text scale. Corners are 14 on the card and 8 on rows, as on the CC card. Rows sit on white at 9% opacity and brighten to 19% on hover.

Mark the selected section with a gold bar 4 wide on its left edge in the list or 4 high on its lower edge in the strip, as well as bold text, so colour is never the only sign. A checked switch shows a tick in a gold square, as now. A radio choice shows a filled gold circle with an ink centre. The focus outline is 3 gold, drawn inside the control so a scroll edge cannot cut it off.

The gear is a line drawing in the current icon weight, 24 across inside its 44 target. Draw no logos, photographs, gradients or decoration. The world window has square corners and a 1 pixel white border at 30% opacity, so its edge pixels stay visible for comparison. Nothing pulses, bounces or slides except the two short previews described above. The screen should look like a sign made by the same people who made the map.

## Milestones

```json
[
  {"title":"One screen with sections, saved choices, captions and language","goal":"Add the shared registry, the device record and the seven-section screen opened from the paused map with full keyboard, pointer and touch focus rules. Move the caption switches, subtitle size with its sample line, recent captions and language into it, add the controls page, keep the present Audio page reachable inside the Audio section, and replace the CC button with a fallback if the screen cannot start."},
  {"title":"Display, Graphics and Audio with live previews","goal":"Add full screen, control hints and render resolution with the frozen world window, and render the existing eight sound levels and mutes with the short test tone. Update the audio and caption tools to the new controls and retire the Audio entry."},
  {"title":"Gameplay, reduced motion, section defaults and Undo","goal":"Add the travel choice and the one shared reduced-motion rule for travel, phone and storm flash. Give every section Restore defaults and Undo that leave the other sections alone."},
  {"title":"Later options, other hosts and every failure state","goal":"Finish late and departing options, pages, reload mode, mounting for the pause and title screens and single-row mounting. Complete all storage messages, enlarged French text, rotation, restart cleanup and the performance limits, and close every remaining line of Coverage."}
]
```

## Acceptance checks

No check below has been run, because nothing in this item is built. The setups were tried in today's game on 23 December 2026, on a Mac with headless Chromium and the GPU. The place, the views, the map, the CC and Audio pages, the keys, touch at the three small sizes, the trips, the phone pickup, the storm term, full screen, the paused audio clock and the storage states behaved as described here. The gear, the sections, the rows and `walk.settingsQA` do not exist yet, and the named milestone delivers them. Leaving full screen with a real Escape key was not tried. Milestone 1 supplies `node tools/things/settings-menu/check.mjs --case N --out DIR` for Ralph, and later milestones extend it. Expected numbers come from the formulas above and the present code.

Common start, called S: a fresh Chrome context with Metal, `?qa`, 960 × 540, device ratio 1 and empty storage. Before the page loads, replace `Math.random` with a generator seeded with 12345, replace the whole `Date` class with one that starts at 19 December 2026 17:00 UTC and runs on, and answer `**/conditions` with `{clock, report: null}` for that same instant. All three are needed. The server's answer otherwise moves the game's date back to today, even with `Date` replaced. Wait until `body` has the class `ready` and `walk.things.ready` is true. That property is a plain boolean and not a promise. Then await fonts, call `walk.freeze()`, `walk.waterloo.set({sky:'Clear',minute:720})` and await `walk.go(57.8, 58.1, 1.438, 0.084)`, which is Arts Quad at floor 5.207 m. Call `walk.update(0,true)` and `walk.render()`. The follow eye is then at (62.590, 6.994, 58.740). Each numbered check starts from S in a new context unless it says otherwise.

Touch cases use 320 × 480 and 480 × 320 with a coarse pointer. Inputs are placed on a 40 ms script grid beginning at 0 ms. Await the named event before each capture and then wait for two animation frames. Page captures record the browser page. World captures read the canvas in the same task as a forced `walk.render()`, because it is blank by the next frame.

The wide view W is an independent recording camera. From the player camera's eye move 20% toward a point 1.4 m above the player's feet, raise it 0.35 m, look at 1.2 m above the feet and use a 76 degree vertical field of view. Draw once, then restore the player camera. It must never alter the saved player pose. For pages, the wide view is the entire 960 × 540 page.

1. Milestone 1, normal view. At S press M at 0 ms and release at 40. Click `#settings-open` at 120. Expect one dialog in the first capture after the click, card (40, 12, 880, 516), seven tabs in the stated order, Display selected and focused. Press End at 200 and expect Language, then Down at 240 and expect Display. Player position, yaw and pitch equal their values at 0 ms exactly. No pin and no travel appear in the trace. Then press 1, W, P and Down on the Back button and expect the same screen, no phone and no travel. In the Audio section open the present Audio entry and expect its eight ranges.
2. Milestone 1, wide view. At S capture W before opening and again after M, gear, Accessibility, Escape, Escape. Capture the normal view at both times too. With the world frozen, each pair must differ by 0 in every pixel channel. This shows that opening and closing leaves the street alone. Doing the same through today's CC and Audio pages already gives 0 in both views.
3. Milestone 1, drag and cancel. At S open Accessibility. Press the Subtitle size track at 25% of its usable width at 0 ms, move to 50% at 80 ms. The readout is 125% at 0 ms, since 1 + 0.25 × 1 = 1.25, and 150% at 80 ms, with a sample line whose computed font size is 1.5 times that at 100%. Send `pointercancel` at 160. Expect 100% and still no `waterloo.thing.1.localized-text-system` record. From a new S repeat with release at 160 and expect 150%, that record holding `subtitle` 1.5 and no `settings-menu` record. Read storage before anything calls `flush()`, stops the features or hides the page. From a new S repeat with Escape during the drag and expect the screen to stay open with focus on the range.
4. Milestone 1, language and reload. At S open Language and press Right on English at 0 ms. Expect `document.documentElement.lang` to be `fr-CA`, French labels in all seven tabs in the next capture, and focus on Français. Reload the page. Expect French before the map opens. Capture all sections at 960 × 540 and 320 × 480. No element's `scrollWidth` may exceed its `clientWidth`, except the section strip.
5. Milestone 1, edge of ownership. Call `walk.settingsQA.fault('subview')` and click the gear. Expect the map usable, no inert node left behind and the next click to open. Repeat with `fault('build')`. Close the map. Then call `fault('setup')`, `walk.things.stop()` and await `walk.things.restart()`, which takes about 6 s. Expect `walk.things.ready` true, exactly one `#cc-open`, zero `#settings-open`, working caption switches and the Audio entry. Stop and restart twice more without a fault. Expect one gear, no `#cc-open` and one keydown response per press.
6. Milestone 1, touch. At 320 × 480 open Accessibility with taps. Touch the size track at 50%, move 40 up and 8 across in eight equal moves 16 ms apart, then release. Expect one `pointercancel`, the panel to scroll and the value to remain 100%. Then touch at 50%, move 40 across and 8 down in the same way and release. Expect a commit. Every enabled target measures at least 44 by 44. Repeat the tab and rotation path at 480 × 320, turning during a drag, and expect the drag to be cancelled.
7. Milestone 2, render size. At S open Graphics and choose 125% then 150%. Expect drawing buffers of 1,200 × 675 and 1,440 × 810, preview canvases of 400 × 225 and 480 × 270, and exactly one world render for opening and one for each choice, three in total. Wait 1,000 ms and expect still three. At a 390 × 844 touch window with device ratio 3 the base is min(√(1,400,000 / 329,160), 3, 1.6) = 1.6. Expect 624 × 1,350 at 100%, as today, and 780 × 1,688 at 125%, with no 150% choice.
8. Milestone 2, picture comparison. At S capture the full player view and W at 100%, 125% and 150%. Reduce the larger two to 960 × 540 with an area average in linear light, then encode to sRGB. Compare each with 100%. Mean absolute difference over all channels must be at most 4 of 255 and the 99th percentile at most 40. At most 0.15% of pixels may differ by more than 96 in any channel. These limits are chosen from today's engine with its pixel ratio set to the same values. The four comparisons gave means of 2.28 to 2.64, 99th percentiles of 28.5 to 33.5 and 0.05% to 0.08% of pixels. A picture shifted by one pixel gave 5.43, 74 and 0.56%, and one darkened by 5% gave a mean of 6.73, so both faults fail. A reviewer must also find no softer edge at 125% or 150% than at 100% in the preview window. Then choose 100% and compare to the first 100% capture, with a limit of 0 difference, which today's engine meets.
9. Milestone 2, sound levels. At S click `#audio` once and wait until `walk.sound.engine.ctx.state` is `running`. Press M, wait until it is `suspended`, then open Audio. Set Music to 50% by a click and expect committed 50, bus amplitude 0.25 and one tone peak request of 0.03125 lasting 180 ms. Record the main audio context's time before and after, and expect no advance. Mute Music and expect no tone. On Radio, which is unmuted at 100%, hold Left for ten delivered key events at 40 ms spacing. Expect ten commits, 90%, and one tone with peak 0.125 × 0.9² = 0.10125, started at least 120 ms after the last. Then press Right on Master at 100% and expect no commit and no tone. Repeat from S with the speaker off and expect zero new audio contexts and the hint text.
10. Milestone 2, full screen and hints. At S use a real click on Full screen and await `fullscreenchange`. Expect the switch on. Leave with `document.exitFullscreen()` and expect it off with Settings open. Stub the request to reject and expect it off with the refusal text. Remove the method and expect a disabled row. Choose Never, close and capture the page. Expect no hint strip, where `#help` shows at opacity 1 today. Choose Always, close, hold W and advance `walk.update(1/60)` until the player has moved 3.1 m, about 1.8 s of game time. Expect the strip at opacity 1. Choose Until I move, repeat, and expect opacity 0 once the 450 ms transition has ended. Open and close the map and expect it back.
11. Milestone 2, tools carried over. Run the updated caption and audio tools and `node --test tests/audio-mix-and-priorities.test.mjs tests/subtitles-and-captions.test.mjs tests/ui-framework.test.mjs`. Expect every existing assertion about values, targets, cancellation and saved bytes to pass, with only the selector and focus-path changes named in Interfaces.
12. Milestone 3, travel and motion matrix. At S, for each device query (no preference, reduce), motion choice (Same as device, On, Off) and Travel choice, start the second named destination, University Shops Plaza, with `nav [data-place="1"]` and await arrival. The first destination is Arts Quad itself, where S already stands. Return to S before each trip. Use the `flying` class on `body` as the sign of a flight. That is 2 × 3 × 2 = 12 trips. A flight must occur only when Travel is Fly there and motion is not reduced. Motion is allowed in three of the six query and choice pairs: no preference with Same as device, and Off with either query. So expect 3 flights and 9 direct arrivals. All 12 end at (268.4, −239.2), floor 6.966 m, yaw 0.534 and pitch 0.069, where both kinds of trip end today. Capture the normal view and W after each arrival.
13. Milestone 3, phone and storm. At S set motion On, return to play and open the phone. The first painted handset rectangle must equal its resting rectangle. Set Off and expect the 240 ms pickup. A weather report with code 95 does not make a storm at S, because the weather system owns the conditions and ignores it. Instead call `walk.atmosphere.set({...walk.waterloo.value, storm:true}, t)` for t from 0 to 22.521 s in 1 ms steps, one cycle of 2π / 0.279 = 22.520 s, and read `walk.atmosphere.air.flash.value` after each. With motion On its maximum is 0. With motion Off its maximum is 0.132 within 0.001. The present code gives both values for the two browser settings. Restore with `walk.update(0,true)`.
14. Milestone 3, defaults and Undo. At S set Master to 40%, mute Radio, turn Subtitles off and set resolution to 125%. In Audio choose Restore defaults. Expect Master 100% and Radio unmuted, with Subtitles off and 125% unchanged. Choose Undo and expect 40% and muted. Restore again, visit Display and return. Expect no Undo. Press Restore defaults in an unchanged section and expect it disabled with no write.
15. Milestone 4, later options. Register a fixture owner with a toggle, a six-value choice, a range, an action, a page and a reload option while Gameplay is open and Travel is focused. Expect stable focus and the stated order. Set all values, remove the owner and check that the record is unchanged. Register it again and expect one apply call per saved live option. Try a duplicate ID, a seven-value choice, min equal to max and an option with both `apply` and `source`. Each must throw with no row added.
16. Milestone 4, storage faults. Use a new S for each state. For `pending` make `localStorage.setItem` throw for the settings key, and for `unavailable` make `getItem` throw too. Change a value and expect the first message and the value in use. Restore the methods, change a value, reload and expect it saved and the message gone. For `conflict` save one change, write other valid bytes under `waterloo.thing.1.settings-menu`, and change a value. Expect the first message, those bytes unchanged and the value in use. Reload and expect the other bytes' values and no message. For `corrupt` store `{` and for `newer` store version 9 before loading. Expect the second message, a changed value in use and the stored bytes unchanged. With `setItem` throwing, press Reload now for the reload fixture and expect no navigation. Call `walk.settingsQA.image()` and expect no `settings-menu` row.
17. Milestone 4, other hosts and enlarged text. Mount the screen in a plain container before the display host exists. Expect all sections and no world window. A second mount must throw while the first keeps working. Use `mountOptions` with Reduce motion alone, change it and find the same saved key. Then set text to 200% in French at 960 × 540, 320 × 480 and 480 × 320. Capture every section. Expect no cut word, no sideways panel scroll and reachable Back and Restore defaults.
18. Milestone 4, cost. On Ralph at S open and close Settings 50 times and visit all sections on each pass. Median input task time must be at most 16 ms and the 95th percentile at most 50 ms, excluding Graphics world renders. These limits are chosen as about one 60 Hz frame and a delay that still feels immediate. Expect no more than two extra geometries, textures or listeners after pass 50 than after pass 1. With Settings closed at 100% resolution, one render at S must have the same draw calls and triangles as the build before this item, which are 480 to 484 calls and 3.87 to 3.90 million triangles today, depending on what has streamed in. Compare both builds in the same loading order. Settings-menu has no `update` function, so `walk.things.trace()` must hold no `update` entry with its ID after 300 frames. This replaces a limit on frame time, because five repeats of 300 frames on the checking computer moved by 12 ms without any change. Report the median of 300 frames, each `walk.step(1/60)` followed by `gl.finish()`, at 100%, 125% and 150%. On that computer they were 74 to 86, 103 and 123 ms. Record the normal view and W at the start and end.

## Out of scope

- Stick sensitivity, key remapping, head bob and camera shake belong to `control-and-comfort-options`. Look speeds, inversion, field of view and the run choice are supplied here.
- Interface scale belongs to `text-size-and-ui-scale`. Narration, assists, extra audio processing, flash limits and content filters belong to their named items.
- The pause screen's tabs, the title screen and the help pages belong to their own items. This item gives them a mount.
- Render resolution below 100% is not offered, and the game never lowers Graphics quality by itself. View distance remains with its present owner.
- Weather and time stay on the Time & weather page with their own record. They change the world and are not a preference.
- Sharing settings between devices, profiles, import and export are not included.
- No new model, recorded sound or exported asset is needed. The test tone is generated.
