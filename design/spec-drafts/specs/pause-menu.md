# Pause menu and its tabs

## Summary

The pause menu is one screen with eight tabs: Map, Phone history, Commitments, Belongings, Stats, Settings, Help and Save. It grows out of today's map screen. Escape and M still pause the walk, still open on the map, and still resume. The new parts are a tab strip above the map, seven pages beside it, and a blurred view of the paused world behind everything.

This item owns the strip, the way input moves between tabs, the blurred background, the exact return to play, and a small registry that lets later items supply better pages. It also owns the Phone history page, because no other wishlist item does. Settings comes from `settings-menu`. The pages for Commitments, Belongings, Stats, Help and Save are useful interim pages built from data the game already has. Later items replace them through the registry.

The dependency `full-map-screen` had no spec when this was written, on 24 December 2026. This spec therefore keeps the existing map, destinations and weather page as the Map tab and changes only their position.

Nothing in this document was run or timed. The computer used to write it cannot run the game. Expected numbers come from the source, from arithmetic shown beside them, or from recordings reported in the finished dependency specs.

## References

- **GTA V controls**, GTA-Top, updated 11 December 2026: https://gta-top.com/en/gta-5/controls. It lists no separate map key. Escape or P on keyboard, Options on PlayStation and Menu on Xbox open the pause menu, and the map is its first tab. Take the map as the first tab, one button to open it, and pages beside it. This page did not confirm the order of the other tabs or how the background looks, so neither is attributed to GTA V here.
- **Xbox Accessibility Guideline 112**, archived page updated 2 December 2026: https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/112. The current page is undated: https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-112-ui-navigation. They describe bumpers that move through tabs, linear menus that wrap, repeated parts that keep one order, full use by digital input, and a clear way back. Take all five.
- **W3C tabs pattern**, undated: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/. It gives the roles `tablist`, `tab` and `tabpanel`, one Tab stop for the strip, Left and Right between tabs, Home and End, and activation on focus when a panel appears without noticeable delay. Take the whole pattern.
- **Filter Effects Module Level 1**, 18 December 2018: https://www.w3.org/TR/filter-effects-1/. The value in `blur()` is the standard deviation of a Gaussian. Use it to work out how much detail survives.
- **WCAG 2.2**, 12 December 2024: https://www.w3.org/TR/WCAG22/. Criterion 1.4.3 asks for 4.5:1 text contrast and 2.4.3 asks for a focus order that keeps meaning. Take both.
- **W3C Gamepad**, 19 November 2026: https://www.w3.org/TR/gamepad/. The standard mapping puts the bumpers at buttons 4 and 5 and the menu button at 9. Use the same numbers as `design/specs/gamepad-controls.md`.
- **Game Accessibility Guidelines**, undated: https://gameaccessibilityguidelines.com/full-list/. It asks that every interface area be reachable with the input used for play, with large, well-spaced controls and simple language. Take these as rules for every tab.
- **Project recordings**, reported in `design/specs/ui-framework.md` on 19 December 2026 and in `design/specs/settings-menu.md`. The first counted zero added samples between an accepted command and the changed screen. The second reports 480 to 484 draw calls and 3.87 to 3.90 million triangles at the Arts Quad pose used below. Take these as the current baseline.

No video was timed for this spec. Tabs switch without movement, so no animation timing is needed. The one timing value, a change within the input's own task, comes from the project recording above.

## Player experience

You are crossing the Arts Quad and press Escape. The walk stops at once. The quad is still there, soft and dark behind the screen, and the campus map is in front with its pin at your feet. Along the top are eight plain words: Map, Phone history, Commitments, Belongings, Stats, Settings, Help, Save. Map is bold with a gold bar under it. Resume has focus, as it does today, so Enter goes straight back.

You press E and Phone history appears in the same moment, with your latest messages first. You press E again and Commitments shows the delivery you accepted and where it goes. Q steps back. On a phone you tap the words or slide the strip sideways. On a gamepad the bumpers do the same job.

From any tab, one press of Escape or M returns you to the quad. You face the same way, at the same spot, at the same minute of the game day. If you chose a new time on the weather page, that choice takes effect as it does today. If you were halfway through a slider drag in Settings, the first Escape cancels the drag and the next one resumes.

The screen should feel like stopping to check something. It does not congratulate, nag or advertise. A page with nothing to show says so in one plain sentence.

## Behaviour and numbers

Every value marked "chosen" was set for this item, with its reason beside it. The others name their source.

### Tabs

| Order | ID | Label | Supplied by |
|---|---|---|---|
| 1 | `map` | Map | Existing map, destinations and weather page |
| 2 | `phone` | Phone history | This item |
| 3 | `commitments` | Commitments | Interim page, then `commitments-journal` |
| 4 | `belongings` | Belongings | Interim page, then `belongings-screen` |
| 5 | `stats` | Stats | Interim page, then `stats-and-skills-screen` |
| 6 | `settings` | Settings | `settings-menu` |
| 7 | `help` | Help | Interim page, then `help-and-controls-reference` |
| 8 | `save` | Save | Interim page, then `save-and-load-menu` |

The order is the order in the wishlist entry. It never changes and no tab is ever hidden, because guideline 112 asks repeated parts to keep one order. An empty source gives an empty page, not a missing tab.

### Opening

1. Escape, M, the on-screen map button, the gamepad Menu button and the phone's Map and Weather routes all keep calling today's `toggle()` in `src/main.ts`. Its refusals stay. It does nothing during travel or on the bus driving duty (`run`). It then closes the phone, the lift panel and the weather panel, and cancels an unfinished dish return, before it asks the activity owner `can('openMenu', {owner:'map'})`. That owner refuses in custody, in cuffs and while knocked down. The phone is not reopened on Resume, and the walking hint strip starts again. All of this is today's behaviour.
2. Every opening starts on Map with focus on Resume. The phone's Weather route then opens the weather page on Map, as it does now. The last tab is not remembered. This is chosen because the wishlist asks for a screen that opens on the map.
3. The strip, the map and the blur appear in the same task as the accepted input. There is no entrance movement. This is chosen because the project recording found no added delay today, and a pause should not wait.
4. When the mouse is locked for looking, a real browser may use the first Escape to release it, so the map opens on the second. M opens it directly. The canvas label already says this. Scripted keys may behave differently.

