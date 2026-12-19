# Phone handset, lock screen, home screen and app host

## Summary

When this item is finished, the player's phone is an on-screen handset that comes up at the bottom right and stays usable while walking, running, driving, riding the ION, sitting and talking. It has a lock screen with time, date, weather and the newest notifications, a paged home grid, an app switcher and one Back, Home and Recents bar. Every phone feature is an app registered through one call, `registerApp`, drawn inside a screen the shell sizes and scales, readable in hand and full screen when the player focuses on it. A phone that belongs to someone else shows its owner's lock screen and passcode pad. Today's phone menu in `src/connections.ts` becomes a set of starter apps without losing a page.

## References

- GTA V footage, "GTA V - Guide basic skill of using ifruit cell phone", https://www.youtube.com/watch?v=CDRdnGydkdM, uploaded 2017-02-23, PC, 30 fps. Frames counted by me, ±1 frame:
  - Raise: first sliver at 0:12.467 (frame 374), most of the travel done by frame 379, settled at 0:12.700 (frame 381). 7 frames = 233 ms, ease-out.
  - Selection: the header label changes from "Job List" to "Settings" in one frame at 0:13.767 (frame 413), no tween.
  - App open: hard cut between frames 479 and 480 (0:16.000).
  - Lower: starts at 1:00.100 (frame 1803), off screen at 1:00.233 (frame 1807). 4 frames = 133 ms.
  - Layout: the phone covers about 16% of screen width and 37% of height at the bottom right. A header names the highlighted app, the grid is 3 × 3, the status bar shows signal, day, time and battery, and the PC hints read "Back: right mouse, Select: left mouse". The character keeps moving with the phone up.
  - Take: the timings, the bottom-right placement, a header label instead of icon labels in hand, left click selects and right click goes back, and no movement block.
- GTA wiki, "Mobile Phone", https://gta.wiki/w/Mobile_Phone, last edited 2026-12-02, read 2026-12-19. The phone handles calls, texts, internet, photos and mission apps, GTA Online adds more, and using it still allows movement and combat. Take: a host for a growing set of small apps that never stops play.
- GTA fandom wiki, "iFruit", https://gta.fandom.com/wiki/IFruit, read 2026-12-19. Trackify appears only during a mission. Take: apps can be visible only while a condition holds.
- Apple design tips, https://developer.apple.com/design/tips/, read 2026-12-19, and WCAG 2.2 Target Size (Enhanced), https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced, 2023-10-05. Both give 44 × 44 as the target size. Take: every target is at least 44 × 44 CSS px after scaling.
- WCAG 2.2 Contrast (Minimum), https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html, updated 2026-11-16. Text needs 4.5:1. Take: all phone text, including on wallpapers.
- Apple Platform Security, "Passcodes and passwords", https://support.apple.com/guide/security/sec20230a10d/web, read 2026-12-19, says iOS adds growing delays after wrong passcodes. Elcomsoft, https://blog.elcomsoft.com/2025/01/the-evolution-of-ios-passcode-security/, January 2025, found the first delay starts after the fifth wrong entry. Android Authority, https://cellphoneplans.androidauthority.com/CellPhones/Guides/iphone-locked-out-emergency-guide, read 2026-12-19, lists 1, 5, 15 and 60 minute steps. Take: 5 free attempts, then those lockouts.
- The game at commit b09910e, run 2026-12-19 at Arts Quad (57.8 m east, 58.1 m south) at 10:00 and 22:00. Today's handset (`src/handset.ts`, `src/handset.css`) is a 304 × 494 px panel at the bottom right with a 3-column icon grid for Find work, Wallet, Local listings, Map, Weather and Activity, text rows for Timetable, Messages and other entries, a light theme by day, a dark theme from 19:00 to 07:00 and a yellow home bar. With it open, holding W for 1 s moved the player 0.00 m. Take: its colours, tints, frame, home bar and copy, without the movement block.

## Player experience

Walking across the Arts Quad at 10:00, the player presses P. In under a quarter of a second the handset slides up at the bottom right, the character's hand comes up with it, and the player keeps walking at the slower phone pace. The lock screen shows "Saturday 19 December", a large "10:00" and "16°C Clear" with a sun glyph, then one notification, "Messages · 09:52". Enter slides the lock screen away. The header over the grid reads "Find work". Arrow keys move the highlight and the header changes in the same frame, Enter opens the app almost at once, and right click or Backspace goes back. Backspace at the grid puts the phone away. The mouse still turns the camera, so the player steers around a lamp post while reading.

