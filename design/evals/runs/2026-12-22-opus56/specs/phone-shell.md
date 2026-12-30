# Phone handset, lock screen, home screen and app host

## Summary

P brings the phone up at the lower right while the player keeps walking, cycling, riding or talking. It shows a lock screen with the time, date, weather and notifications, then a home grid of apps with back, home and a switcher. F brings the same phone close for mouse, touch and typing. The phone in the avatar's hand shows the same screen in the world. Every app registers through one function and describes its pages once; the shell draws them in all three places. A resident's phone opens on their own lock screen, with their wallpaper, notifications and passcode.

## References

Footage was stepped frame by frame; times are media times.

- [GTA 5 Gameplay: Michael's Phone](https://www.youtube.com/watch?v=fK3DZzWqRLY), 2013-09-16, 30 fps. Raise: overlay first visible 11.044 s, near rest 11.345 s (9 frames), settled 11.445 s (12 frames, 0.40 s). The phone in the hand appears at 11.245 s, 6 frames after the overlay. Turning sideways for email runs from 15.115 to 15.449 s (10 frames). Take the lower-right place, the raise and the avatar looking down.
- [Opening the phone in GTA 5 on PC](https://www.youtube.com/watch?v=Ww2Z7hM1ym8), 2023-08-05, 60 fps. Raise 24.417 to 24.817 s (24 frames). Lower 42.333 to 42.500 s (10 frames, 0.17 s). Arrow keys move the highlight.
- [GTA VI, walking with the phone](https://www.youtube.com/watch?v=uUmfqgyVn_E), 2026-12-12, 60 fps. At 8.976 s the handset covers 66% of the view height and 22% of its width while the player walks beside traffic. Take that size, and the order: time and temperature, card, four-column grid, unread dots, highlighted app's name.
- [How to Use Contacts in GTA 6](https://www.youtube.com/watch?v=wT99H5PeFe0), 2026-11-22, 60 fps. Opening an app is a crossfade from 21.450 to 21.633 s (11 frames, 0.18 s).
- [GTA 6 Free Roam: Phone lock screen](https://www.youtube.com/watch?v=K3inD-2zlNE), 2026-12-13. From 5.74 to 8.74 s the player holds a locked phone with six dots, a keypad and a padlock. Take the locked phone as an object you are stuck outside of.
- [All Things How: the phone in GTA 6](https://allthings.how/gta-6-how-to-use-phone-call-contacts/), updated 2026-12-10. One back button leaves a page inside an app and exits on the home screen.
- [Ontario: distracted driving](https://www.ontario.ca/page/distracted-driving), updated 2025-07-16. Holding a phone while driving is illegal, including at a red light.
- Passcode waits: [Android Authority](https://cellphoneplans.androidauthority.com/CellPhones/Guides/iphone-locked-out-emergency-guide) (seen only as a search summary) gives 1, 5, 15 and 60 minutes; [Engadget](https://engadget.com/2242786/iphone-unavailable-message-how-to-fix), read 2026-12-22, puts the first after five wrong codes.
- [CNA: 555 numbers](https://cnac.ca/other_codes/555/555_line_numbers.htm), read 2026-12-22. 555-0100 to 555-0199 are set aside for film and television. Use only these.
- WCAG 2.2 [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) (44 px) and [contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) (4.5:1).

In the current game P opens `#phonePanel.handset`, 304 by 494 px. Measured 2026-12-22: with it open, W moves the player 0 m in 1 s (1.78 m without), and a bike or car stops. Removing that is the main job.

## Player experience

Walking across the Arts Quad, the player taps P. The phone slides up at the lower right and settles, the avatar looks down at it, and the path stays visible. The lock screen says 1:00, Tuesday, December 22, 4° Clear, with a message under it. Often that glance is enough and P puts it away. Otherwise arrows open the home grid and move a gold ring between icons, and Enter or left click opens one. The mouse still turns the camera and WASD still walks.

F brings the phone close to read or type. The view behind dims, but people still walk past. F or Esc returns to walking size on the same page.

A phone picked up from a bench is not the player's. It has someone else's wallpaper, a text from "Mom" and six empty dots. Wrong guesses shake them.

Good: raising is immediate, your page is still there, and the world never stops. Bad: the player freezes, the phone covers the avatar, text needs squinting, a failed app leaves a blank screen, or the phone in the hand shows a different page.

## Behaviour and numbers

C marks a chosen value, with its reason. `u` is a phone layout unit; sizes in u are chosen to fill the screen legibly. Seconds advance with the game's `update(dt)`, never CSS transitions, so frozen captures repeat exactly.

### Three views of one session

- **World**: a 360 by 750 px canvas texture on the handset mesh.
- **Raised**: DOM. Outer height `H = max(0.66·vh, min(440, vh−24))` px, right edge at `var(--right)`, bottom edge at `max(24px, safe area)`.
- **Focused**: DOM. Centred, `H = 0.92·vh`, width at most `vw−16`, 35% black behind it (C, keeps the world visible).

Outer width is `W = H·75/151`, the existing mesh's proportions. The screen is 0.92·W wide at 360:750. On portrait touch, raised `W` is at most `vw − 162`, which clears the movement stick at 24 to 138 px, and `H` follows. When `vh < 500` and the view is landscape, the focused phone turns sideways: long side `min(0.92·vw, (vh − 16)·151/75)`, layout 750 by 360 u. It turns in 0.33 s (GTA V).

Raised layout uses the widest legible density. `s` is screen width in px over the density width.

- Wide, 360×750 u, when s ≥ 0.74: 4 columns, 5 rows, dock of 4; list rows 60 u; text 15 u or more.
- Compact, 280×583 u, else when s ≥ 0.70: 3 columns, 3 rows, dock of 3; rows 64 u; text 16 u or more.
- Mini, 220×458 u, otherwise: 2 columns, 3 rows, dock of 2; rows 64 u; text 16 u or more.

Results: 1440×900 gives 295×594 px, wide, s 0.754; 1280×720 236×475, compact, 0.776; 390×844 touch 228×459, compact, 0.749; 844×390 touch 182×366, mini, 0.760; 640×360 167×336, mini, 0.698. Text is at least 11 px. Touch targets are at least 64 u, so at least 44 px. The smallest supported view is 360 px either way. Focused views use 360 u; sideways the content column is 480 u, centred, with 7 grid columns.

### Raise, lower and focus timeline

- **0**: Ask whether raising is allowed. Emit `phone:raise`. Arm starts for the pocket
- **0.05 s**: Handset enters from below, offset 105% of H, tilted 6° clockwise
- **0.20 s**: Input accepted. The last input pressed between 0 and 0.20 s is applied now
- **0.25 s**: Mesh visible in the hand (GTA V: 0.20 s after the overlay)
- **0.35 s**: Handset at 2% of H above rest, tilt 0 (ease-out cubic from 0.05 s). If P is still held, show home instead of the lock screen
- **0.45 s**: At rest. Emit `phone:raised`

Lowering accelerates out over 0.17 s (GTA V), stops taking input at once and emits `phone:lowered` at the end. P before 0.45 s reverses in 0.17 s times the fraction risen, at least 0.03 s. P while lowering raises from the current position. Focus and unfocus take 0.25 s (C, slower than an app so it reads as moving the phone). An app grows from its icon with a crossfade in 0.18 s. Back takes 0.14 s and the switcher 0.20 s (C, back should feel lighter than opening). Reduced motion makes each a 0.08 s crossfade.

### Input

- **Raise or lower**: P or `#phone`. Touch: `#phone`, a 44 px close button, or a swipe down from the status bar of at least 80 u.
- **Focus or unfocus**: F. Touch: a 44 px expand button left of the handset's top, above the close button.
- **Move highlight**: arrows; wheel, one item per 100 units of `deltaY`; hover when focused.
- **Select**: Enter, left click, or digits 1 to 9 for the nth item. Touch: a tap under 0.40 s and 11 px of travel.
- **Back**: Backspace, right click, header arrow. Touch: header arrow, or swipe right from the left 24 u, at least 60 u.
- **Home**: hold Backspace 0.40 s, or click the home bar. Touch: swipe up from the bottom 24 u, at least 80 u.
- **App switcher**: Tab. Touch: the home swipe held still for 0.35 s.

While raised, the phone takes only these inputs; WASD, Space, E, T, M and mouse look still play the game. While focused, the pointer is free and the phone takes every key. On a passcode keypad digits 0 to 9 type. When a conversation panel is open, digits go to it; arrows, Enter and clicks still go to the phone. Selecting a text field while raised focuses first. In a field every letter types, Backspace edits and Esc leaves. The highlight wraps in a list and moves down from the grid into the dock.

Shift held 0.25 s while moving lowers the phone and then runs (C, 0.25 s forgives a tap). On touch a full stick push only walks while the phone is up, because thumbs push to the edge by habit.

Sounds use `sound.engine.tone(hz, gain, seconds, delay)`: raise 520/.018/.05, lower 390/.018/.05, highlight 1400/.008/.018, select 980/.016/.03, back 700/.014/.03, wrong passcode 220/.03/.09 twice 0.12 s apart, unlock 880 then 1175/.02/.05 0.06 s apart, vibration 95/.05/.18 twice 0.30 s apart (C, quiet clicks until `interface-sound-set`).

### Lock screen

Wide layout. Compact and mini multiply y positions by layout height / 750 and the clock size by layout width / 360; mini shows two cards.

- Status bar 44 u: time at left except on the lock screen; service text, four signal bars and battery at right. At 20% or below the battery uses the danger colour.
- Date 18 u at y 84, "Tuesday, December 22". Clock at y 190, Barlow Condensed 700, 104 u, "1:00" in 12-hour form without AM or PM, or "13:00" when `h24` is set. Weather 18 u at y 226: glyph from `src/conditions.ts`, `Math.round(celsius)` with minus zero shown as 0, "°", sky name.
- Weather is copied on raising and every 15 game minutes with signal at least 1. Without signal the last copy stays with "Updated 12:45"; with no copy the line is hidden.
- Notifications from y 262: cards screen width less 24 by 72 u, radius 16, gap 8, newest first, three shown, then "+4 more". Each has a 32 u app icon, title, one body line and age: under 1 minute or negative "now", under 60 "12 min", under 1440 "3 h", otherwise the weekday.
- Torch and camera buttons, 64 u circles 86 u from the bottom, appear only when apps `torch` and `camera` are registered.
- The player's own phone knows their face: the padlock opens 0.55 s after the press. The first arrow, Enter, click or upward swipe goes home. A clicked or tapped card opens its route.
- Lowered for under 30 s, the phone returns to the same page without the lock screen (C, long enough to cross a road).

### Home, switcher and banners

- Glance card 84 u high with date, weather and unread count (left out in mini). Grid cells 90 by 96 u, dock 88 u. Icons 56 u, radius 14, white line glyph on a 32 grid with 2 stroke, name below on one line with an ellipsis. The highlighted icon gets a 3 u `#FFCF36` ring and its full name in a pill above the dock.
- Badge: hidden at 0 or below, 1 to 99, then "99+". White on `#C44249`, 18 u high.
- Apps sort by the player's saved order, then `order`, then `id`. Extra apps go to further pages, by Left and Right at the edges or a 60 u swipe. Holding an icon 0.6 s lets a drag or the arrows move it.
- The switcher shows up to six recent apps as 0.62 scale cards, newest first. Up or a swipe up closes a card.
- While the phone is up, a notification drops a 64 u banner in 0.20 s, holds 5 s and leaves in 0.17 s. One shows at a time and eight wait; the rest go only to the lock screen list. A `call` goes first and stays until answered or ended. While the phone is away, a notification vibrates and badges `#phone`.
- An active call shows a green `#177866` pill, 28 u high, inside the status bar on every page. It is first in the highlight order and returns to the call app.

### Reserved apps

Later items use these ids and orders so icons stay put. The dock holds `calls`, `messages`, `camera` and `maps`; narrower docks drop from the right into the grid.

In steps of 10 from 10: `calls`, `messages`, `camera`, `maps`, `weather`, `transit`, `calendar`, `jobs`, `bank`, `photos`, `mail`, `web`, `market`, `rides`, `food`, `social`, `music`, `campus`, `parking`, `dating`, `logbook`, `health`, `settings`. Temporary, from 900: `activity`, `club`, `nearby`. `torch` shows only on the lock screen.

### Someone else's phone

The look comes from the owner's resident id through a new `mulberry32(id ^ 0x50484F4E)` generator, drawn in this order: wallpaper 1 of 24, accent 1 of 8, clock style 1 of 4 (Condensed, Inter, stacked hours and minutes, small top-left), 24-hour clock 18%, previews hidden 60%, passcode kind, passcode, notification count. Codes are six digits 78%, four 12%, none 10%. 12% of codes are guessable: 123456, 000000 or the owner's birthday as DDMMYY (1234, 0000 or DDMM). Notification count 0 to 5 has odds 10, 22, 26, 20, 14, 8%. All C: phones look different and a few open by luck.

Drawn notifications use the owner's contacts and at least 40 original lines; posted ones replace them. Hidden previews show the app name and "New message".

Wrong codes 1 to 4 clear the dots after a 0.40 s shake of 8 u. The 5th locks entry for 1 game minute, the 6th 5, the 7th 15, the 8th and later 60 each. A right code resets the count. The remaining wait is `min(lockedUntil−now, fullWait)`, so moving the clock back never lengthens it; at 0 or below entry opens. A phone with no code opens on the first input. The keypad always offers "Emergency", which opens `calls` if registered.

Fifteen game minutes after `inventory-and-ownership` says the owner noticed, it vibrates and shows "This phone is lost. Please call 519-555-01xx" (C, time to walk away first).

### Damage and power

Damage levels: 0 clean, 1 a corner crack (9 lines), 2 a web (26 lines), 3 dead screen, drawn in all three views. A hard landing with the phone up adds one level with probability 0.35 (C, noticeable but not every fall). `recovery.ts` already owns `p.hardLanding`, so call both. At battery 0 each press shows a red battery on black for 2 s and no page runs.

## States and edge cases

Handset states: `absent`, `away`, `raising`, `raised`, `focusing`, `focused`, `ear`, `lowering`. Screen states: `off`, `dead`, `lock`, `passcode`, `home`, `app`, `switcher`. Each physical phone has one session, keyed by device id; one at most is in the player's hand.

- **P while paused, travelling, in the elevator panel, on bus duty, knocked down, swimming, mantling, carrying a box or mid-handover**: Nothing rises. `city.notify` shows the reason, such as "Both hands are full". No sound
- **In custody**: P opens the property receipt (`city.review()`), as now
- **Phone left or signed out**: P opens the Devices panel, as now
- **Hit, dog bite, knocked down, falling into water**: Lowers in 0.17 s, session kept
- **M, pause or fast travel**: Lowers first, then the map or flight starts
- **Esc**: Leaves a field, then unfocuses, then lowers. A locked pointer uses up the first Esc, so a raised phone needs two
- **Window blur**: Held keys clear. Phone stays
- **Conversation starts or ends**: Phone stays. Views wider than 850 px move `#phonePanel` left, to `right: var(--right) + W + 16px`; narrower ones move it to `top: var(--top) + 64px`, at most 30% of the height
- **Bus or ION passenger**: No limits
- **Driving**: Raised allowed, without braking. Emit `phone:driving-use` on raising and every 5 s, even stopped at a light, for police and witnesses
- **Focus while driving or cycling faster than 0.5 m/s**: Stays raised with "Stop to look closer"
- **Call to the ear**: State `ear`: handset slides away, screen off. P or F brings the call app back
- **Phone taken, dropped or sold in use**: Session closes at once; state becomes `absent` or the next held phone
- **Night, 19:00 to 07:00**: Dark theme
- **No signal**: Pages with `needsSignal` show "No connection" and Try again. Other pages work

App lifecycle: `open` gets a token. After 0.3 s a spinner shows; after 8 s, or if it throws, the page says "Weather isn't responding" with Try again and Close. A result that arrives after the player left is dropped by its token, and `close` runs once. A suspended app gets no ticks. An exception in `tick` stops only that app and shows the error page. Unregistering an open app goes home. Registering an id twice throws under `?qa` and otherwise logs an error and is ignored.

The highlight follows item `id` and moves to the nearest remaining item when its own goes. Time jumps redraw clock, ages and waits at once.

Saved through `save-state` under `phone-shell`, version 1, per device: wallpaper, `h24`, app order, up to 50 unread and recent notifications, wrong-code count, `lockedUntil`, lost message, damage. A reload starts with the phone away and no recents. An invalid record becomes defaults for that device only. `waterloo.city.1`, including `devices.inbox`, is read in place.

## Interfaces

### Provided

`src/things/phone-shell/index.ts` exports `phone`.

```ts
phone.register({
  id, title, icon,            // icon: path data on a 32 grid
  colour, order, replaces?,   // replaces: id of a temporary app, any load order
  supportsOwner?, needsSignal?,
  badge?(s): number, available?(s): boolean,
  open(s, route?): Page | Promise<Page>,
  tick?(s, dt), suspend?(s), resume?(s), close?(s)
}): () => void                // call to unregister
phone.post({id, device, app, title, body, at, priority, route, private?})
phone.open(app, route?)       // raises first when needed
phone.toggle(); phone.select(); phone.lower(reason); phone.up; phone.focused
phone.state(): {view, screen, app, device, highlight}
phone.setWallpaper(device, index | canvas); phone.setCall(info | undefined)
phone.setLost(device, text | undefined); phone.setDamage(device, 0 | 1 | 2 | 3)
phone.setQueue(queue); phone.texture(device): CanvasTexture
```

`s` is `{device, owner, isPlayers, minute, day, refresh(), push(page), back(), lower()}`. Apps use `s.owner`, never the player. `priority` is `call`, `normal` or `quiet`. `replaces` hides the temporary app and takes over its routes.

A `Page` is `{title, blocks, actions?, empty?, onBack?}`. The DOM painter (`dom.ts`) and the canvas painter (`canvas.ts`) both draw every block ([HTML-in-Canvas](https://developer.chrome.com/blog/html-in-canvas) needs Chrome 157):

- `heading`, `text`: 23 bold; 17 body or 15 secondary (16 in compact and mini), line height 1.35
- `row`: 60 high (64), optional 40 image, title, detail, value, `select`
- `card`: radius 16, padding 14, holds blocks
- `bubble`: message, at most 78% wide, left or right, radius 18
- `button`: 48 high (64 on touch), kinds main, plain, danger
- `segments`, `toggle`, `slider`: 44 high (64)
- `field`: 48 high (64), label, value, maximum length, `submit`
- `keypad`: twelve 72 circles, gap 14, scaled to fit
- `image`: canvas or URL, fixed aspect
- `progress`, `divider`, `spinner`: 6, 1 and 28 high
- `paint`: fixed height; the app draws in 2D and gets taps in u, for maps, charts and the camera

Events: `phone:raise`, `phone:raised`, `phone:lowered`, `phone:focused`, `phone:app` {app}, `phone:unlocked` {device, owner}, `phone:wrong-code`, `phone:driving-use`, `phone:raised-during-talk` {resident}. Residents and police react to these; the shell does not. `notification-system` later replaces the simple queue behind `phone.post` through `setQueue`.

### Used

No dependency spec existed when this was written; these are assumptions from their wishlist entries. Keep each behind one function in `deps.ts`.

- `ui-framework`: Colour and type tokens, a layer above the HUD, an input context stack. Fallback: `#phoneShell` in `#game` at z-index 5; a capture `keydown` listener like the one in `Connections`
- `player-activity-state`: `activity.allows('phone')` with a reason. Fallback: The refusal list above, from `paused`, `travelling`, `lift.visible`, `onDuty`, `city.out`, `p.swimming`, `p.mantle`, `homes.carrying`, `city.exchange`
- `inventory-and-ownership`: Phone items with id, owner, holder, place and change events. Fallback: Device `player-phone`, with `account(state).left` and `.revoked`; other phones through a `?qa` call
- `phone-in-hand`: `raise(device)`, `lower()`, `toEar()`, hand pose, walking speed limit, brightness, face light, and showing the handset. Fallback: `HandsetScreen` parented to `avatar.bones.HandR` with `life.hands.present`; speed unchanged; brightness 1 by day, 0.35 at night
- `phone-network-and-numbers`: `network.device(id)`: number, signal 0 to 4, service text, battery 0 to 1. Fallback: Signal 4, "LTE", battery 0.8

Weather comes from `waterloo.value` and `waterloo.status`, the clock from `city.clock()` until `game-clock`. Shared hooks: feature module registration, `save-state`, the `walk` QA object.

### Existing code to change

Delete `src/handset.ts` and `src/handset.css`. Keep `Connections.show()` and `#phonePanel` for conversations, custody and laptops. Replace the phone branch of `Connections.phone()` by `phone.toggle()` after its custody, `out`, `atTill` and `devices.access()` guards; remove `drive.braking=true`. When `devices.client` is not `'Phone'`, keep the present menu in `#phonePanel` until `laptop-desktop-shell`.

`legacy.ts` wraps present pages without rewriting them. With `city.surface='phone'` set around the call, `show()` passes title, text and choices to the shell as a page and `close()` lowers the phone. Choices become these temporary apps:

- Find work, Current job, Shifts: `jobs`; later phone-gig-and-jobs-app
- Wallet: `bank`; later phone-banking-app
- Local listings and device search: `market`; later marketplace-service
- Map: `maps`, which lowers, then calls `city.map(false)`; later phone-maps-app
- Weather: `weather`, read-only; the time and sky editor stays on the pause map; later phone-weather-app
- Messages: `messages`, badge from unread `inbox`; later phone-messages-app
- Timetable: `calendar`; later phone-calendar-app
- Recovery: `health`, only with `data.health`; stays until a health item replaces it
- Activity: `activity`; later notification-system
- Art club: `club`, only with `data.picnic`; later phone-calendar-app
- Unpack, throw, put down satchel, leave phone on desk, take without paying, nearby car, laptop: `nearby`, hidden when empty; later held-item-use, inventory-and-ownership, theft items, laptop-desktop-shell

`city.open` now means a conversation panel only:

- `src/main.ts` controls guard (line 159): add `phone.focused`. Its aim callback: call `phone.select()` first when raised, so a click never punches. `toggle()`, `go()` and the custody branch: call `phone.lower()`.
- `src/main.ts` 197, 218 and 302 (bikes, duty button, E): unchanged, so they work with the phone raised.
- Satchel reach in `Connections` and `src/cabins.ts:204`: test `city.open||phone.up`, keeping today's cancelling. Move the local `hurt` function to a method, `city.hurt()`, that also calls `phone.lower('hit')`.
- `recovery.ts`, `learning.ts`, `repairs.ts`, `neighbours.ts`, `picnic-view.ts`: unchanged; their panels are conversations or go through `legacy.ts`.
- CSS: `.in-call` stays for conversations. `body.phone-up` hides `#help` and `#jump` and moves `#act`, which shares its corner, 12 px left of the handset, or 12 px above it in portrait.

Update these tests to find `#phoneShell`: `tests/play.mjs` (1008 to 1016), `tests/contact.mjs` (91 to 107), `tests/learning-play.mjs` (150 to 156), `tests/cycle-ride.mjs` (319 to 321). `tests/recovery-play.mjs`, `repairs-play.mjs`, `shifts-play.mjs` and `learning-play.mjs` join `src/handset.css` by path; point them at `src/things/phone-shell/phone.css`. `custody-play`, `response-play` and `household-play` read conversations and need no change. Leave the archived replays in `tools/world/findings`. Buttons keep their visible names.

## Coverage

The player's phone uses no place data, so it works everywhere on the map, indoors and out. A phone's session is created when first looked at. Any owner id gets a lock screen, with 24 wallpapers, 8 accents and 4 clock styles equally likely (768 looks).

World screens: the held phone has its own live texture. Other lit phones within 15 m share six live 180 by 375 textures, nearest first. The rest use one 512 by 512 atlas of eight generic screens (two lock, chat, feed, video, map, call, dark) chosen by device id.

## Art direction

Silhouette: a plain 75 by 151 by 11 mm phone in a petrol blue case `#2D767C` with 5 mm corner rolls, black bezel, two 9 mm lenses and two side buttons. The raised frame is the same object from the front: 6 px case edge, black bezel, screen corner radius 28 u, shadow `0 12px 35px #09121d45`. Original shapes, glyphs and names only: no maker's marks or real brands.

Colours: day background `#EDF1ED`, text `#172824`, secondary `#4A5B55`, danger `#A72728`. Night background `#222D39`, text `#F8F9FA`, secondary `#B9C4CC`, danger `#FFABA1`. Accent `#FFCF36` with `#192123` on it. These pairs measure 6.2:1 or better. App tiles: jobs `#C87510`, bank `#177866`, market `#785BC2`, maps `#2875C0`, weather `#2679AA`, activity `#C44249`, as now. New apps reuse these. Type is Inter 600 and 700, with Barlow Condensed for the clock.

Wallpapers are drawn in code at 540 by 1125 px, at most two cached: six patterns (two-stop gradient, three soft circles, horizon with low sun, diagonal bands, contour lines, dark grain) by four palettes (`#17353B/#E0A54A`, `#2B2647/#E27D6A`, `#12395B/#8FC6D8`, `#26362B/#C9D29B`). Text sits on a 28% black shade.

`tools/things/phone-shell/handset.py` writes `public/assets/things/phone-shell/handset.glb` with nodes `Handset`, `HandsetBody`, `HandsetCase`, `HandsetScreen`. The screen is a flat 69 by 143.75 mm quad, UV 0 to 1, 0.4 mm behind the case lip. The case is matte plastic, roughness 0.62, scuffed at the corners; the glass has roughness 0.12 and an emissive map. Levels: at most 1,200 triangles under 3 m, 200 under 10 m, 12 beyond, fading out at 25 m. One 512 px material set, at most two draw calls a phone.

Render it beside the `Mobile` node of `public/assets/device-models.glb` (source `tools/device-models.py`). Match its outer size, and leave `Mobile` in use in `device-services.ts` until `phone-handset-variety`.

Budgets on the reference laptop, over the same view without the phone: at most 3 more draw calls, 1,500 triangles and 6 MB of textures. Shared phones add at most 4 MB. Page draws take at most 2 ms, a 360 by 750 upload at most 1 ms. A changed page redraws the held texture at most 10 times a second and shared ones 2. An unchanged page does no work. Today the Arts Quad runs 408 calls and 2.96 million triangles at 17 ms.

## Milestones

```json
[
 {"title":"Raise and lower the handset without stopping play","goal":"Session states, dependency fallbacks, the raised frame with a clock, the timed raise and lower, movement and camera still working, and walk.phone for tests."},
 {"title":"Lock screen with time, weather and notifications","goal":"Date, clock, weather copy, notification cards, face unlock, the 30 second return and phone.post."},
 {"title":"App registration, home grid and app lifecycle","goal":"phone.register, home grid and dock, open, back and home, loading and error pages, and a read-only Weather app."},
 {"title":"Every page block in the DOM","goal":"One DOM painter for all page blocks with highlight, scrolling and themes, and a QA gallery app that shows each block."},
 {"title":"Move the present phone pages into apps","goal":"The legacy adapter and temporary apps, handset.ts and handset.css removed, callers and tests updated, and every present page still reachable."},
 {"title":"Focused view for mouse and typing","goal":"F brings the phone close with pointer, hover, clicks and text fields, and returns to the same page."},
 {"title":"Touch and small screens","goal":"Compact and mini densities, the sideways focused view, taps, swipes, side buttons and HUD positions."},
 {"title":"App switcher, banners and the call pill","goal":"Recent apps, one banner at a time with a queue, call priority, the call pill and the ear state."},
 {"title":"Handset model and its live screen in the world","goal":"The Blender handset with levels of detail, and the canvas painter showing the current page in the hand."},
 {"title":"Riding, driving, talking and interruptions","goal":"Phone use on a bike, in a car, on the ION and in conversation, with events, hits, cracks and an empty battery."},
 {"title":"Other people's lock screens","goal":"Owner looks, drawn notifications, passcode keypad, waits that survive reload, the lost message and apps limited to supportsOwner."},
 {"title":"Phones across the city","goal":"Shared world screens and the atlas for other phones, the budget check, and places across the map."}
]
```

## Acceptance checks

Run with `?qa` in a fresh browser profile at 1440×900: wait for `body.ready`, `walk.freeze()`, sky Clear, minute 780, then step `walk.update(1/60)` and call `walk.render()`. Send real key events. Wait for the named event or `walk.phone.state()`. `walk.phone.force({...})`, from milestone 1, fixes draws, signal, battery and temperature. Poses are `walk.go(x, z, yaw, pitch)`:

- **Quad**: 57.8, 58.1, 1.438, 0.084. W is clear for 15 m.
- **Wide camera**: from Quad, before each render, camera at x 66, z 66, 3.2 m above the player's starting feet, looking at x 57.8, z 58.1, 1.1 m up. It ignores aim.
- **Hand camera**: 0.45 m out from `HandsetScreen` along its normal, field of view 56°.
- **Bike**: 254.153, −244.229, −2.64, 0.15; press R three times with a 0.05 s update after each, until `walk.cycles.mounted`.
- **Car**: 261.05, −247.845, 0, 0.1; `walk.city.drive.enter(walk.city.drive.nearby(walk.p), walk.p, walk.chase)` returns true.
- **Train**: 53.19, −429, 0, 0.1; update by 1/30 s until `transit.trains[0].state` has `at` 0 or more and `open` 1; `walk.p.teleport` to its `poses[2]`, 0.2 m above; two updates, until `walk.phys.riding`.
- **Kiran**: 46.94, 42.96, 1.571, 0.15; 30 updates; `walk.city.talk` with resident 100063 from `walk.crowd.selected`.

1. Milestone 1, player camera: Quad, hold W, press P at 0. At 0.05, 0.20, 0.35 and 0.45 s the handset is below the edge, part way, 2% high and at rest at 295×594 px (±2), 36 px from the right. After 1 s the player has moved at least 1.7 m (or `phone-in-hand`'s limit). `phone:raised` came at 0.45 s (±1 update).
2. Milestone 1, wide camera: same input. The avatar never pauses.
3. Milestone 1, edge: Quad, P at 0, 0.15 and 0.18 s. The handset never moves over 20% of H between updates, ends raised, and sends one `phone:raised`. With `walk.p.swimming=true`, P raises nothing and gives a reason.
4. Milestone 2, player camera: Quad, `walk.waterloo.set({sky:'Snow',minute:1320})`, post notes aged 0, 12 and 180 minutes, P. The clock reads 10:00, the weather line shows the rounded `waterloo.value.celsius` and Snow, and cards read now, 12 min and 3 h.
5. Milestone 2, wide camera: same state. Night colours, and nothing left of x 1100 px is covered.
6. Milestone 2, edge: seven notes show three cards and "+4 more". Raise and lower at 780, force signal 0, set 800, raise: "Updated 1:00". Force signal 4 and −0.4 °C: 0°.
7. Milestone 3, player camera: Quad, P, wait `phone:raised`, Right. Home shows one gold ring. Move to Weather, Enter: the app is at rest 0.18 s later. Backspace returns with the ring on Weather.
8. Milestone 3, wide camera: hold W 6 s while pressing Right, Down, Enter and Backspace 1 s apart. The player covers at least 10 m and `chase.yaw` does not change.
9. Milestone 3, edge: QA apps that throw, resolve after 1 s, and never resolve show the error page at once, a spinner from 0.3 s then the page, and the error page at 8 s. Leave the second at 0.5 s: its page never appears and `close` runs once. With 26 apps, page two holds the rest.
10. Milestone 4, player camera: Quad, block gallery at minutes 780 and 1320. Every block shows, nothing overlaps or leaves the screen, and colours match the lists.
11. Milestone 4, wide camera: gallery, Down 30 times. The highlight stays inside the scroll area.
12. Milestone 4, edge: a 90-character row title takes one line with an ellipsis, an empty list shows its `empty` text, and removing the highlighted row highlights the nearest one left.
13. Milestone 5, player camera: Quad, P, Right. The apps from Interfaces show, except those with unmet conditions. Find work, Carry a message, Track job lowers the phone, and `walk.city.state.data.work.kind` is `message`.
14. Milestone 5, wide camera: open Map. The phone lowers, then the pause map opens. Closing it leaves the phone away.
15. Milestone 5, edge: Kiran's conversation still opens in `#phonePanel`. `npm run check` and the changed tests pass, and `src` and `tests` no longer name `handset.css`.
16. Milestone 6, player camera: Quad, P, Right, F. After 0.25 s the handset is 411×828 px (±2), centred, with a free cursor. Hover rings an icon, click opens it, right click goes back, F returns to raised.
17. Milestone 6, wide camera: focused, hold W 2 s. The player stays and residents walk.
18. Milestone 6, edge: select a gallery field while raised: it focuses. Type "waffle": six letters appear and the view stays focused. Three Esc presses leave the field, unfocus and lower.
19. Milestone 7, player camera: Quad at 390×844, touch. Tap `#phone`: 228×459 px, three columns, clear of the stick, E prompt above it, all targets at least 44 px. Drag the stick up 2 s: the player walks at least 2.5 m.
20. Milestone 7, wide view: 844×390 touch: raised is 182×366 px, and three grid rows and the dock fit. Expand turns it sideways at 753×374 px.
21. Milestone 7, edge: a 50 u left-edge swipe does nothing and a 70 u one goes back. Rotating from 390×844 to 844×390 keeps the open page. 375×667 uses mini.
22. Milestone 8, player camera: open Weather, Messages, then Wallet, Tab: three cards, Wallet first. Right, Enter opens Messages.
23. Milestone 8, wide camera: post ten notes at once while raised: one banner at a time, 5 s each; the tenth is only on the lock screen. A `call` posted at 2 s shows next.
24. Milestone 8, edge: `setCall`, home: the pill shows on every page. In `ear` the handset is away and W walks. Ending the call leaves it away.
25. Milestone 9, player camera: Quad, raise. The held phone is lit, about 26 px tall, and touches the hand.
26. Milestone 9, hand camera: for lock, home and gallery, the world screen shows the same text, order, highlight and colours as the DOM within 0.1 s.
27. Milestone 9, wide view and edge: `handset.glb` beside `Mobile` in the asset rig has the same outer size (±0.5 mm). Moving the camera through 3, 10 and 25 m shows no visible jump.
28. Milestone 10, player camera: Bike, hold W, P at 2 s: speed stays at 1.6 m/s or more to 4 s, and F shows "Stop to look closer". Car, hold W, P at 1 s: speed keeps rising above 5.8 m/s, and `phone:driving-use` comes at 0 and 5 s.
29. Milestone 10, wide camera 6 m behind the player: Train, raise, focus. Over 40 s the player travels over 150 m with the phone up. Kiran, then P: panel and phone do not overlap, 1 answers Kiran, and Right opens home.
30. Milestone 10, edge: Quad, raised on Weather: `walk.city.hurt()` lowers it in 0.17 s and P returns to Weather. Force the crack draw, call `walk.p.hardLanding()`, raise again: one crack in every view. Force battery 0, P: a red battery for 2 s.
31. Milestone 11, player camera: `walk.phone.hold({device:'qa-1',owner:100063})`, P. The look differs from the player's and is identical after a reload. With code 246810 forced, Enter shows six dots. (`hold` puts a QA phone in the hand.)
32. Milestone 11, wide view: contact sheet of owners 100000 to 100023: at least 12 different wallpapers, all text at 4.5:1 or better.
33. Milestone 11, edge: force code 246810. Five wrong codes give a 1 minute wait, kept after a reload and still at most 1 minute with the clock set back 30. Advance 1 minute, enter 246810: only `supportsOwner` apps show. `setLost` text survives a reload.
34. Milestone 12, player camera: repeat check 7 with yaw 0, pitch 0.1 at 839.99, 336.23 (Waterloo Park), 1219.8, 505.07 (Perimeter Institute), −240.469, −259.437 (Student Life Centre) and −19.9, 45.8 (inside Dana Porter Library). Results match.
35. Milestone 12, wide camera: ten lit QA phones 1 m apart in a row 4 m ahead of Quad, 1 m high, facing the player. Six are live, four use the atlas, and walking past never shows a blank screen.
36. Milestone 12, edge and performance: Quad, unfrozen, 10 s with the phone away, then 10 s raised on home. Mean frame time rises by at most 1 ms, draw calls by 3 and textures by 6 MB. After 100 raises and lowers, DOM node, geometry and texture counts are unchanged.

## Out of scope

- Pocket, grip, reduced speed, bumping into things, sunlight and face light: `phone-in-hand`.
- Numbers, contacts, plan, battery drain and signal: `phone-network-and-numbers`. Call screen and dialler: `phone-contacts-and-call-screen`.
- Priorities, do-not-disturb, alerts and history: `notification-system`. Ringtones, brightness and wallpaper choice: `phone-settings-and-quick-controls`, `phone-ringtones-and-tones`.
- Every real app: its own item, through `phone.register`. Taking photos: `phone-camera-photos`.
- Other handsets and cases: `phone-handset-variety`. Residents using phones: `phone-use-behaviours`.
- Contents of another person's phone: `stolen-device-contents`. Stealing and returning it: theft items. Tickets at the wheel: police items.
- Laptops: `laptop-desktop-shell`. Gamepads: `gamepad-support`.