### Moving between tabs

| Input | On the strip | Elsewhere on a page |
|---|---|---|
| Left, Right | Previous or next tab, wrapping | Belongs to the page |
| Home, End | First or last tab | Belongs to the page |
| Q, E | Previous or next tab, wrapping | The same, sliders included, except in a text input, textarea, select or editable element |
| Tab, Shift+Tab | Leaves the strip; the strip is one stop | Moves through controls and wraps in the overlay |
| Click or tap | Selects on a completed press | Belongs to the page |
| LB, RB | Previous or next tab, wrapping | The same |

Q and E are chosen because they sit beside the walking keys and have no use while the map is open. A held key or button moves one tab only. Repeats are ignored, and a new move needs a release first. This is chosen so that nobody skips past the page they want.

After a switch by Q, E or a bumper, focus goes to the new tab in the strip. After a click, it goes to the clicked tab. Down on the strip moves to the first control on the page. Up from the first row of a page returns to the strip only for `up` commands from a gamepad, because keyboard arrows inside a page may scroll it.

The selected page is built when it is shown and closed when it is left. The map is different: its pin, chosen destination, weather page state and scroll position survive a visit to another tab. A minute chosen on the weather page also stays pending, and is still applied once by Resume. The sky choices and the Live button are different: today they act at once, while the menu is open.

Digits 0 to 9 choose destinations only while Map is selected, as now. On other tabs they do nothing unless the page has a text field.

### Leaving

Escape, M, B and the gamepad Menu button share one order. In the `gamepad-controls` draft the Menu button calls `toggle()` when the map is open, which would skip step 1. Milestone 3 therefore binds that button to the `back` command while this menu is open.

1. If the page has something open inside it, such as a dragged slider or a settings row, its `back()` closes that and returns true.
2. Otherwise the walk resumes, from any tab.

On Map there is nothing to close first. Escape on the weather page resumes, as it does today. The visible Back button inside Settings means "leave Settings" and goes to the Map tab. The Resume button is at the same place on every tab and always resumes in one press, after cancelling any unfinished drag.

### Exact return

Opening and closing the menu changes none of these: player position, yaw, pitch, camera distance, animation time, game clock instant, vehicle state, held item or open activity. `toggle()` already clears held controls through `controls.clear()` and stops `update` and `render`. A key held through the pause does not move the player afterwards until it is released and pressed again, because `src/input.ts` ignores key repeats. A gamepad stick held through the pause does move the player again on Resume, which is the rule in `gamepad-controls`. Focus returns to `#scene`.

Only two choices made in the menu change the world: a destination and a time or sky setting. For example, choosing 18:00 makes the clock land on exactly 18:00:00.000 when the player resumes. From exactly noon that is 360 × 60,000 = 21,600,000 ms, and less by any time already past noon. After a chosen minute the clock stands still until Live is chosen, as today. The clock refuses the skip in custody, on a train or bus shift, while driving a car, in a scenario or on duty, and the choice is then dropped. Settings such as volume keep their own rules from `settings-menu`.

The game clock in `src/things/game-clock/live.ts` advances only in `update`, and the frame loop skips `update` while paused, so a pause of 10 minutes, or 600,000 ms, adds 0 ms of game time. `waterloo.tick()` keeps running for the weather feed, as today. This item adds no second pause flag and no timer.

### Blurred world

| Value | Setting | Source or reason |
|---|---|---|
| Blur | `blur(8px)` on `#scene` | Chosen. People and signs stop competing with text, while buildings and sky keep their shape |
| Edge scale | `1 + 48 / min(width, height)` of the window in CSS px | Chosen. It pushes three standard deviations, 24 px, past each edge so no faded border shows |
| Ground over the world | `#1c2928` at 82% | Chosen. It is today's overlay colour, let through just enough to see the place |
| Page panel | `#172222f5` | The existing dark panel colour, about 96% opaque |

At 960×540 the scale is 1 + 48 ÷ 540 = 1.089. At 320×480 it is 1 + 48 ÷ 320 = 1.15.

The canvas already holds the last frame when the menu opens, so opening adds no `render()` call. While the menu is idle nothing renders. Three events each cause exactly one `render()` without `update()`: a resize, a hidden page becoming visible again, and a restored graphics context. The resize case is new and needed, because `resize()` calls `renderer.setSize`, which clears the canvas, and today's opaque ground hides that.

The background keeps the light of the moment of the pause. Choosing a new hour on the weather page changes the preview beside it as now, and the world follows on Resume. This is chosen because the choice is not committed until then.

The filter and scale are removed in the same task as Resume, before the first live frame. During travel the body has the class `flying`, set and removed in `src/aerial.ts`, the overlay is hidden and the world must be sharp. This item adds the class `pause-menu` to `body` when its setup succeeds, so the selector is `.pause-menu.paused:not(.flying) #scene`. The translucent ground uses the same class. Without it, a failed setup would still blur the world behind the old opaque map.

Text contrast is worked out for the worst case, pure white behind the 82% ground. Credit `#b9c7c2` has 4.81:1, note `#d3dddc` 6.06:1, gold 5.70:1 and main text `#f6f4eb` 7.63:1. All pass 4.5:1. On the page panel, `#d3dddc` has 11.51:1, with the same white world behind both layers.

### Layout