When a list is long, the player presses Z or clicks the expand icon. The phone grows to the centre, the world dims, the cursor appears and labels show under the icons. WASD still walks. Z again or a click outside shrinks it back.

On touch, the phone button brings the phone up beside the jump button. The stick stays, so one thumb walks while the other taps. The bottom bar has Back, a yellow Home pill and Recents.

Driving, the car keeps going and nothing brakes on its own. On the ION the player reads while the train moves. Talking to a resident, the conversation box moves left so both sit side by side, number keys answer the resident and arrows move around the phone.

A stranger's phone shows the owner's lock screen in the owner's colour and a passcode pad. After five wrong codes the pad says "Try again in 1 minute".

A good version feels like GTA's phone: instant, never stops play, readable at a glance, gone with one key. A bad version stops the player, covers the stick, shows a spinner, uses text smaller than the HUD, lists world actions such as "Steal car" as loose text rows, opens a dialog in the middle of the screen or shows the player's apps on someone else's phone.

## Behaviour and numbers

### Size and placement

- The screen is a fixed 320 × 692 sp canvas (screen points, aspect 2.1625 = 19.5:9, chosen to match current handsets). A 12 sp bezel makes the handset 344 × 716 sp. Everything scales uniformly by `s` CSS px per sp.
- In hand: handset height `H = min(max(340, 0.5 vh), 460, 0.9 vh)` CSS px (chosen: 340 keeps the smallest text above 12 px, 460 keeps the phone under half the view on tall monitors), `s = H / 716`. That gives H = 400 and s = 0.559 at 1280 × 800, 460 and 0.642 at 1920 × 1080, 422 and 0.589 at 390 × 844, and 351 and 0.490 at 844 × 390.
- Focus: `H = min(0.92 vh, 0.92 vw / 0.4804)`, centred. That gives 736 (s = 1.028) at 1280 × 800.
- Desktop in hand: right edge at `var(--right)`, bottom at `var(--bottom)`, today's corner. Touch in hand: right edge 16 px left of the visible `#jump` or `#act` column, measured on raise and resize (or `var(--right)` if neither is visible). `#stick` stays visible.
- Text in sp: caption 26 (the minimum), body 28, title 34, large title 44, lock clock 104. The smallest text is 12.7 px at s = 0.490 and 14.5 px at 1280 × 800.
- Targets: grid cells 100 × 112 sp (49 × 55 px at s = 0.490). Nav bar hit areas are 106 × 64 sp and extend 16 px below the frame, so they are at least 47 px tall.

### Motion

- Raise: translate from 110% of H below rest to rest in 233 ms, cubic-bezier(0.2, 0.8, 0.2, 1) (GTA). Lower: 133 ms, cubic-bezier(0.4, 0, 1, 1) (GTA). P during either reverses from the current position, over the full duration times the fraction already covered.
- Highlight and header change in the input's frame (GTA).
- App open, close and Back: 100 ms crossfade with the incoming page scaling from 0.96 to 1 (chosen: GTA cuts in one 33 ms frame, and 100 ms keeps the speed without a jump cut).
- Unlock: the lock screen slides up out of the screen in 180 ms over the fading-in grid (chosen: slightly longer than an app open, so it reads as a separate event).
- Focus in or out: 200 ms, same easing as the raise, with the world dimming to 35% black (chosen: reads as a move and stays under a raise plus an open).
- `prefers-reduced-motion: reduce`: every move becomes an 80 ms fade.

### Status bar

44 sp tall on every page. Left: 24-hour `HH:MM`, 26 sp, Inter 600. Right: four signal bars, 4 sp wide, 6, 10, 14 and 18 sp tall, 2 sp apart, unlit bars at 30% opacity, and a 30 × 14 sp battery glyph filled to the charge, red `#D23B32` at 20% or below. At signal 0, "No signal" in caption size replaces the bars.

### Lock screen