| Value | Setting | Source or reason |
|---|---|---|
| Strip height and tab height | 44 px | The existing hit size of `#cc-open` |
| Label | Inter, 600 weight, 15 px, 10 px padding each side | Chosen to fit eight labels at 960 px with the existing interface face |
| Selected tab | 700 weight and a 4 px gold bar on the lower edge | Chosen so that selection does not depend on colour alone |
| Strip position | Left margin to a right end worked out from Resume, centred on Resume but never above y 0 | Chosen. It shares the row Resume already uses |
| Strip right end | `resume.left − 52 − 8` with the CC or gear button shown, `resume.left − 8` without it, in whole px | The button is 44 px wide with an 8 px gap. Measuring the button itself would be circular, because its `anchor()` avoids the strip |
| Space below strip | 8 px | Chosen. It equals the gap `anchor()` keeps, so the button stays in the header |
| Page panel | Width `min(880px, 100vw − both margins)`, ending 12 px above the bottom | 880 px is the Settings card width in `settings-menu` |

The stylesheet's small breakpoints, at most 620 px wide or at most 603 px high in landscape, use the same strip values.

The strip is always one row, and is not a `nav` element: `src/hud.ts`, the framework's arrow rule and several tests all look for `nav`. The page sets `touch-action: none` on `body`, so the strip needs `touch-action: pan-x` and page lists need `pan-y`. A scroll inside the overlay cancels the framework's unfinished press, so the strip scrolls only after a click completes, never on pointer down. When the labels do not fit, it scrolls sideways, its cut edge fades over 16 px, and the selected tab is scrolled fully into view after each switch. The fade is chosen to show that more tabs exist. There is no smooth scrolling.

The page title `#place` becomes visually hidden while paused but stays readable to a screen reader, because the selected tab now names the page. `--pause-top` is the strip bottom plus 8 px, rounded up. The weather page also starts there, because today it starts at about y 40 to 44 on the small sizes, under the strip. The chart begins at the lower of its present centred position and `--pause-top`, and is no taller than the window height minus `--pause-top` minus 12 px.

Predicted rectangles, all in CSS px:

| Window | Strip | First content line | Effect on the map |
|---|---|---|---|
| 960×540 | x from 22, y 15 to 59, ending at 761 with the CC button present or 813 without it | 67 | Chart stays at y 75.6 |
| 1280×800 | y 26 to 70 | 78 | A 688 px chart moves from y 56 to 78 and ends at 766 |
| 480×320, coarse pointer | x 20 to about 342, y 9 to 53 | 61 | A 213.2 px chart moves from y 53.4 to 61 and ends near 274 |
| 480×320, fine pointer | y 14 to 58 | 66 | The same chart starts at 66 and ends near 279 |
| 320×480 | x 20 to about 182, y 0 to 44, scrolling, with the button and Resume to its right | 52 | Chart narrows from 196.4 to 184.4 |

At 480×320 the chart is min(0.72 × 320, 480 − 250.8 − 16) = min(230.4, 213.2) = 213.2 px. At 320×480 Resume stays where it is, at y 10 to 32. The overlay's top padding goes from 40 to 52 px, 12 px more, and keeps its safe-area terms. The portrait formula `75.5vh − 166px` therefore becomes `75.5vh − 178px`: 0.755 × 480 − 178 = 184.4. These small-screen numbers are worked out from the stylesheet and must be measured by the builder. Whether the weather page still shows `#source` without scrolling at 480×320, which `tests/short-map-browser.mjs` requires, is not known. If it does not, reduce that page's row gaps before anything else. At 960×540 a page panel is at (40, 67) and is 880 × (540 − 67 − 12) = 880×461.

On any tab except Map, the map's children become inert and `visibility: hidden`. They must not use `display: none`, because `hud.map()` measures the chart and skips drawing at zero width. The OpenStreetMap credit is shown with the map only.

### Page contents

All pages are read-only except Settings. Lists scroll inside the panel. Dates, money and counts use the text service.

**Phone history** has up to three groups with headings.

- Messages: up to 50 threads from `threads('player')`, each with the person's name, the last line, its time and an unread count. Choosing one opens `history('player', row.thread)`, at most the latest 50 lines. Use the row's `thread`, not its `peer`, which is a different key for a person. Back returns to the same row. Reading here never marks a message read, because that would change the world during a pause. Only the messaging `read` command does that.
- Calls: the last 50 entries of `log()`, with name, direction, result, time and length. This group is absent until `phone-calls` is built.
- Activity: the last 10 lines from `historyLines(city.state.data, 10)`, the same list the phone shows. The store keeps no more than 10. With no records it returns one line, "No recent activity", so check `history.length` to decide whether the page is empty.

The numbers 50 and 10 are the limits of the existing sources.

**Commitments** shows the current courier job from `city.state.data.work`: customer, pickup, destination, fee and whether it has been collected. Below it is money owed from `d.owed`, using the message `wallet.history.due`. Both `fee` and `owed` are whole dollars, while price messages take cents, so pass them through `cents()` from `localized-text-system/city.ts`.

**Belongings** has two groups: things carried, from `held('player')` and the contents of worn or carried containers, and other things owned, from `owned('player')`. Each row gives name, amount and where it is. A thing appears once, with carried taking priority. The carried load is shown in kilograms to one decimal place, from `load('player').gross` in grams, so 7,250 g reads 7.3 kg. No kilogram message exists yet, so milestone 2 adds one. A person's wallet counts as a held thing of 120 g, so the real page may never be empty; test the empty line with fixed rows.

**Stats** repeats the readings from `details(text, service.read())` in `hud-core-readouts` and adds courier orders completed, from `d.jobs`. It shows no goals, ranks or needs meters, following `design/direction.md`.

**Settings** is the screen from `settings-menu`, mounted in the panel without a second card around it.

**Help** lists the controls for the device used last: walking, looking, camera distance, running, jumping, using a held item, interacting, throwing or putting down, phone and map. Four `shell.help` messages exist (`move`, `look`, `run`, `map`) and four `shell.keys` messages (`mouse`, `shift`, `space`, `esc`). The other lines, and one for moving between tabs, are new messages in milestone 1.

**Save** tells the truth about saving. It reads the status of each world record and shows one sentence, in this order of priority:

| Record status | Sentence |
|---|---|
| Any of corrupt, newer, unsupported, migration-failed or conflict | "Some progress could not be loaded or saved." Then the affected parts by name |
| Any unavailable | "This browser is not keeping your progress." |
| Any pending | "Saving your progress." |
| All others durable, upgraded or empty | "Your progress saves by itself." |

There is no Save now button. A feature can checkpoint only its own record today, so such a button could not keep its promise. `save-and-load-menu` adds slots and manual saves. `capture()` never reports an unregistered record, and it skips device records such as volume.

The city wallet, pets, household and weather choice are saved outside `save-state`, straight to browser storage. The page adds one of these: when `city.state.invalidWallet` is true, it uses the first sentence and names the wallet. The others offer no status that this page can read today, so it cannot speak for them. `capture()` copies every record and its cost is not measured. Call it when Save is shown, never on a timer, and measure it in milestone 2. Its issues hold record IDs, so each ID needs a readable name in the text service, with "Other progress" for one that has none.

Empty pages say one line each: "No messages or activity yet.", "Nothing to do right now.", "You are not carrying anything." and "Nothing to show yet."

## States and edge cases

The menu has three states: closed, open on Map, and open on another tab. The shared `paused` flag in `main.ts` remains the only record of whether the game is paused. Nothing about the menu is saved, so after a reload the menu is closed.

| Case | Result |
|---|---|
| Opening refused: during travel, on the bus driving duty, in custody, in cuffs or knocked down | No strip and no blur. The phone, lift panel and weather panel may already have closed, as today |
| Escape and a tab click in one task | Handled in order. A click that arrives after the close is ignored |
| Escape held down | One close. The menu does not open again until the key is released and pressed |
| E held while resuming | No interaction in the world until E is released and pressed again |
| Walking keys, touch stick or gamepad buttons held through the pause | Ignored until released, using `controls.clear()` and the stale rule in `gamepad-controls` |
| Gamepad stick held through the pause | It moves the player again on Resume, as `gamepad-controls` specifies |
| Travel started from Map | The strip is inert while travel is pending. A successful trip closes the menu. A cancelled or failed one returns to Map. Travel while carrying books closes the menu with today's notice |
| Destination picked, then another tab, then Map | The pin and its travel controls are still there |
| New time chosen, then Help, then Escape | The time is applied once, or dropped if the clock refuses the skip |
| Captions page opened from Map before Settings is a tab | It covers the menu as today. The strip is inert and Escape returns to Map |
| Window resized or turned | Selected tab, focus and page scroll stay. The strip brings the selected tab into view and the world renders once |
| Browser tab hidden | Nothing renders. One render when it returns |
| Graphics context lost while paused | The ground becomes opaque `#1c2928`. After recovery, one render and the blur return |
| `filter` not supported | The ground stays opaque `#1c2928`, as today |
| Phone lost, left behind, revoked, out of charge or offline | Messages says "Your phone is not available." Activity still shows, because it is the player's own record. Custody cannot be seen here, because the menu does not open in custody |
| A source changes while its page is open | The page redraws from the notice. Scroll and focus stay on the same row, or move to the nearest row if it has gone. Messages do not arrive during a pause, because their owner runs in `update`, so this covers later sources and tests |
| A page throws while building or updating | It shows "This page could not be opened." Its partial content and listeners are removed. Other tabs work, and choosing the tab again retries |
| Settings cannot be mounted | Its tab shows the same line, and the existing CC or gear button stays on Map |
| `mapSubview` refuses the grant | Map stays selected and keeps focus. The next press tries again |
| Setup of this item fails | Its own `setup` catches the error, removes the strip, class and listeners, and returns a service whose `tab()` does nothing but return a remover. The map works as it did before this item. An error that escapes `setup` stops every feature and shows the failure screen |
| A required feature fails while the game runs | The feature host releases it and everything that requires it, including this item. The strip goes and the old map remains |
| Another owner replaces a tab while it is open | The old page closes, the new one mounts in the same task, and focus goes to the tab |
| The replacing owner is removed | The interim page returns in the same way |
| A page finishes late work after it is left | Each mount has an `AbortSignal`. Results after abort are dropped |
| Locale or text size changes in Settings | Labels, strip scroll and `--pause-top` update without closing the menu |
| Device changes from mouse to gamepad | Help redraws for the new device. The selected tab does not change |
| Gamepad disconnects | In play, `gamepad-controls` opens this menu on Map. If the menu is already open, it stays on its tab |

A button that opens the menu never also presses something inside it.

## Interfaces

Code goes in `src/things/pause-menu/`, with the feature in `thing.ts` and its styles in `style.css`, tools in `tools/things/pause-menu/`, and tests in `tests/pause-menu.test.mjs`. None of these exist yet.

The feature's `requires` list is `ui-framework`, `localized-text-system`, `save-state`, `messaging-backend`, `inventory-and-ownership` and `hud-core-readouts`, all built today. `ctx.get` throws for a feature not in that list, and listing a feature that is not in the catalogue stops the game at startup. So `phone-calls`, `settings-menu` and `gamepad-controls`, which are not built, are added to the list only in the change that first uses them. An item that calls `tab()` lists `pause-menu` in its own `requires`. The feature stores nothing, so it never calls `ctx.checkpoint`.

### Page registry

```ts
type TabId='phone'|'commitments'|'belongings'|'stats'|'help'|'save'
type PageApi={signal:AbortSignal, leave():void, resume():void}
type Page={
  back?():boolean                 // true when something inside was closed
  keys?(e:KeyboardEvent):boolean  // true when used
  command?(command:string,phase:string):boolean
  close():void
}
type PauseMenu={
  tab(id:TabId,mount:(container:HTMLElement,api:PageApi)=>Page):()=>void
  read():{open:boolean,tab:TabId|'map'|'settings'}
  subscribe(fn:(state:{open:boolean,tab:string})=>void):()=>void
}
```