- Background: the owner's wallpaper with white text. The player's is `#2F5D50`. A foreign owner gets colour `ownerId mod 8` from `#2F5D50`, `#3B4A6B`, `#5A3E5D`, `#6B4A2F`, `#2E5A73`, `#4E5B31`, `#6A3B3B`, `#3D3D46`, so each colour covers an eighth of owners (chosen: each gives white text at least 4.5:1).
- Date at y = 84 sp, 28 sp, "Saturday 19 December". Clock at y = 118 sp, 104 sp, Inter 700, letter spacing −0.02 em. Weather at y = 240 sp, 28 sp: a glyph and "16°C Clear", rounded, never "−0°C". Glyphs for the six skies in `src/weather.ts`: Clear sun, Partly cloudy sun and cloud, Overcast cloud, Fog three lines, Rain cloud and drops, Snow cloud and flakes.
- Notices from y = 300 sp: rows 100 sp tall, 8 sp apart, on 20% black with a 20 sp radius. Each has a 40 sp app icon, a caption "App · HH:MM" and one body line with title and preview cut by an ellipsis. Newest three show, then "+N more" if there are more.
- Own phone: no passcode. Up, Enter, a left click or tap on the screen, or a 60 sp swipe up unlocks it. Down moves into the notices, and Enter on one unlocks and calls its `open`.
- Raising the own phone less than 10 s of play time after the player lowered it with P, Escape, Backspace or `#phone` skips the lock screen and returns to the last page (chosen: a second glance while walking should cost no extra press). If an app lowered the phone itself, for example "Track job", the next raise goes to the lock screen as usual.

### Home grid

- 3 columns × 4 rows = 12 apps a page, column pitch 100 sp from x = 10 sp. Icons are 76 sp squares with an 18 sp radius in the app's tint, with a 40 sp white line glyph. The highlight is a 92 sp rounded square at 14% ink (light) or 18% white (dark).
- In hand: a header at y = 56 to 100 sp names the highlighted app in title size, icons have no labels, the grid starts at y = 116 sp with a 112 sp row pitch. In focus, or whenever `s ≥ 0.75`: no header, caption labels under the icons, the grid starts at y = 56 sp with a 132 sp row pitch.
- Page dots: 10 sp, 14 sp apart, at y = 604 sp, only with two or more pages. Right from the last column goes to the next page.
- Order by `order` (0 to 999), then name. Apps whose `visible` is false are left out. The highlight stays on its app, otherwise on the app now in its slot, otherwise on the last app.
- Badges: a 30 sp `#D23B32` circle at the top right with white 1 to 99 or "99+", or a 16 sp dot for `true`.
- Theme: light `#EDF1ED` with ink `#172824` from 07:00 to 18:59, dark `#222D39` with `#F8F9FA` from 19:00 to 06:59, as `handset()` does today. Risky choices use `#A72728` light and `#FFABA1` dark.

### Pages, nav bar and switcher