`tab()` replaces an interim page. An unknown ID throws. Each ID has one outside owner, and a second call throws and changes nothing. A caller must let neither error escape its own `setup`. A subscriber that throws is caught, reported once and removed. The returned remover is safe to call twice. `leave()` goes to Map and `resume()` resumes play. The container is empty on every mount and is emptied after `close()`. Pages must not call `toggle()`, change `paused` or take their own `mapSubview`.

### Changes to shared code

| File | Change |
|---|---|
| `src/things/ui-framework/map.ts`, `index.ts`, `thing.ts` | Add `mapTabs({keys, command})`, which returns a remover. `keyboard()` asks `keys` after the pending, Tab and Escape rules and before the input, child and digit rules. `dispatch()` asks `command` before `settingsCommand`. It has one owner, and a second call throws |
| The same files | Add `mapPress(code, shift)`, taken from the body of `keyboard()`, so that a command and a key share one path on Map |
| The same files | Use `mapSubview(back, keys?)` as `settings-menu` specifies. Today it takes only `back`. If `keys` is not built yet, add it here with that signature |
| `src/things/messaging-backend/index.ts`, `thing.ts` | Milestone 2 adds `available(actor)`, which returns the existing `active()` test. Today `threads()` returns an empty list for a lost phone, so the page could not tell "not available" from "empty" |
| `src/things/localized-text-system/messages.ts`, with its `fr-CA-pending.json`, `writers.json` and `tools/things/localized-text-system/inventory.mjs` | Tab names, page headings, empty and failure lines, help lines, kilograms and record names, in English and French |
| `src/things/feature-modules/catalog.ts` | Register `pause-menu` |
| `src/main.ts` | One `render()` after a resize while paused, on return from hidden and after context recovery. Add the `walk.pauseQA` getter |
| `src/main.css`, `src/conditions.css` | Import `pause-menu/style.css` beside the other feature styles, move the map and weather page below `--pause-top`, add the blur and the translucent ground, and hide `#place` visually |
| `src/things/subtitles-and-captions/menu.ts`, or the gear in `settings-menu` | Add the strip to the `anchor()` obstacles. The strip's own width never reads the button's position |
| `src/things/settings-menu/` | `mount(container, back)` returns `{show(), hide(), back(): boolean, keys(event): boolean, command(command, phase): boolean, remove()}` |

The `settings-menu` spec promises `mount`, one mount at a time and the "Settings unavailable" error, but names no return value. Milestone 3 adds this handle if it is missing. `hide()` cancels an unfinished drag and keeps `#settings-open` hidden. Only `remove()` brings that button back.

The seven tabs beside Map share one `mapSubview` grant. It is taken on the first move away from Map, kept between those tabs, and released on return to Map or on the framework's `close` event. The item must release it itself on `close`, because the framework does not. `mapSubview` throws "Map unavailable" when another page holds the grant, travel is pending or the map is closed, so the item catches that. The framework permanently removes a `ui.subscribe` listener that throws, so this item's listener catches its own errors. Its `back` callback runs the page's `back()`, then `resume.click()` if that returned false. Escape therefore keeps its existing path through `goBack()`.

The strip is `#pause-tabs`, placed after Resume and the CC or gear button in the document, and `#pause-page` follows it. This keeps the present Tab wrap from the credit to Resume. The item makes inert only the map elements it locked itself and unlocks only those. The framework also sets `chart.inert` for the weather page, and that must survive a visit to another tab.

### Gamepad

LB and RB reach the strip through `pads.takeMenus(owner, fn)`, which `gamepad-controls` offers to one owner. `gamepad-support` is expected to take that ownership later. From then on it sends the commands `previous` and `next` through `ui.dispatch`, and this item gives up its lease. None of `gamepad-controls` is built today, so milestone 3 needs it first for a real pad. Without it, the two commands still work through `ui.dispatch`, which today sends every map command except `back` to `settingsCommand`.

On Map, `up`, `down`, `left` and `right` act as arrow keys through `mapPress`, with a 10 px step on the chart, which is today's Shift step. Where arrows have no meaning, they move focus to the next or previous control. `accept` clicks the focused control, or drops a pin on the chart. On other tabs the page may use the command first, then the same fallback applies. Stick navigation belongs to `gamepad-support`.

### Sources and fallbacks

The last column applies when a read throws or an optional source is not built. A required feature that is missing altogether takes this menu with it, as the edge cases say.

| Page | Reads | If the read fails |
|---|---|---|
| Phone history | `messaging-backend` `threads`, `history`, `available`, `subscribe('player', fn)`; later `phone-calls` `log`, `subscribe`; `historyLines` | That group is left out. Activity is always present |
| Commitments | `city.state.data.work` and `owed` | Empty line |
| Belongings | `inventory-and-ownership` `held`, `owned`, `contents`, `load`, `subscribe` | Failure line |
| Stats | `hud-core-readouts` `read`, `subscribe`; `details`; `city.state.data.jobs` | Courier orders only |
| Save | `save-state` `capture()` for the list of records and issues, then `watch(id, fn)` for each ID in its rows and issues; `city.state.invalidWallet` | "This browser is not keeping your progress." |

None of these reads may commit, mark, move or save anything. City state sends no change notice, but it changes only in play, so Commitments, Activity and Stats read it when they are shown.

### Hooks for dependent items

| Item | Hook |
|---|---|
| `commitments-journal`, `belongings-screen`, `stats-and-skills-screen`, `help-and-controls-reference`, `save-and-load-menu` | `tab(id, mount)` with the matching ID |
| `full-map-screen` | Keeps `#chart`, `#travel` and `hud.map()`, reads `--pause-top`, and stays in the Map tab |
| `phone-calls` | `log()` and `subscribe()` fill the Calls group |
| `notification-system` | May replace the Phone history page through `tab('phone', mount)` if it merges notices with messages |
| `gamepad-support` | Commands `previous`, `next`, directions, `accept` and `back` |
| `menu-and-title-music` | `subscribe()` reports opening, closing and tab changes |

### Files, tests and tools affected

Source that uses the map screen and must keep working: `src/hud.ts`, `src/input.ts`, `src/map-settings.ts`, `src/things/subtitles-and-captions/band.ts`, `src/things/audio-mix-and-priorities/menu.ts`, `src/things/map-icon-set/maps.ts` and `views.ts`, and `src/things/hud-core-readouts/thing.ts`.

Tests to keep passing, with expected rectangles updated where the layout table changes them: `tests/conditions.mjs`, `play.mjs`, `short-map-browser.mjs`, `pin-clearance-browser.mjs`, `plaza-shortcut-browser.mjs`, `plaza-shortcut.mjs`, `audio-mix-and-priorities.test.mjs` and `response.test.mjs`.

Tools to keep passing, all under `tools/things/`: `ui-framework/map-check.mjs`, `subtitles-and-captions/checks.mjs`, `audio-mix-and-priorities/preferences.mjs` and `routes.mjs`, `localized-text-system/check.mjs` and `live.mjs`, `map-icon-set/map-check.mjs`, `player-activity-state/check.mjs` and `owners.mjs`, `game-clock/live.mjs`, `subtitles-and-captions/spatial.mjs`, `seasonal-phenology/check.mjs`, `sun-moon-ephemeris/check.mjs` and `time-of-day-lighting/live.mjs`. `ui-framework/map-check.mjs` checks the Tab wrap between the credit and Resume, which must hold. Do not edit the recorded replays in `tools/world/findings/`.

### Test surface

`walk.pauseQA` does not exist today. On loopback with `?qa`, milestone 1 delivers `read`, `trace`, `renders`, `command` and the `setup`, `subview` and `help` faults. Milestone 2 adds `source` and the other page faults, and milestone 3 adds the `settings` fault. It provides:

- `read()`: open, tab, focus, strip and page rectangles, position, yaw, pitch, camera distance, clock instant, blur and listener count.
- `trace()`: input, tab, mount, close and resume records in order.
- `renders()`: the count of world renders.
- `command(name, phase)`: sends one command through `ui.dispatch`.
- `source(name, rows)`: replaces one page's reads with fixed rows, or restores them when called without rows. For Messages the rows include availability, and for Save they are a `capture()` result. An unknown name throws. Fixed rows are kept in memory and are lost on reload.
- `fault(name)`: throws once at `setup`, `subview`, `settings` or the build of a named page. It is kept in the module, so a `setup` fault survives `walk.things.stop()` and `await walk.things.restart()`. The harness reads `read()` again after a restart, because the old object is stale.

Run a case with `node tools/things/pause-menu/check.mjs --case N --out DIR`. The tool starts its own server on a free port and stops only that process.

## Coverage

| Requested | Where it is delivered |
|---|---|
| Opens on the map | Opening rules, milestone 1, check 1 |
| Tab for Map | Milestone 1, checks 1 and 3 |
| Tabs for Phone history, Commitments, Belongings, Stats and Save | Milestone 2, checks 6 to 8 |
| Tab for Settings | Milestone 3, check 9 |
| Tab for Help | Milestone 1, check 3 |
| Today's Escape and M behaviour | Leaving rules, checks 1, 4 and 9 |
| World blurred behind | Milestone 1, check 2 |
| Game clock frozen | Milestone 1, check 4 |
| Keyboard and mouse | Milestone 1, check 3 |
| Touch | Milestone 1 for tapping, milestone 4 for every size, checks 5 and 12 |
| Gamepad | Milestone 3, checks 10 and 11 |
| Returns the player to exactly where they were | Milestone 1, check 4 |

The menu covers every place and activity that can open the map today: on foot, in cars and on cycles, indoors, outdoors and with the phone. The bus driving duty cannot open the map today, so it is not covered. Milestone 4 finishes the matrix of eight tabs, two languages, four window sizes, text at 100% and 200%, and mouse, touch, keyboard and gamepad. It also covers replacement by every dependent item.

## Art direction

The screen uses the game's own interface: dark green ground, cream text, gold for selection, the Inter face, the existing 5 to 8 px panel corners and thin dividing lines. The approved reference asset is the existing map overlay, with its chart, destination list and Resume button. Pages must look as if they were always part of it.

- The strip has words only. No icons, badges, counters or arrows.
- Selected text is cream and bold over a gold bar. Other tabs use `#d3dddc`. Focus uses the existing visible focus outline.
- Lists have one line of 16 px main text, one line of 14 px detail and a thin rule between rows. Rows that can be chosen are at least 44 px high. These are chosen to match the readable sizes in the existing panels.
- The background should be recognisable as the place where the player stopped, but no sign or face should be readable through it.
- Do not copy the look, words or layout art of GTA V or any other game.

| Budget | Limit | Working |
|---|---|---|
| Triangles | 0 added | The screen is HTML and CSS |
| Draw calls | 0 added in play or while paused | No render while idle |
| Three.js textures | 0 MB added | No canvas or image uploads |
| Browser layers for the blur | 16 MB at 1920×1080 and device ratio 1, chosen and not measured | One source and one blurred layer: 2 × 1920 × 1080 × 4 bytes = 16.6 million bytes, or 15.8 MB. Released on Resume |
| Page nodes | At most one page mounted besides Settings | 50 rows is the largest list |

Only one menu exists at a time, so the worst case is one copy of each.

## Milestones