- App pages: title at y = 56 sp, content from y = 104 to 628 sp, scrolling 72 sp per arrow, wheel notch or drag. `host.page({title, text, choices})` matches today's `Connections.show`: body text with line breaks kept, then 72 sp choice rows separated by 1 sp lines at 18% ink. Pages have no back arrow of their own.
- Nav bar, 64 sp at y = 628 sp: Back chevron on the left, the yellow `#E7C23A` 96 × 10 sp Home pill in the middle (today's home bar) and Recents on the right. Back calls the app's `back()`. If it returns false the grid shows, and Back at the grid lowers the phone. Home shows page 1 with the first icon highlighted.
- Switcher: the 6 most recent apps, newest first, in 96 sp rows with a 56 sp icon, the name in body size, the current page title in caption size and a 44 px "✕" that removes the row. At most 3 apps stay live. Opening a fourth closes the least recent one, which reopens fresh next time.

### Input

- Desktop in hand: P raises and lowers. Escape lowers without pausing, as today. Arrows move the highlight and stop turning the camera, while the mouse still looks. The wheel steps the highlight or scrolls. Left click or Enter selects, right click or Backspace goes back, Tab toggles the switcher and Z toggles focus. Digits 1 to 9 open the nth app on the page or pick the nth choice, and on the own lock screen they unlock and open the nth app on page 1, as today's P then 1 does. They do this only when no city dialog is open, because the dialog keeps its digits. WASD, Shift, Space and E work as normal.
- Desktop focus: pointer lock is released, hover moves the highlight, and the same keys work. A click outside the handset, or Z, returns to in hand, and the next click in the scene relocks the pointer.
- Touch: `#phone` raises and lowers. Taps select, a drag scrolls, the nav bar does Back, Home and Recents, a 60 sp swipe up from the nav bar goes Home, and a 44 px expand icon at the frame's top right toggles focus.
- When an app focuses a text field, focus turns on and keys go to the field, so WASD stops moving the player until the field blurs.

### Sounds

`phone-raise` and `phone-lower` at the start of each move, then `select`, `back`, `unlock`, `error` on a wrong passcode and `notification` on a notice posted while up, all from interface-sound-set. They stay silent until that item exists.

### Starter apps

Today's phone pages become these apps in `src/things/phone-shell/legacy/`. Each calls today's function with its pages routed into the phone and keeps today's copy.

| Order | Name | Tint | Opens | Visible when | Badge |
|---|---|---|---|---|---|
| 10 | Find work | `#C87510` | `jobs()` | always | dot while `data.work` is set |
| 20 | Wallet | `#177866` | `wallet()` | always | dot while `data.owed > 0` |
| 30 | Local listings | `#785BC2` | `listings()` | always | none |
| 40 | Map | `#2875C0` | lowers, then `map(false)` | always | none |
| 50 | Weather | `#2679AA` | lowers, then `map(true)` | always | none |
| 60 | Activity | `#C44249` | the Activity page | always | none |
| 70 | Messages | `#2F8F5B` | `devices.inbox()` | always | unread count |
| 80 | Timetable | `#5B6ABF` | `learning.page()` | `city.learning` is set | none |
| 90 | Recovery | `#B0466E` | `city.recovery()` | `data.health` is set | dot |
| 100 | Art club | `#8A6D1F` | the East Gazebo page | `data.picnic` is unchecked | none |
| 110 | Car share | `#4F7F2A` | `vehicle(car)` for the nearest car | a parked non-traffic car is in range and the player is on foot | none |
| 120 | Bag | `#7A5C3E` | Unpack or Throw, Put down satchel, Take without paying | one of those applies | none |
| 130 | Devices | `#55606A` | Open laptop, Leave phone on desk | the laptop is owned or the player is at the Dana Porter workstation | none |

Find work reads "Current job" during a job, as today. Bag, Devices and Car share gather the world actions that sat loose on today's page until held-item-use, interaction-arbitration and vehicle-keys-and-access take them.

### Budgets

One phone is rendered at a time, with at most 400 DOM nodes. The in-world texture is one 160 × 346 px canvas, redrawn at most 4 times a second while up and once per page change, never while lowered. Mean frame time with the phone up and idle stays within 0.5 ms of lowered over 600 frames at 1280 × 800 at Arts Quad, with at most 1 extra draw call.

## States and edge cases

### States

`pocket` → `raising` → `locked`, `home` or `app` → `lowering` → `pocket`, with flags `focus`, `switcher` and `ear`. `dead` and `absent` replace the content.

- `raising`: up to 4 inputs are buffered and applied in order at rest, so P then Enter typed fast still unlocks.
- `ear`: phone-in-hand holds the phone to the ear during calls. The overlay stays in hand so the call screen reads, as in the GTA footage from 0:51 to 1:00.
- `dead` (battery 0): a black screen with an empty battery glyph for 1.5 s, then it lowers.
- `absent` (no phone held): a 2 s toast "No phone", except for the cases under "Without a phone".

### One press

P keydown at t = 0. If `activity.allows('phone')` is false, a 2 s toast names the reason ("Hands full" when carrying with both hands) and nothing else happens. Otherwise `phone:raise` fires at t = 0 and phone-in-hand starts the arm at the same moment. `phone:raised` fires at 233 ms, and from then `shell.state.up` is true. A second P before 233 ms reverses and fires `phone:lower`. `phone:lowered` fires at the end of a lower. `phone:app-open` fires when an open starts, and the app's first page counts as final from then.

### Activities

- Allowed: standing, walking, running (dropping to phone-in-hand's gait), seated, riding (`phys.riding` on the ION, buses later) and driving. The `drive.braking = true` line in today's `phone()` is deleted, so the car no longer brakes.
- Carrying with both hands (satchel, books box): "Hands full". One hand: allowed.
- Fighting: raising is refused, and a punch thrown or taken while up lowers the phone in 133 ms. Swimming and climbing: refused, and entering either lowers the phone at once.
- Detained: the phone is police property, and P opens today's custody review.
- Menus (pause, map, lift panel): the overlay hides at once and keeps its page. It comes back on that page when the menu closes, if it was up. Fast travel and `go()`: lowers at once and closes the switcher.
- Talking: with the city dialog (`#phonePanel`) and the phone both open, the dialog's right edge sits 24 px left of the handset. Digits go to the dialog, other keys to the phone, and mouse clicks to whichever is clicked.

### Ownership

- The shell shows the phone in hand per inventory-and-ownership, and held-item-use decides which of two phones that is.
- Foreign phone: owner's lock screen, wallpaper and notices, and a 4-digit pad of 3 × 4 keys at 88 × 88 sp. A wrong entry shakes the dots 8 sp three times over 300 ms. After the 5th, 6th and 7th wrong entries the pad locks for 1, 5 and 15 minutes, and after the 8th and later ones for 60 minutes, all in play time, showing "Try again in N minutes" rounded up. The right code shows the owner's grid from apps stolen-device-contents registers. Until that item exists no code is right.
- Phone taken while up (snatch, pickpocket, arrest): the phone lowers at once, every live app's `close()` runs, the switcher clears, and the next P finds `absent` or the next phone.

### Without a phone

These keep today's dialogs. With `data.devices.left` or `revoked` set, P opens today's "Devices" dialog (Rest, Open laptop, Pick up phone, Use computer). At the biryani till with the phone away, P opens Shifts. The Laptop and Computer clients keep the city dialog until laptop-desktop-shell exists.

### Signal and battery

Apps with `needsSignal: true` open to a "No signal" page at signal 0, and already open ones see `host.signal` drop. Starter apps declare false, so nothing working today stops.

### Failures and late results

An app that throws in `open`, `render` or a handler shows "Couldn't open NAME" for 2 s, then the grid. After 3 failures in a session its icon shows at 40% and does nothing. Each open gets a token, and results that arrive after the player left are dropped because `host.alive` is false. A duplicate `registerApp` id returns false with one logged error. Registrations before setup queue in order.

### Time, weather, season and reload

Clock and date update each game minute through `waterloo.onChange` (later game-clock). The weather line updates when the sky or rounded temperature changes. The theme switches at 07:00 and 19:00 while up. Season changes nothing. Saved under `phone-shell`: last app and page, home page, recents, up to 20 notices (oldest dropped), and each foreign phone's failures and remaining lockout seconds. After reload the phone is in `pocket`, and the first raise shows the lock screen.

## Interfaces

### Provided

- `registerApp(app): boolean` from `src/things/phone-shell/index.ts`, with `app = {id, name, order, tint, glyph, visible?(ctx), badge?(ctx), needsSignal?, owner?, open(host)}`. `glyph` is an SVG path on a 32 × 32 grid stroked white at 2. `owner` is a resident id for foreign-phone apps. `open` returns `{render?(), back?(): boolean, close?(), tick?(dt)}`.
- `host`: `screen`, `page({title, text, choices})`, `list(rows)`, `setTitle`, `requestFocus`, `lower`, `home`, `alive`, `signal`, `battery`, `minute`, `owner`, `isOwn`.
- `shell.post({app, title, preview, minute, priority, open?})` returns an id, and `shell.dismiss(id)`. notification-system becomes the main caller.
- `shell.present(appId, args)` raises the phone and opens an app, for incoming calls. `shell.toggle()`, `shell.lower(instant)`, `shell.setFrame()` (for phone-handset-variety) and `shell.state = {up, phase, focus, appId, ownerId}`.
- Window events: `phone:raise`, `phone:raised`, `phone:lower`, `phone:lowered`, `phone:app-open` `{id}` and `phone:focus` `{focus}`.
- QA: `walk.phoneShell` with `force({signal, battery, owner})`, cleared by `force({})`.

### Used (no dependency spec exists yet, so each wishlist want line is the contract)

- ui-framework: tokens, focus rings and shared input routing. Fallback: `--phone-*` custom properties in `src/things/phone-shell/phone-shell.css` for it to adopt.
- player-activity-state: `allows('phone')`, `current` and `on('change')`. Fallback from today's flags: `drive.car` driving, `phys.riding` riding, `life.seat` seated, `crowd.encounters.carrying` or `homes.carrying` carrying with both hands, `data.custody` detained, `paused`, `travelling` or `lift.visible` in a menu.
- inventory-and-ownership: the held `{id, kind: 'phone', owner}` and a change event. Fallback: the own phone is held unless `devices.left` is set.
- phone-in-hand: `raise()`, `lower()`, matching events, `ear` and `setScreen(canvas)`. Fallback: the overlay keeps its own timing and draws no world texture.
- phone-network-and-numbers: `signal()` 0 to 4 and `battery()` 0 to 1. Fallback: 4 and 1.
- Time and weather: `waterloo.value.minute`, `sky` and `celsius` in `src/weather.ts`, until game-clock and weather-system.

### What moves from today's phone

- `src/connections.ts`: `phone()` opens the grid and its choice list becomes the starter apps. `show()` draws into the phone via `host.page` when a phone app calls it, otherwise into `#phonePanel`. `open` means "city dialog open" only, so the controls' pause check in `src/main.ts` no longer stops the player for the phone. The keydown handler hands P, digits and arrows to the shell while it is up. `#phone` calls `shell.toggle()`.
- `src/handset.ts` and `src/handset.css` are deleted in milestone 2, and their look moves to the shell's CSS.
- `src/device-services.ts`, `src/learning.ts`, `src/recovery.ts` (including its "Phone → Recovery" toasts) and `src/picnic-view.ts`: same calls, reached through apps.
- `src/main.ts`: `go()` also calls `shell.lower(true)`, and custody P review stays. `src/main.css`: `.in-call` stays for the dialog, and a new `.phone-up` class hides only the crosshair and `#help`. `index.html`: add `<section id="phoneShell" hidden>`.
- `tests/play.mjs`, `tests/contact.mjs`, `tests/learning-play.mjs` (which reads the Timetable digit from button order), `tests/shifts-play.mjs`, `tests/recovery-play.mjs`, `tests/custody-play.mjs` and the five `tools/world/findings/*/replay.mjs` scripts that press P: their choose helpers search `#phoneShell, #phonePanel`, and digits keep their meaning. `tests/household-play.mjs` and `tests/response-play.mjs` use the dialog and stay the same. The stub servers in `tests/recovery-play.mjs`, `tests/shifts-play.mjs`, `tests/learning-play.mjs` and `tests/repairs-play.mjs` append `src/things/phone-shell/phone-shell.css` where they append `src/handset.css` today.
- Saved `waterloo.city.1` values (`devices.left`, `revoked`, `inbox`) are read as they are, so no migration is needed.

## Coverage

The shell is one interface wherever the player is: all of Waterloo and Kitchener, indoors, underground, in lifts, on the ION and in cars, with no per-place data. Instances: the player's phone, plus at most one foreign phone shown at a time. Variants: own or foreign (eight wallpapers, uniform by owner id), light or dark (12 hours each), in hand or focus, desktop or touch, portrait or landscape. The last milestone checks all ten fast-travel places in `src/hud.ts`, the ION and the Dana Porter lift.

## Art direction

- A plain slab with a 12 sp bezel in `#202324` (dark theme `#151C23`), a 52 sp outer radius, a 42 sp screen radius and today's shadow `0 12px 35px #09121d45`. No logo, notch art or brand text.
- Inter 600 and 700. Flat tint squares with white 2-unit line glyphs: keep today's six paths from `src/handset.ts` and draw Messages, Timetable, Recovery, Art club, Car share, Bag and Devices in the same weight. No gradients, blur or glow. The focus dim is flat black.
- In world, the shell supplies only the 160 × 346 canvas (0.22 MB). Mesh, materials and triangles belong to phone-in-hand, so the shell adds 0 triangles and no draw calls of its own.
- Reference to render beside it: today's handset at Arts Quad (57.8 east, 58.1 south, yaw 1.438, pitch 0.084, 10:00, Clear, 1280 × 800), and the `Mobile` model in `public/assets/device-models.glb` for the world screen.

## Milestones

```json
[
  {"title":"Handset overlay that hosts today's phone while walking","goal":"Add #phoneShell with the frame, in-hand sizing, status bar, 233 ms raise and 133 ms lower with reversal, P, Escape and #phone, and route today's phone pages into it through host.page so the player keeps moving. Delete the driving brake and add .phone-up."},
  {"title":"App registry, home grid and starter apps","goal":"registerApp, the paged 3 × 4 grid with header, badges, visibility, ordering and digits, and the 13 starter apps. Delete handset.ts and handset.css and update the listed tests and QA scripts."},
  {"title":"Navigation, nav bar and app switcher","goal":"Arrows, wheel, left and right click, Enter and Backspace, the Back, Home and Recents bar, back stacks, the 6-entry switcher with 3 live apps, 100 ms crossfades and buffered input during the raise."},
  {"title":"Focus mode and touch layout","goal":"Z and the expand icon toggle focus with labels, a free cursor, the 35% dim and text-field capture. Place the touch phone beside the jump column with 44 px targets."},
  {"title":"Lock screen with time, date, weather and notices","goal":"Lock layout, the weather line, shell.post and dismiss, three notices with +N more, unread Messages as notices, unlock inputs, the 180 ms unlock and the 10 s skip."},
  {"title":"Activity, dialog and menu rules","goal":"Activity rules for every state, side-by-side layout with the city dialog, digit routing, fast travel and pause handling, and the refusal toasts."},
  {"title":"Ownership, foreign lock screens, signal and battery","goal":"Absent and dead states, foreign lock screens, the passcode pad and lockouts, snatch while up, signal-gated apps, failure isolation, late-result tokens and saved state."},
  {"title":"In-world screen, performance and whole-map coverage","goal":"Feed the 160 × 346 canvas to phone-in-hand at up to 4 Hz, meet the budget, and pass at all ten fast-travel places, on the ION and in the Dana Porter lift."}
]
```

## Acceptance checks

Setup for every check: `npm run build`, `node tools/server.mjs`, open `/?qa`. Before load, fulfil `/conditions` with `{report: {time: now, wind: 4, direction: 90, code: 0, rate: 0, cloud: 0, celsius: 16}}`, set localStorage `waterloo.atmosphere.v1` to `{"minute":600,"sky":"Clear"}`, and clear `waterloo.city.1` and the `phone-shell` save. Wait for `body.ready` and `window.walk`. Places are metres east and south with yaw and pitch in radians for `walk.go`. "Player view" is the default chase camera at 1280 × 800, which follows the player without mouse input. "Wide view" is 1920 × 1080 with `walk.chase.distance = 6`. Wait on `phone:*` events, never frame counts. Arts Quad means 57.8, 58.1, yaw 1.438, pitch 0.084.

1. Milestone 1, player view. Arts Quad. Press P and wait for `phone:raised`. The handset is 192 ± 2 px wide and 400 ± 2 px tall, 36 ± 1 px from the right edge and 38 ± 1 px from the bottom. "Available for work in Waterloo" is inside `#phoneShell`, and the status bar reads "10:00".
2. Milestone 1, wide view. Arts Quad. Raise the phone, then hold W for 1000 ms. The player moves at least 0.8 m, the handset stays fully on screen and the minimap is uncovered.
3. Milestone 1, edge case. Arts Quad. `phone:raise` to `phone:raised` takes 233 ± 20 ms. Press P, then P again 100 ms later: `phone:lowered` fires within 80 ms of the second press, with no `phone:raised`.
4. Milestone 1, edge case. Stand at 98.32, 128.6, yaw −1.571, pitch 0.1, beside the SUV at 96.12, 128.60. Press P, choose "SUV", then "Get keys · $12", and wait for `walk.city.drive.car`. Lower, hold W 1500 ms, raise, hold W 1000 ms more. `drive.braking` stays false and speed never drops to 0 during the second hold.
5. Milestone 2, player view. Arts Quad. Press P and Enter. The grid shows Find work, Wallet, Local listings, Map, Weather, Activity, Messages and Timetable in that order, the header reads "Find work", there are no icon labels, and icons are 42.5 ± 1 px.
6. Milestone 2, wide view. Arts Quad. Register 14 test apps with orders 200 to 213. Two pages and page dots show, and Right at the third column moves to page 2.
7. Milestone 2, edge case. Arts Quad. Registering id `wallet` again returns false and the grid keeps one Wallet. Take a job through Find work → Food delivery: the first label reads "Current job" and shows a dot. Lower with "Track job", press P then 1: the lock screen unlocks and the job page opens, as `tests/shifts-play.mjs` expects.
8. Milestone 3, player view. Arts Quad. Press P, Enter, Right, Right, Down. The header reads "Activity" in the frame of the last press. Enter fires `phone:app-open` with id `activity`. Backspace returns to the grid, and Backspace again fires `phone:lower`.
9. Milestone 3, wide view. Arts Quad. Open Wallet, Activity, Messages and Local listings with Home between, then Tab. The switcher lists Local listings, Messages, Activity and Wallet. Exactly 3 apps are live, and Wallet's `close` has run.
10. Milestone 3, edge case. Arts Quad. Press P, Enter and Right within 150 ms, before `phone:raised`. At `phone:raised` the grid shows with Wallet highlighted.
11. Milestone 4, player view. Arts Quad. Raise, unlock, press Z. Within 250 ms the handset is 736 ± 2 px tall and centred, labels show, `document.pointerLockElement` is null, and the scene's mean luminance outside the handset drops by at least 30%.
12. Milestone 4, wide view. Touch, 390 × 844 at 2×, Arts Quad. Tap `#phone`. The handset is 422 ± 2 px tall, its right edge is at least 16 px left of `#jump`, and `#stick` is visible. A 1000 ms upward stick drag moves the player at least 0.8 m with the phone up.
13. Milestone 4, edge case. Arts Quad. Open a test app with a text field in hand. Focus turns on, typing "wasd" fills the field, and the player moves under 0.05 m.
14. Milestone 5, player view. Arts Quad. Raise the phone. The lock screen reads today's date, "10:00" and "16°C Clear" with the sun glyph, and every text has at least 4.5:1 contrast.
15. Milestone 5, wide view. Arts Quad. Post 5 notices with minutes 601 to 605. Three rows show, minute 605 first, then "+2 more". Down then Enter unlocks and runs that notice's `open`.
16. Milestone 5, edge case. Arts Quad. Unlock, lower, wait 5 s, raise: the grid shows without the lock screen. Lower, wait 11 s, raise: the lock screen shows. `walk.waterloo.set({minute: 1139, sky: 'Clear'})` shows a light lock screen reading "18:59". Minute 1140 switches it to "19:00" and dark within one frame, without lowering.
17. Milestone 6, player view. Board the ION with the sequence in `tests/play.mjs` (train 0 at `runs[0].end + 13.81` s, stand 2.039 m from car pose 3, hold W for 64 steps, then 27 steps) until `walk.phys.riding` is true. Raise the phone: `phone:raised` fires and riding stays true for 300 more steps of 1/24 s.
18. Milestone 6, wide view. Arts Quad. Call `walk.city.show('Test', 'Line', [['One', f1], ['Two', f2]])`, then raise the phone. The dialog's right edge is 24 ± 2 px left of the handset, pressing 1 calls `f1`, and Right moves the phone highlight with the dialog still open.
19. Milestone 6, edge case. Arts Quad. Set `walk.crowd.encounters.carrying` to the first id in `walk.crowd.selected` and press P: "Hands full" shows for 2 s and no `phone:raise` fires. Reset it to undefined, raise and call `walk.travel(1)`: the phone is hidden without animation before the flight starts.
20. Milestone 7, player view. Arts Quad. `force({owner: 812345})` and raise: the background is `#3B4A6B` (mod 8 = 1, the second colour), the time matches the player's, and the pad shows. `force({owner: 812348})` (mod 8 = 4) gives `#2E5A73`.
21. Milestone 7, wide view. Same phone as 812345. Enter 0000 five times: the dots shake each time, and after the fifth the pad reads "Try again in 1 minute". After a reload the lockout remains with at least 50 s left.
22. Milestone 7, edge case. Own phone. `force({battery: 0})` then P: a black screen with an empty battery for 1.5 ± 0.1 s, then `phone:lowered`. `force({signal: 0})`: a `needsSignal` test app opens to "No signal" and Find work still opens. A test app that throws in `open` shows "Couldn't open Test", and the grid returns within 2.1 s.
23. Milestone 8, player view. Arts Quad with phone-in-hand built. Raise: the phone mesh's screen map is the shell's 160 × 346 canvas, and it changes within 250 ms of a page change.
24. Milestone 8, performance. Arts Quad, 1280 × 800. Mean `walk.info().ms` over 600 frames lowered and over 600 frames up and idle differs by at most 0.5 ms, `calls` rises by at most 1, `#phoneShell` has at most 400 nodes, and the canvas redraws at most 4 times a second.
25. Milestone 8, wide view and coverage. For each of the ten `places` in `src/hud.ts`, `walk.travel(i)`, wait for arrival, then raise and unlock. The grid shows, the time matches `walk.waterloo.value.minute`, and the console has no errors. Then reach the Dana Porter lift as `tests/play.mjs` does, raise on Wallet and open the lift panel: the phone hides while `walk.lift.visible` is true and returns on Wallet when it closes.

## Out of scope

- Arm pose, phone mesh, glow, gait, collisions and call-to-ear: phone-in-hand.
- Signal and battery simulation, numbers, plans and bills: phone-network-and-numbers.
- Notification priority, banners, do-not-disturb and history: notification-system.
- Contacts, calls, messages, camera, gallery, maps, transit, banking, calendar, weather app, settings, wallpapers and ringtones: their phone-* items.
- Unlocking residents' phones and their contents: stolen-device-contents. Handset models and cases: phone-handset-variety. Laptop and computer clients: laptop-desktop-shell. Conversation layout beyond side by side: conversation-interface. Emergency calls from the lock screen: phone-emergency-calls.