```json
[
  {
    "title": "Tab strip, blurred pause and Help",
    "goal": "The map opens with a working strip holding Map and Help, over a blurred frozen world. Keyboard, mouse and basic touch work, the page registry exists, and leaving returns the player exactly."
  },
  {
    "title": "Phone history, Commitments, Belongings, Stats and Save",
    "goal": "Five more tabs show live data from the existing owners without changing it, each with an empty state and a plain failure line."
  },
  {
    "title": "Settings tab and gamepad",
    "goal": "The settings screen is mounted as the sixth tab with the right Escape order, all eight tabs are present, and a gamepad can reach every control on every tab."
  },
  {
    "title": "Every size, failure and replacement, with measured cost",
    "goal": "Small screens, French, 200% text, rotation, every fault, replacement by dependent items and the performance budget all pass, which completes the coverage list."
  }
]
```

## Acceptance checks

**Common start S**, the same as in `design/specs/settings-menu.md`: a fresh Chrome context with Metal, `?qa`, 960×540, device ratio 1 and empty storage. Before loading, seed `Math.random` with 12345, replace the whole `Date` class with one that starts at 19 December 2026 17:00 UTC and runs on, and answer `**/conditions` with `{clock, report: null}` for that instant. Wait for the `ready` class on `body`, for `walk.things.ready` to be true, and for fonts. Then call `walk.freeze()`, `walk.waterloo.set({sky:'Clear',minute:720})`, `await walk.go(57.8, 58.1, 1.438, 0.084)`, `walk.update(0,true)` and `walk.render()`. This is the Arts Quad at floor 5.207 m, with the follow eye at (62.590, 6.994, 58.740).

**Wide view W** has its eye at (61.632, 7.267, 58.612), looks at the player 1.2 m above the floor, and has a 76° vertical field. To record W behind the menu, set `walk.chase.camera` at S as `tools/things/ui-framework/check.mjs` does and call `walk.render()` before opening. The pinned minute and `walk.freeze()` hold the clock still, so a check that needs moving time says how it starts it.

Each check starts from S in a new context. Inputs fall on a 40 ms grid from 0 ms. Await the named `walk.pauseQA.trace()` record, then two animation frames, before each page capture. Read world pixels in the same task as `walk.render()`. Rectangles may differ by 1 px. "Unchanged" means exactly equal.

1. **Milestone 1, opening, normal and wide view.** Press Escape at 0 ms and await `open`. Expect tab `map`, focus on `#resume`, tabs Map and Help, no added world render, and the strip at x 22, y 15 to 59, ending at 761 because the CC button, or the gear if `settings-menu` is built first, is present. The chart top is 75.6. Press M and expect `resume`, no strip and focus on `#scene`. Repeat with M then Escape, with the on-screen map button, and with the phone's Map and Weather routes. Weather must open on its own page with tab `map`. Repeat once from W and capture both.
2. **Milestone 1, blur.** At S and at W, render, open the menu and capture. The computed filter is `blur(8px)`, the scale is 1 + 48 ÷ 540 = 1.089, and the ground alpha is 0.82. In a region with no text or panel, each channel lies between 82% of the ground colour and that plus 18% of white: red 0.82 × 28 = 23 to 23 + 46 = 69, green 34 to 80, blue 33 to 79. The steepest edge a blur of 8 px allows is 255 ÷ (8 × √(2π)) = 12.7 levels per px. After scaling and the ground it is 12.7 ÷ 1.089 × 0.18 = 2.1, so neighbouring pixels differ by at most 3 levels, allowing for rounding. No strip along the window edge may be flat ground colour where the world is bright. A reviewer must recognise the quad and read no sign in it.
3. **Milestone 1, moving between tabs.** Open the menu. Press E at 0 ms, Q at 200 ms, Q at 400 ms and E at 600 ms, releasing each after 40 ms. With two tabs, expect Help, Map, Help, Map. Hold E for 1,000 ms with repeats and expect one move. On the strip, Right, Left, Home and End give the same wrapping. Drop a pin at the chart centre, visit Help and return: the pin is unchanged. Digit 1 on Help does nothing. On Map, Tab from the credit still reaches Resume. Press the mouse on Help and release it elsewhere: no change.
4. **Milestone 1, exact return and frozen clock.** Setting the minute in S pins the clock, so first call `walk.clockQA.unpin()` and take `clock = walk.clockQA.live()`. Call `walk.freeze(false)` and confirm that `clock.now().instant` rises in play; otherwise the test proves nothing. Hold W for 400 ms, then press Escape while W is still held and record `read()` and the instant. Leave the frame loop unfrozen for 60 animation frames, advance the replaced `Date` by 600,000 ms and visit Help. Position, yaw, pitch, camera distance and clock instant are unchanged, so 0 ms of game time has passed. Call `walk.freeze()`, press Escape and read again: still unchanged. Step 30 frames with `walk.step(1/60)` and W still held: no movement until W is released and pressed again. Then open the weather page, choose 18:00, visit Help and resume. The clock lands on exactly 18:00:00.000 local time, 2026-12-19T23:00:00.000Z, once. Step 30 more frames: it stays there, because a chosen minute holds the clock.
5. **Milestone 1, touch and failure.** At 320×480 with a coarse pointer, tap Help, then Map, then Resume. Every target is at least 44 px high, and the world renders once if the window is turned to 480×320 while Help is open. Then resume, call `fault('setup')`, `walk.things.stop()` and `await walk.things.restart()`. Every other feature is ready, and the map opens and closes as before this item, with an opaque ground, no blur and no strip. Restart once more to bring the strip back. With `fault('subview')`, tapping Help leaves Map selected, and the next tap succeeds.
6. **Milestone 2, live pages, normal and wide view.** Use `source()` with 51 message threads, 50 lines in the first, 11 activity lines, one courier job with a fee of 12 dollars, 5 dollars owed, carried items totalling 7,250 g and 3 completed orders. Visit the five pages from S and from W. Expect 50 threads, 50 lines after choosing the first, 10 activity lines, $12.00, $5.00, 7.3 kg and 3 orders. Each page panel is (40, 67, 880, 461). Escape in an open conversation returns to its row; the next Escape resumes.
7. **Milestone 2, reading changes nothing.** With the real owners at S, record through `walk.pauseQA.read()`, which milestone 2 extends with them, the save-state `capture()` image, the inventory `audit().sequence` and every unread count. No existing test object exposes the first. Visit every page twice and resume. All are unchanged. The number of source listeners equals the number before opening.
8. **Milestone 2, empty, refused and changing sources.** With no rows, each page shows its one sentence from this spec. Set availability to false through `source()`: Messages says "Your phone is not available." and Activity remains. While row 20 has focus, call `source()` again with a new first thread: focus stays on the same person. Give Save each status in turn through `source()`, then corrupt and pending together. Expect the four sentences in the table, with the corrupt one winning.
9. **Milestone 3, Settings, normal and wide view.** This needs `settings-menu`, not built today, up to its mounting milestone. Its own checks that expect Escape to return to the map must be updated, because inside this tab Escape resumes. At S and W, open Settings from the strip. Eight tabs are present, the strip ends at 813, and neither the CC nor the gear button is shown on any tab. Start dragging Music, press Escape: the old value returns and Settings stays. Press Escape again: play resumes. Open the display page's inner row and expect the same two steps. The visible Back button goes to Map. With `fault('settings')`, the tab shows "This page could not be opened.", the existing button is on Map, and it still opens the old screen.
10. **Milestone 3, gamepad tabs.** Connect the scripted standard pad `walk.gamepadQA`, which `gamepad-controls` delivers, and advance it with its `frames(n)`, because a frozen loop does not read pads. If that item is not built, run the same steps with `command()` and leave the pad part open. Press button 9 at 0 ms and release it at 80 ms. Press button 5 eight times, 200 ms apart and 80 ms long. The tabs run Phone history, Commitments, Belongings, Stats, Settings, Help, Save, Map. Hold button 5 for 1,000 ms: one move. Button 4 from Map goes to Save. Button 1 resumes from Save in one press. With a slider drag open in Settings, button 9 cancels the drag and a second press resumes. No world action follows until each button is released.
11. **Milestone 3, gamepad reach.** Using only buttons 0, 1, 4, 5, 9 and 12 to 15, reach every enabled control on every tab, including all ten destinations, the weather page, a chart pin and each Settings section. On the chart, one press of Right moves the cursor 10 px. Unplug the pad on Stats: the menu stays on Stats and the keyboard works. Repeat the tab run through `command('next')` alone.
12. **Milestone 4, sizes and languages.** Run all eight tabs at 960×540, 1280×800, 480×320 and 320×480, in English and French, with text at 100% and 200%. That is 8 × 4 × 2 × 2 = 128 captures. At 100% the strips and first content lines match the layout table. The 1280×800 chart is y 78 to 78 + 688 = 766. The 320×480 chart is 0.755 × 480 − 178 = 184.4 px wide, and the 480×320 chart is 213.2 px. On the weather page `#source` is visible without scrolling at every size at 100%. Nothing overlaps, no word is cut except at the scrolling edge of the strip, the selected tab is fully visible, and no panel scrolls sideways. Text over a white test world has at least 4.5:1 contrast.
13. **Milestone 4, failure, restart and replacement.** Throw once in each page build: the failure line appears, the other seven tabs work, and choosing it again succeeds. Resolve a page's delayed result after leaving it: nothing changes. Lose and restore the graphics context on Help: opaque ground, then one render and the blur. Reload on Stats: the menu is closed and the next opening shows Map. For each of the six registry IDs, mount a test page while its tab is open, then remove it twice. The interim page returns, and a second owner is refused.
14. **Milestone 4, cost, normal and wide view.** On Ralph at S and at W, open the menu, visit all eight tabs and resume, 50 times. From input to the end of its task, the median is at most 16 ms and the 95th percentile at most 50 ms, the limits used by `settings-menu`. Idle on each tab for 300 frames: `renders()` rises by 0 and this item runs no script. After pass 50 there are at most two more listeners than after pass 1, and no more geometries or textures. With the menu closed, one render has the same draw calls and triangles as the build before this item, 480 to 484 calls and 3.87 to 3.90 million triangles when last recorded. Compare with the same loading order. Report browser layer memory for the blur at 1920×1080 against the 16 MB budget.
15. **Milestone 4, coverage.** Open and resume in four states:
    - Indoors at the library lift, level 2, (−25.07038, 6.788, 34.02171), yaw 2.034216. `walk.go` alone cannot reach it, so use the `pose` steps in `tools/things/ui-framework/check.mjs`, which load and enter the room and then teleport.
    - Driving, by standing beside a parked car and calling `walk.city.drive.enter(car, walk.p, walk.chase)`, the call that `tools/things/physics-and-ragdoll/cars.mjs` makes.
    - On a cycle, by standing beside one and calling `walk.cycles.act()`, stepping frames, and repeating only while `walk.cycles.mounted` is false. It may offer a helmet first.
    - Carrying a bag, with the pickup steps in `tools/things/player-activity-state/owners.mjs`.

    Each state is unchanged. Opening is refused during travel and in custody, with no strip or blur. Then run every test and tool listed under Interfaces.

## Out of scope

- Redrawing the map, new map layers, search or routes. `full-map-screen` owns these.
- The settings themselves and their storage, owned by `settings-menu`.
- A journal, item actions, skills, rebinding help, save slots and manual saving. Their own items replace the interim pages.
- Replying to messages, returning calls or marking anything read from the pause menu. The phone in play does that.
- Stick navigation and controller glyphs, owned by `gamepad-support`.
- Pause music and new interface sounds, owned by `menu-and-title-music` and `interface-sound-set`.
- A quit button, a title screen, and pausing for more than one player.
