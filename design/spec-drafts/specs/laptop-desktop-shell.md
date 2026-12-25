# Laptop desktop

## Summary

When the player sits at their own laptop, or at a lab or library computer, a full-screen desktop appears. It has a sign-in page, a taskbar, windows that move and overlap, files, a browser, email and a place for productivity apps. The look is our own and is called Lantern. Files made on a laptop live on that laptop. A thief who takes it takes the files, and the player gets them back only by getting the laptop back. Public computers need a sign-in, keep nothing after sign-out and sign the player out after 15 game minutes without input.

This item owns the screen, the sign-in session, the windows, the file store and the app contract. `laptop-and-computer-use` owns the body and theft from a table. Later items own the finished browser, email, office apps and games.

## References

Web pages were read on 24 December 2026. "Search summary" means only a search result's extract was read. No footage was timed, so every timing below is chosen or comes from code.

- [Internet in GTA V](https://gta.wiki/w/Internet_in_GTA_V), undated. Computers and phones reach the same internet, and every site has something the player can do. Take one browser on both devices and no dead pages. Copy no page, name or artwork.
- [University of Waterloo library computers](https://uwaterloo.ca/library/services/computers), undated. Windows inactive for 15 minutes "will close without saving". Take the 15 minutes and the loss of unsaved work.
- [CSCF teaching lab policies](https://uwaterloo.ca/computer-science-computing-facility/about/policies/cscf-teaching-lab-policies), undated. A student may lock a station for at most 15 minutes, and someone who leaves one unlocked risks another person using the account. Take both.
- [Kitchener Public Library computers](https://www.kpl.org/technology/computers-and-devices), undated. A desktop can be reserved for two hours a day at Central and one at community branches. Computers shut down 15 minutes before closing. Take both.
- [Waterloo Public Library booking page](https://stryve.dev.wpl.ca/services/book-a-device/), search summary only. Cardholders enter a card number and PIN. Its time limit is unknown.
- [IST security standards for desktops and laptops](https://uwaterloo.ca/information-systems-technology/about/organizational-structure/information-security-services/security-standards-desktops-and-laptops), search summary only. Screens should lock after "a reasonable period of inactivity", with no number given.
- [Hypnospace Outlaw](https://en.wikipedia.org/wiki/Hypnospace_Outlaw), search summary only. Take the idea that windows in an invented desktop behave like real windows, not its 1990s style.
- [WCAG 2.2, Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html). Anything done by dragging must also be possible with a single pointer without dragging. This decides the window menu.
- In the project: [ui-framework](ui-framework.md), [inventory-and-ownership](inventory-and-ownership.md), [home-electronics](home-electronics.md), [computer-lab-kit](computer-lab-kit.md), [phone-shell](phone-shell.md), [in-game-web](in-game-web.md), `src/device-services.ts`, `src/connections.ts` and `src/room.ts`. `laptop-and-computer-use` has no spec yet, so its wishlist entry was used.

The library page names no login, but the wishlist asks for one on public machines. This spec follows the wishlist.

## Player experience

I sit down at a computer on the second floor of the Dana Porter Library. The screen wakes and fills my view with a dark green sign-in page that shows my name. I press Enter. The desktop appears with a few icons and a bar along the bottom.

I click Notes, type a line, then click Browser. Its window opens in front and overlaps the first. I drag Notes to the left edge and it fills that half. I choose Right half in the browser's window menu, and now I can read a listing while I write. I copy my note to my account folder, because this computer forgets everything when I sign out. I press Escape and I am back in my chair.

I come back 10 minutes later and my windows are still there. Another day I stay away for 20 minutes. The sign-in page is waiting, and the note I left in the session folder is gone.

My own laptop keeps my files and window positions. Once later items add laptop theft, someone takes it. My mail and money are safe, because they belong to my account, but the essay in Documents is gone. The replacement starts empty. A week later I find the old one, open it, and the essay is there.

A good version feels like a small, quick computer where every icon opens something useful. A bad version is a phone menu stretched over a monitor, a copy of a real company's desktop, an app that says "coming soon", or a stolen laptop whose files appear on the next one.

## Behaviour and numbers

### Getting in and out

| Action | Rule |
| --- | --- |
| Sit at a public computer | The seat itself opens the desktop, with no second press. Today E moves the player onto the seat in one step and sets `life.seat` (`src/life.ts`); there is no sitting movement. That step is time 0 of a 1,500 ms wake, as in `computer-lab-kit`, and the sign-in page then opens. If `sit-anywhere` later adds a movement, time 0 becomes its last step. |
| Movement key, jump, P, or any change of `player-activity-state` focus during the wake | The automatic opening is cancelled for this sitting. The key does its normal job. Focus must cancel it because `host.update` stops while the map or lift is open, so a paused wake would otherwise finish after they close. |
| A or D in a row of joined seats | `life.ts` shifts the player to the next seat in 328 ms. If the desktop is still closed, this cancels the wake and starts a new one at the new station. |
| Open an owned laptop | Until `laptop-and-computer-use` exists, the present phone choice Open laptop opens it at once. That item later calls `open` at the end of its lid movement. |
| Sign in | One press of Sign in, Enter or Space. The character knows the password, so the player never types one (chosen). Choosing Use computer or Open laptop on the phone page counts as this press, so it goes straight to the desktop, as it does today. The access tests below still run. |
| Leave | Escape or the Leave button closes the desktop within one frame. The player stays seated and the session continues. |
| Open the phone | P outside a text field closes the desktop and then calls the existing `city.phone()`. The framework ignores P in a blocking menu today, so this uses the new `key` hook below. |
| Open it again while seated | The phone page shows Use computer at a public station, or Open laptop for a laptop. Sitting down again also opens it. E still means Stand, as it does now. |
| Sign out | A button in the launcher. It ends the session at once. |

Movement keys do nothing while the desktop is open: the framework's blocking root already sets `controls.blocked`. The world, clock, traffic and residents continue.

**Opening order.** `present` refuses while the phone panel, map, lift or another menu is open, and `Connections.close()` resets `client` to Phone. So `open` must: refuse in custody; check `activity.can('openMenu', {owner: 'phone'})`; close the phone panel; call `present`; if it succeeds, set `client` and sync focus `{owner: 'phone', page: 'Laptop' or 'Computer'}`. Use owner `phone`, as `Connections` does. Any other owner is refused, or blocks the existing job and device actions. On close, clear the focus with the same owner. If any step fails, restore the phone panel.

**Sign-in timeline.** Releasing the pointer over the button at 0 ms commits one request; releasing elsewhere cancels. Enter commits on keydown and Space on keyup, as the browser does for any button. Repeats and presses during the request are ignored. The desktop shows on the first frame after the request succeeds. There is no fake loading bar. A local request must finish within 100 ms (chosen as below a noticeable pause). At 5,000 ms the page shows "Could not sign in" and Retry, the same limit that `phone-shell` uses. Each request has a serial number, and a result with an old serial is dropped.

**Who may sign in.**

| Device | Test, in this order | Result when it fails |
| --- | --- | --- |
| Laptop | Inventory `access(player, unit, 'account', 'login', {minute}).physical` | The desktop closes, reason `taken` |
| Laptop | The same call's `permission` | The page shows "This laptop belongs to someone else". The only choice is Leave until `stolen-device-contents` supplies another. |
| Public | The station is on, unbroken and open | The page shows the reason and Leave |
| Public | The phone is with the player and signed in, or an IST pass matches it (`a.authorization === a.phone`) | The page shows "Approve sign-in on your phone, or visit the IST desk" |

This is the call `online('fold')` makes in `src/things/inventory-and-ownership/city.ts`. Choose `unit` from the inventory's `held('player')` rows whose `def.kind` is `laptop`, not from `book.units.fold`, which remembers only the newest laptop. With several, the page lists them by name.

The last row keeps today's rule that a player without a phone needs a pass. The pass comes from Ask about access at the library's IST desk, during desk hours and with a resident standing there. Sign-in without the phone uses up the pass, as it does now. With the phone present, approval is automatic. "On" and "unbroken" are always true until `computer-lab-kit` or `home-electronics` supplies those states.

### Sessions and idle time

A session belongs to one device and one person. All times use the game clock's instant, `ctx.get('game-clock').now().instant`, in milliseconds. (`ctx.clock.current()` returns local date parts, not milliseconds.) The clock runs at real speed during live play, stops in the map pause and jumps during a wait. A jump counts in full. When the player has set the time by hand, or a test has pinned it, idle time stands still. If the instant goes backwards, set `lastActivity` to the new instant.

Activity is a key press, a pointer press, a wheel step or a pointer movement of at least 8 CSS pixels since the last counted one (chosen). Only input while the desktop is open counts. Let `idle = now - lastActivity`.

| Device | Idle time | What happens |
| --- | --- | --- |
| Public | below 840,000 ms (14 min) | Nothing |
| Public | 840,000 to 899,999 ms | If the desktop is open, a dialog says "Signing out in N s", with Stay signed in. N is `ceil((900000 - idle) / 1000)`, from 60 down to 1. Any activity closes the dialog and resets the timer. |
| Public | 900,000 ms (15 min) or more | Signed out, reason `idle`. The page returns to sign-in and says why. |
| Laptop | 600,000 ms (10 min) or more | Locked. Windows and drafts stay. One press of Sign in returns to them. |

The 15 minutes is the library's own figure. The 60 s warning and the 10 minute laptop lock are chosen. Input is processed before the timer in the same frame. An input stamped 899,999 ms after the last one keeps the session, and one stamped 900,000 ms does not.

A station may also pass `maxMinutes` and `closesAt`. The session then ends at the earlier of three times: `start + maxMinutes`, `closesAt - 15 min` and the idle limit. If two fall on the same millisecond, the shown reason is closing, then limit, then idle. A warning appears 5 game minutes (chosen) before a limit or a closing, and activity does not cancel it. If less than 5 minutes remain at sign-in, the warning shows immediately. If the end time has already passed, sign-in is refused with "This computer has shut down for the day".

| Place | `maxMinutes` | `closesAt` |
| --- | --- | --- |
| University of Waterloo | none, since no limit was found | the building's closing time, when known |
| Kitchener Public Library, Central | 120 a day | branch closing |
| Kitchener Public Library, other branches | 60 a day | branch closing |
| Waterloo Public Library | 60 a day, chosen to match a branch because the real limit is unknown | branch closing |

Minutes already used that day are kept per operator and civil date. A player who used 45 of 60 minutes gets 15. At 60 of 60, sign-in is refused. At midnight the count returns to 0.

**Leaving a public session.** Escape and standing up do not sign out. The session stays on that station until it ends by itself. The player can sit down again and continue without signing in. While the session is unlocked, `sessionAt(station)` tells other items that it is exposed. If the player signs in at a second station, the first session ends with reason `elsewhere`, which keeps at most one public session.

**What sign-out erases.** Windows, drafts, the Session folder, browser history from the session and all private text in the page's elements. The account folder and mail remain. Work that was only in the Session folder is lost, and the warning dialog says so when the folder is not empty.

### The screen layout

Let the viewport be W × H CSS pixels. The desktop covers all of it and is opaque. The taskbar is 48 px high at the bottom, so the work area is W × (H − 48). Icons occupy a 96 px column on the left. At a larger interface text size, both 48 and 96 are multiplied by the text factor `f`, the CSS value `--ui-text`, which `localized-text-system` allows from 1 to 2.

**Wide layout** applies when W ≥ 720 × f and H ≥ 480 × f. **Compact layout** applies otherwise. At f = 2 a full taskbar needs 1,360 px. In compact layout every window fills the work area, dragging and halves are off, and one 84 px taskbar button opens a list of the open windows. The limits are chosen.

A new window in wide layout uses these formulas, all chosen:

- width = `clamp(round(0.62 × W), 360, 960)`
- height = `clamp(round(0.72 × (H - 48)), 240, 680)`
- left = `104 + 24 × k` and top = `24 + 24 × k`, where `k` is the number of windows opened in this session modulo 5

| Viewport | Window size | Right edge at k = 4 | Bottom edge at k = 4 | Work area |
| --- | --- | --- | --- | --- |
| 720 × 480 | 446 × 311 | 646 | 431 | 720 × 432 |
| 960 × 540 | 595 × 354 | 795 | 474 | 960 × 492 |
| 1920 × 1080 | 960 × 680 | 1160 | 800 | 1920 × 1032 |

At the smallest wide viewport the last step ends 1 px above the taskbar. With enlarged text, reduce `k` until the window fits, then reduce its size to fit.

### Windows

- At most 6 windows are open (chosen as what the taskbar fits at 720 px: 6 × 84 + 48 + 128 = 680). Opening a seventh shows "Close a window first" and changes nothing.
- An app has one window. Opening it again raises that window. A document app may have one window per file.
- Pressing anywhere in a window raises and focuses it on pointer down. The same press still acts on what was under it.
- The title bar is 40 px high and holds the icon, the title, the window menu, Minimise and Close. Its buttons are 44 px wide and extend 2 px above and below the bar, so each target is 44 × 44.
- **Drag.** A drag starts when a primary pointer pressed on the title bar moves 4 px (chosen). The window follows the pointer one to one. Its left stays in `[120 - width, W - 120]` and its top in `[0, H - 88]`, so at least 120 px of width and the full title bar can always be reached.
- **Edges.** Releasing with the pointer within 8 px of the left or right edge fills that half. Within 8 px of the top fills the work area. A corner counts as the side. A preview outline shows while the pointer is in the zone. For an odd W the left half is `floor(W / 2)` and the right half takes the rest.
- **Restore.** Dragging a filled window by 4 px returns it to its previous size, placed so the pointer keeps the same fraction along the title bar.
- **Resize.** A 24 × 24 px handle sits in the bottom right corner. The least size is 360 × 240 and the greatest is the work area.
- **Without dragging.** The window menu offers Left half, Right half, Fill, Restore, Smaller, Larger and Move. Smaller and Larger change each dimension by 80 px within the limits. Move shows four arrow buttons that shift the window by 40 px.
- **Cancel.** Escape, a lost pointer or a browser blur during a drag or resize returns the window to where it began.
- **Minimise** hides the window and keeps its app suspended. Its taskbar button brings it back.
- **Close** asks the app first. An app with unsaved work saves and closes. If saving fails, a dialog offers Try again, Discard and Cancel.
- Opening, closing and edge changes fade over 120 ms (chosen). With reduced motion they are immediate. Input works from the first frame of the fade.

### Taskbar, launcher and icons

The taskbar holds, from the left, the launcher button (48 px), one button per open window (84 to 180 px, shrinking evenly) and a status area (128 px) with the network state, battery and time. The battery is hidden until `home-electronics` supplies a charge. The network reads Online until a later item supplies `online`. Never poll `city.remote()` for it: that spends phone data, and is always true for a laptop or computer. The time is the game clock's local minute. Pressing a window's button raises it, restores it if minimised, or minimises it if it is already in front.

The launcher opens a 320 px wide panel above the bar. It lists every available app, then Lock (laptop only), Sign out and Leave. It closes on a choice, on Escape and on a press elsewhere, which does nothing else.

Desktop icons are 80 × 80 px and one press opens an app, as in the project's other interfaces. The second click of a double click only raises the open window.

An app that cannot work is not listed. An app that works but has no network opens and shows its offline page.

### Keyboard

| Key | Effect outside a text field |
| --- | --- |
| Tab, Shift+Tab | Next or previous control inside the front window, wrapping |
| F6, Shift+F6 | Next or previous group: front window, icons, taskbar |
| Arrows | Move among icons, taskbar buttons and menu rows, or as the app defines |
| Enter, Space | Press the focused control |
| Digits 1 to 9 | Press the numbered row where an app shows numbered rows, otherwise nothing |
| Escape | Close the topmost of: drag, menu, dialog, launcher. With none open, leave the desktop. |
| P | Leave and open the phone |

Inside a text field, letters, digits, arrows and P belong to the field. During text composition Escape belongs to the input method. Otherwise Escape first moves focus from the field to its window, and a second Escape leaves, so Escape cannot throw a player out in the middle of a sentence. Browser shortcuts with Ctrl, Alt or Meta are left alone.

### Files

Files belong to a store. There are three kinds of store:

| Store | Key | Folders | Size limit | Lifetime |
| --- | --- | --- | --- | --- |
| Laptop | inventory object ID | Documents, Downloads, Trash | 131,072 bytes and 64 files | As long as the object exists |
| Account | person ID | Account | 32,768 bytes and 10 files | Permanent |
| Session | station and session serial | Session | 32,768 bytes and 16 files | Until sign-out |

All limits are chosen. One file is at most 32,768 bytes. A file's size is the UTF-8 length of its JSON record. The record holds an ID, name, type, body, created time, modified time and revision. All laptop stores together may use 393,216 bytes, which is three full laptops. The whole save record is limited to 524,288 bytes: 393,216 + 32,768 + 32,768 leaves 65,536 for layouts and sessions. A browser typically allows about 5 MB for a site, so this item stays near a tenth of it. None of this is measured. Each checkpoint checks, copies and rewrites the whole record in one step, so the builder must first time a 524,288-byte checkpoint on Ralph. If it takes over 4 ms (chosen, a quarter of a frame), halve the laptop and total limits. Never checkpoint on each key press.

The Account folder is small on purpose, and nothing is copied there automatically. Otherwise a stolen laptop would cost nothing.

- **Create and save.** `write` takes the revision that the app last read. If the stored revision differs, the result is `stale` and nothing changes. If the file would pass any limit, the result is `full` and the old body stays. A file of exactly 32,768 bytes is accepted and 32,769 is refused.
- **Names** have 1 to 48 characters after trimming, without `/`, `\` or control characters. A second "Essay" in a folder becomes "Essay 2", then "Essay 3".
- **Open.** One press opens the file in the app registered for its type. A type with no app opens in the read-only viewer, which shows its name, size, dates and any plain text.
- **Copy, move and rename** are in each file's menu. A copy gets a new ID and revision 1. A move between stores writes the copy first and removes the original only when the copy succeeded.
- **Delete** moves a laptop file to Trash, which counts toward the limit until emptied. In Account and Session, deletion is permanent and asks once.
- **Autosave** for Notes runs 2,000 ms after the last edit (chosen), and also on minimise, close, lock, leave and page hide. It does not run when the laptop has been taken.

### When a laptop changes hands

This item listens to the inventory's `subscribe`, filtered by `kind: 'laptop'`. The listener runs inside the commit. It may read the changed unit, but a nested commit returns `busy` and a thrown error is swallowed. So the listener only records the unit ID, and the next `host.update` reads it and closes the desktop.

No laptop theft, second laptop or laptop sale by the player exists in play yet: `device-market.ts` sells one laptop, once. The inventory commands `take`, `recover`, `sell` and `retire` exist, so milestone 3 proves these rows with test commands.

| Event | Result |
| --- | --- |
| Stolen or taken while the desktop is open | The desktop closes in the first frame after the commit, reason `taken`. Up to 2,000 ms of typing since the last autosave is lost. The app is told `taken` and cannot write. |
| Stolen while closed | Nothing is shown. The files stay with the object. If it was unlocked, it stays unlocked until its 10 minutes pass. |
| Recovered | The same files, layout and windows return after one sign-in |
| Replaced | The new object ID has an empty store |
| Sold | The player is asked Erase files or Keep files before the sale is confirmed. The seller item calls `canErase` and `erase`. Without an answer, the files stay on it. |
| Destroyed (`retire`) | Its store is deleted |
| Player in custody | Custody seizes the phone and food today, not the laptop, which only goes offline until release. The desktop closes, reason `interrupted`, and the files stay. A later seizure counts as stolen until release. |

If an object has not been owned or held by the player for 30 game days, its player-made store may be removed, but only when a new write would otherwise return `full`. Remove the longest-gone first. A laptop the player still owns, including a stolen one, never qualifies, because theft keeps the owner.

### Built-in apps

| App | What works in this item | Later owner |
| --- | --- | --- |
| Files | Everything above | this item |
| Notes | Plain text, one file per window, up to the file limit | this item, `productivity-apps` adds larger tools |
| Browser | Previous page, forward and home over the present local listings, food counters and used devices | `web-browser-and-sites`, using `in-game-web` |
| Mail | The present device receipts in `account.inbox`, newest first, with a read mark | `phone-email`, using `email-and-notices` |
| Work and wallet | Find work, current job, wallet, timetable | their existing owners, shown in a window |
| Devices | Check phone, Sign out phone, Pair phone | this item, using `Devices` |
| Settings | Three wallpapers, lock now, storage used | this item |

Writing, spreadsheet and code apps are absent until `productivity-apps` registers them.

### Existing behaviour and its new owner

| Today | Afterwards |
| --- | --- |
| `Connections.phone()` shows a small panel titled Laptop or Computer | It calls `desktop.open`. If that returns false, the old panel is shown, so the functions are never lost. |
| `Connections.show()` always draws in `#phonePanel` | It first offers the page to an optional `city.pages` presenter, new in milestone 1. The desktop accepts it only while open, and draws the title, lines and choices in the window that asked. It never accepts a custody page. Otherwise `#phonePanel` is used. |
| `Connections.open` is true only for the panel | It is also true while the desktop is open, so vehicles, custody and the `Working` laptop model see the same state. `ui-framework` uses the same value to refuse `present` and to report `read().owner` as `phone`. Give it the panel's own state instead (`!city.panel.hidden`), or the desktop blocks itself. |
| `Connections.close()` resets the client to Phone | It also closes the desktop, and closing the desktop calls it. A flag stops the second call, so the reset runs once. |
| `Devices.terminal` marks a public sign-in | It stays as a read-only mirror: true while the player sits at the station with an open session, false as soon as they leave the seat. The session record decides the rest. |
| `Devices.pc` is one fixed seat | It becomes "the player is seated at a registered station". The first registered station is that same seat. |
| Use computer appears only when the phone is left, revoked or offline, and only after sign-in or with a pass | It appears at every station; the access test follows |

Files that change: `src/connections.ts`, `src/device-services.ts`, `src/main.ts` (the `walk.desktopQA` getter), and `src/main.css` with `index.ts` and `thing.ts` in `src/things/ui-framework/` for the two framework fields. Tests that must keep passing: `tests/device-market.test.mjs`, `tests/device-rival.test.mjs`, `tests/custody.test.mjs`, `tests/custody-play.mjs`, the inventory and phone network checks, and `tools/world/findings/system-devices-play/replay.mjs`. That replay's `panel` helper requires `#phonePanel` after choosing Use computer or Open laptop. Change two helpers only. `panel` reads whichever blocking root is open, and `pc` presses Escape, because it steps 2.08 s after E and the desktop has opened by then.

The replay selects buttons by exact name, so keep Local listings, Used laptops, Used phones, Search by location, Find work, Carry a message, Track job, Current job, Sign out phone, Pair phone, Check phone, Pick up phone and Leave phone on desk. It needs exactly one visible button named Back, so the browser's own button is named Previous page. It also expects LAPTOP in capitals in the visible text; the first window's title is therefore styled in capitals in milestone 1. Its touch run is 390 × 844, which is compact. The desktop must offer those rows in its first window when `use('Laptop')` or `use('Computer')` opens it from the phone. That window is Work and wallet, with the old panel's rows in the same states. In milestone 1 it is fixed and fills the work area. Milestone 4 moves its functions into the seven apps and keeps the rows as shortcuts. The replay's `assert.equal(terminal, false)` after standing must still hold.

## States and edge cases

A device screen has these states: `off`, `waking`, `signin`, `signing`, `desktop`, `warning`, `locked` and `closed`. Causes apply in this order: taken, broken, no power, custody, closing, limit, idle, player choice.

| Case | Result |
| --- | --- |
| The map, lift, phone or another panel opens during the wake | The focus change cancels the wake at once. Do not retry until the player sits again or uses the phone choice. |
| The player is hit, arrested, restrained or loses the seat | `player-activity-state` clears the focus or the seat. Close on the next update, reason `interrupted`. The session continues and its idle timer runs. |
| `walk.go` or travel moves the player | It calls `city.close()` and `life.reset()`. The desktop closes, reason `left`. |
| The phone handset must open (a call page) | `ui-framework` removes any open menu with the reason `interrupted`. The desktop saves drafts and closes. |
| A caption or phone notice arrives | The desktop stays. Captions draw above the taskbar and never move the desktop. |
| Battery reaches 0% | A laptop saves drafts, then closes with "Battery empty". It opens again when power returns. Until `home-electronics` exists, only the test control sets this and the next three states. |
| Power fails at a public station | The session ends and drafts are lost, as the library page warns |
| Screen condition 0 | Sign-in is refused with "The screen is broken". Files stay. The number comes from `home-electronics`. The inventory's `condition` is only a model name, here `fold`. |
| Screen condition 1 to 74 | The desktop works. The cracks and dark band appear only on the device in the world, so text stays readable. |
| No network | Files, Notes and stored mail work. Browser and Work and wallet show Offline and Retry. |
| An app throws or does not mount in 5,000 ms | Its window shows "This app stopped" with Reopen and Close. Other windows continue. The app's drafts are not written. |
| A late result reaches a closed window | It is dropped by window serial. A purchase that already committed still stands and appears in its owner's history. |
| Storage refuses a write | "Could not save" with Try again. A checkpoint returns no error, so watch this item's `save-state` status: anything except `durable` or `pending` means failure. The text stays on screen, and the host keeps its memory copy. |
| The saved record is damaged | The host protects it and starts this item empty. Never overwrite the damaged record. |
| The inventory's own save is damaged or newer | `city.state.property` is absent. The desktop refuses laptops and `Connections` shows its old panel. Public computers still work. |
| The page reloads | A laptop returns locked, with its files and layout. A public session returns only if its idle time has not passed. The desktop is not reopened automatically. |
| The browser is resized or rotated | Clamp every window. When compact becomes wide again, restore the stored rectangles. Typed text, focus and scroll stay. |
| The language or text size changes | Labels and sizes update in place. Files and names are never translated. |
| Two devices are used in a row | Only one desktop exists. Opening another first leaves the current one. |
| An in-game date change during a session | The session continues. Daily minutes are split at midnight. |

Walls, doors, glass and floors affect only getting to the device. The inventory's reach test and the seat test already cover them. There is no body contact.

On teardown the module closes the desktop, removes listeners, timers, the presenter and the world picture, and returns the old panel. A failure in an app must never leave its window, because the host removes a feature whose `update` throws, along with every feature that requires it. An error in `setup` is worse: it stops every feature and the map. So `setup` only registers things and reads the save. It must not throw for a missing seat, station, laptop or icon.

## Interfaces

Code lives in `src/things/laptop-desktop-shell/`, tests and measurements in `tools/things/laptop-desktop-shell/`. No downloaded asset is needed. The descriptor is `{id: 'laptop-desktop-shell', requires, version: 1, scope: 'world', accepts, setup}`.

`requires` may name only built features, since an unknown ID stops the whole game: `ui-framework`, `inventory-and-ownership`, `game-clock`, `player-activity-state`, `localized-text-system` and `save-state`. Add `home-electronics`, `computer-lab-kit`, `in-game-web` and `email-and-notices` when each is built. Until then those items connect by calling this service.

**Service**

```ts
type Device =
  | {kind: 'laptop', unit: string}
  | {kind: 'public', station: string, operator: 'uw' | 'kpl' | 'wpl',
     maxMinutes?: number, closesAt?: number, seat: {x: number, y: number, z: number}}
type Reason = 'left' | 'signed-out' | 'idle' | 'limit' | 'closing' | 'elsewhere' |
  'taken' | 'broken' | 'power' | 'interrupted'
interface Desktop {
  open(device: Device, app?: string): boolean
  leave(reason: Reason): void
  signOut(station: string, reason: Reason): void
  registerApp(owner: string, app: App): () => void
  registerStation(station: Device & {kind: 'public'}): () => void
  sessionAt(id: string): Readonly<{person: string, unlocked: boolean, idleMs: number}> | undefined
  files(store: string): FileStore | undefined
  picture(id: string): (g: CanvasRenderingContext2D, w: number, h: number) => void
  canErase(unit: string): boolean
  erase(unit: string): boolean
  read(): Snapshot
  subscribe(fn: (e: {type: string, device: string, reason?: Reason, serial: number}) => void): () => void
}
```

Events are `opened`, `signed-in`, `locked`, `signed-out`, `closed`, `window-opened`, `window-closed`, `file-changed`, `saved` and `error`. They are sent after the state changes, one at a time, and a listener's error is caught. An idle end sends `signed-out` with `idle`, and the page stays open at sign-in.

`registerApp` and `registerStation` throw for a duplicate ID, an unknown operator or a missing function. Callers catch this, because a throw during their setup would stop the game.

**App contract.** It has the same `registerApp(owner, …)` form and 5,000 ms rule as `phone-shell`, but not the same fields: a phone app has routes and an availability function. One owner registers two definitions:

```ts
type App = {id: string, label: string, icon: string, types?: string[], order?: number,
  available(ctx: AppContext): boolean,
  mount(root: HTMLElement, ctx: AppContext): AppView | Promise<AppView>}
type AppView = {suspend(reason: Reason | 'minimised'): void, resume(): void,
  save?(): Promise<'saved' | 'stale' | 'full' | 'missing' | 'locked' | 'failed'>,
  close?(): boolean | Promise<boolean>, resize?(w: number, h: number): void, dispose(): void}
```

`AppContext` gives the device, person, optional file, `files`, `setTitle`, `openApp`, `online`, `key`, `signal` and `print`. An app draws only inside its root. The higher `order` wins when two apps claim a file type, then the smaller ID. A registered app with the ID `browser` or `mail` replaces the built-in one the next time a window opens. An open window is not swapped.

**File store.** `list(folder)`, `get(id)`, `write(id, revision, body)`, `create(folder, name, type, body)`, `rename`, `copy`, `move`, `remove` and `usage()`. All results are frozen copies. `files(store)` returns undefined unless the player can reach and use the device. `stolen-device-contents` registers a read-only provider for residents' laptops by object ID, so generated files do not use the player's save space. A player edit on such a laptop is refused with `locked`.

**Changes to the interface framework.** The built `ui-framework` has one blocking root, and its own model has no overlapping windows. Its spec names this item as "a blocking root with nested focus groups". Register one definition, kind `menu` and capture `blocking`, and draw the desktop in the model's `preview` mount. Two small optional fields are needed on `Definition`:

- `layout?: 'full'` adds the class `ui-full`. The root then covers the game, ignores the caption offset and the 390 px width, and hides the framework's title, its close button and the empty list. The accessible name stays. The close button must leave the Tab order too. With no list items the framework focuses it first, so the desktop focuses Sign in itself after mounting.
- `key?(e: KeyboardEvent): boolean` is called for the open blocking entry before the framework's text-field, Escape, arrow and digit rules, except during composition or with Ctrl, Alt or Meta. When it returns true the framework stops the event and prevents its default. It is required because the present filter stops all key events in the capture phase, closes on every Escape, ignores P and presses the nth button for a digit. For the same reason `keydown` never reaches an app: apps use `input` events, and `AppContext.key(fn)` for other keys.

`Ui.dispatch('back')` does not go through `key`. It closes the whole desktop, treated as `left`.

Without either field the framework behaves exactly as before. Call `present` once for each opening with a new revision, because it refuses one it already shows. The first mount comes a moment later, from a size observer. Raising a window changes only its z-index: a click needs pointer down and up on the same element. Every resize runs the preview's cleanup and mounts it again. The desktop therefore keeps one persistent root element. Cleanup schedules its removal in a microtask, and a new `preview` call with the same mount cancels that and only recalculates the layout, which keeps text, focus and scroll. Language changes use `localize`.

**World picture.** `picture(id)` paints a simplified still for a screen in the city: wallpaper, taskbar, windows, title bars and app icons in their true relative positions, with grey bars for text and no private words. It is redrawn at most twice a second (chosen) and only within 12 m of the camera. Give it to `home-electronics` through `setInput(id, 'laptop-desktop-shell', paint)` and to `computer-lab-kit` through the lease from `screenSurface(station)`. Release both on sign-out. Their own order for broken, unpowered and off screens wins over this picture. Until those items are built, the present screens stay as they are.

**Saves.** One world record under `waterloo.thing.1.laptop-desktop-shell`, version 1, holds stores, layouts, wallpaper, the laptop lock state, the public session and daily minutes. `accepts` checks every limit, ID, enum and time. Drafts, focus, window fades and listeners are not saved. An old save has no record and starts with empty stores. A payload that fails `accepts` is only warned about, so check limits before each write. The store key is the inventory unit ID. A public session is saved with the game instant of its last activity. Existing city saves are not rewritten.

**Test controls.** Milestone 1 adds `walk.desktopQA`, present only with `?qa`, beside `clockQA` in `src/main.ts`. It reads state, rectangles, session times, events and store sizes. Its `set` changes test inputs only: idle ms, network, charge, power, screen condition, the next sign-in's delay, a test station and a failing write. Each milestone adds the inputs its checks need. The module also calls `registerCapture('laptop-desktop-shell', …)` for harness cases.

**Hooks for later items**

| Item | Hook |
| --- | --- |
| `laptop-and-computer-use` | `open`, `leave`, `closed`, `sessionAt` for shoulder watching and theft of an unlocked laptop |
| `home-electronics`, `computer-lab-kit` | `picture`, `registerStation`, power and condition input |
| `public-computer-terminals` | `registerStation`, `maxMinutes`, `closesAt`, `print` and kiosk stations with one app |
| `web-browser-and-sites`, `phone-email`, `phone-banking-app` | `registerApp` |
| `productivity-apps`, `writing-and-notes`, `laptop-games` | `registerApp`, `files`, file types |
| `stolen-device-contents` | read-only file provider and a second sign-in choice |
| `job-it-help-desk`, `quest-fix-it` | `erase` to set up a laptop, `signOut`, `sessionAt` |
| `job-co-op-software-developer`, `job-office-worker`, `hobby-coding-side-projects`, `comp-hackathon`, `event-hack-the-north` | apps opened by `open(device, app)`, plus `saved` and `file-changed` |
| `interface-sound-set` | the events above. This item plays no sound itself. |
| `screen-reader-menus`, `text-size-and-ui-scale`, `french-localization` | roles, the text factor and message keys |

`print` returns `unavailable` until `computer-lab-kit` or `public-computer-terminals` supplies a printer, and the Print row is then hidden.

## Coverage

| Clause of the task | Milestone |
| --- | --- |
| Full-screen desktop, login | 1, with public sessions in 5 |
| Player's own laptop, files, stolen with their files | 1 and 3. Theft in play needs a later item. |
| Lab or library computer | 1 and 5, then every public station in 6 |
| Windows, taskbar, a look of our own | 2 |
| Browser, email, productivity apps | 4: working Browser, Mail and Notes, plus the contract for the finished ones |
| Log out after idle | 5 |

**Which computers.** A station is a `workstation` model with a seat in front of it. Nothing links the two today, and there are three sources of seats:

| Source | Seat |
| --- | --- |
| `Room.prop` in `src/room.ts`, full size on the floor | 0.64 m in front. In 26% of cases a resident sits there instead. |
| `computing` in `src/math.ts` (MC labs such as 3008 and 3010) | A narrower model, with its own seat 0.624 m in front. A fixed pattern gives one place in eight to a resident. |
| `src/health-furniture.ts` and other hand-placed rooms | Their own seat, or none. The three scaled rows in `src/eng-three-halls.ts` get none from `Room.prop`. |

So do not hook `Room.prop`. Use the existing `Interiors.rendered` set, whose functions run after each room is built, and also visit rooms already live. Read the `workstation` instances in `room.group` (`room.items` is empty by then). Match each to the nearest entry of `room.activity.points` that has a `seat`, is in front and lies within 0.80 m, the matching distance in `computer-lab-kit`. Each seat matches one station. Remove the stations in `room.cleanup`. Workstations without a match stay decoration.

Many workstations stand in staff offices, for example in `src/davis-offices.ts`. A match is public only when its room is on this module's list of buildings, levels and room bounds, which milestone 6 writes from a survey of all matches. The rest are `staff` and do not open. Before milestone 6 only the Dana Porter seat is registered.

`computer-lab-kit` reports 2,441 workstations over 346 floors; that count was not repeated here. The E2 and CPH labs use `display` models instead, so they join when `computer-lab-kit` is built. Laptops on tables belong to residents. Kitchener and Waterloo public library computers register through the same call when their rooms exist, using the limits above. Home and office computers register when `home-electronics` and their room items exist.

A station ID is `building/level/index`, with the index in instance order. When `computer-lab-kit` is built, use its `room/index` ID and drop the older one. A saved public session with an unknown station ID is discarded.

French and English cover every label. Each new message has French text or a row in `tools/things/localized-text-system/fr-CA-pending.json`.

## Art direction

Lantern should look like a calm, slightly homemade system from a small Canadian company. It must not be mistaken for a real one: no four-pane mark, fruit, centred dock, coloured trio of round buttons or real product name. The bought laptop's listing contains a real model name, so never show that name on the desktop. The mark is a small lantern: a rounded rectangle with a handle arc and one warm dot.

| Part | Value |
| --- | --- |
| Wallpaper | Deep green #24424a with three broad, low hill shapes. The other two choices are plain slate and warm clay. |
| Taskbar | #172222 with white text, contrast 16.30 to 1 |
| Window | Paper #f6f2e8 with ink #192123, contrast 14.64 to 1 |
| Quiet text on paper | #4d585a, contrast 6.57 to 1 |
| Front title bar | Teal #1f6670 with white text, contrast 6.58 to 1 |
| Rear title bar | Paper with ink text and a 1 px teal line, so the front window is clear without colour |
| Error | #8d2f22 on paper, contrast 7.33 to 1, always with words |
| Focus | 3 px outline: gold #ffcf36 on dark parts, teal on paper |
| Type | Inter from the interface framework: 600 16/22, 700 20/25 for headings, 600 14/19 for the bar |
| Shape | 8 px window corners, square when filled. Spacing 4, 8, 12 and 16 px. One soft shadow, 0 8px 24px at 28% black. |

Icons are original line drawings on a 24 px grid with a 2 px stroke. All seven app icons and the mark together are at most 24 KB of inline SVG. The page is clean: glare, dust and cracks belong to the device in the world.

Show it beside the present phone handset and the [Waterloo mark](../../public/mark.svg). They should look like one game, with the phone dark and the desktop windows light.

**Budget.** The desktop adds 0 WebGL draw calls, 0 triangles and 0 textures. It uses at most 1,200 elements with six windows open, and at most 12 MB of JavaScript memory (both chosen as small beside the game, neither measured). The world picture paints into the screen canvases that `home-electronics` and `computer-lab-kit` already own. At 512 × 288 with mipmaps one is 512 × 288 × 4 × 4/3 = 786,432 bytes. A changing canvas cannot use KTX2. The worst case is one laptop and one public session, so 2 × 786,432 = 1,572,864 bytes, counted in their budgets.

## Milestones

```json
[
  {"title": "Open, sign in and leave", "goal": "Sitting at the Dana Porter computer or opening the owned laptop shows a full-screen sign-in page and desktop, and Escape returns to the chair with the old functions still reachable."},
  {"title": "Windows, taskbar and look", "goal": "Up to six windows open, overlap, drag, resize, fill halves, minimise and close by pointer, touch and keyboard, in the Lantern design at every supported screen size."},
  {"title": "Files that stay with the laptop", "goal": "Files, folders, limits and layouts are saved per device, leave with a stolen laptop, return with a recovered one and never appear on a replacement."},
  {"title": "Working apps and the app contract", "goal": "Files, Notes, Browser, Mail, Work and wallet, Devices and Settings all work, take over the old laptop panel's functions, and other items can add or replace apps."},
  {"title": "Public sessions", "goal": "Public computers need a sign-in, warn and sign out after idle time or a time limit, survive a short absence and erase session work at sign-out."},
  {"title": "Every computer in the city", "goal": "Each usable workstation opens the desktop, screens in the world show the current layout, and speed, language and access checks pass across the map."}
]
```

## Acceptance checks

Run every check on Ralph, the Apple silicon Mac mini, in Chrome with Metal. Unless a check says otherwise, use 960 × 540 CSS pixels, pixel ratio 1, English, normal text size, clear sky and no job. Use the capture harness with `?qa` and the case fields `seed: 1` and `when: "2026-09-17T13:00:00-04:00"`, a Thursday. Replacing `Date.now` alone does not set the game clock. Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()`, and advance with `__take.advance(tick)` at 60 ticks a second. Coordinates are metres east and south. Angles are radians. `walk.desktopQA` and the capture adapter do not exist until milestone 1 delivers them.

**Setup C, the library computer.** Go to LIB with `walk.go`, `await walk.streaming.drain()`, load level 2 with `walk.rooms.load`, call `walk.rooms.enter` and await the room's `ready`. Its floor is at 6.788 m. Teleport the player to east −20.705, south 47.544, yaw −1.107, and place the camera with `walk.chase.place(-1.107, 0.19)`. These come from the room point (−6.741, 14.702), the origin (−21.247, 31.38) and the yaw 0.46342. The seat is at (−19.936, 47.160), 0.86 m away and inside its 1.77 m reach. Check that no resident is within 0.5 m of it. Press E for 80 ms. The step in which `walk.life.seat` becomes set is time 0.

**Setup L, the laptop.** Before setup C, make the player the buyer of the used laptop with `walk.inventoryQA`'s `arrange` and `settle`. After sitting, press P at 100 ms, which cancels the automatic opening, then choose Open laptop.

**Cameras.** The normal view is the player's own screen. For the wide view, close the desktop or hide its root, since it covers the canvas. Then set a separate camera after `walk.update` and before `walk.render`, as the device replay does: eye (−21.7, 2.24, 46.18) and target (−19.62, 0.93, 47.51), with heights above the floor.

**Time.** Pinned time stands still, so exact idle times use the test control. Checks 18 and 19 also use `walk.clockQA.live()`, then `walk.city.elapse(minutes, reason)`.

1. **Milestone 1, opening.** Use setup C with no more input. At 1,483 ms the desktop is closed, and by 1,517 ms the sign-in page is open. This is 1,500 ms ± one step of 16.7 ms. Its rectangle is 0, 0, 960, 540. Save the normal view and the wide view. In the wide view the player is seated and does not intersect the desk.
2. **Milestone 1, signing in and leaving.** At the sign-in page press Enter once. The desktop appears within 100 ms, with exactly one `signed-in` event. Hold Enter for 2,000 ms in a second run and still get one event. Press Escape. The desktop closes in the next frame, the player is still seated at the same position within 0.001 m, and focus returns to the scene.
3. **Milestone 1, edge cases.** (a) Hold S from 1,000 ms during the wake. The desktop never opens and the player stands. (b) Open the map at 1,000 ms, close it and step 3,000 ms. The desktop does not open over it or after it closes. (c) Press P at the desktop. The phone opens and lists Use computer. (d) Delay the sign-in result by 6,000 ms with the test control. Retry shows at 5,000 ms, and the late result changes nothing.
4. **Milestone 1, access.** Choose Leave phone on desk at setup C. With no pass, sign-in is refused with the IST message. Walk to the IST desk near (−2.441, 37.668) on the same floor, where a resident must be standing, and choose Ask about access. At the station, sign-in then succeeds once and `authorization` is removed. If none stands there with this seed, use a seed where one does. For a laptop, issue one with `walk.inventoryQA.command`, held by the player but owned by a resident and not permitted. Only Leave is offered.
5. **Milestone 1, old behaviour.** The device market tests, rival replay, custody replay, phone checks and `system-devices-play/replay.mjs` pass in both its normal and `ALTERNATE=1` runs. Only the replay's `panel` and `pc` helpers have changed. A framework menu without `layout` and `key` gives the same rectangles and key trace as before.
6. **Milestone 2, window sizes.** Open five windows at 960 × 540. Each is 595 × 354. Their left edges are 104, 128, 152, 176 and 200, and their tops 24, 48, 72, 96 and 120. The last ends at 795 and 474, inside 960 × 492. At 720 × 480 the size is 446 × 311 and the last ends at 646 and 431. Open six and try a seventh: the count stays 6 and the message shows. Save normal views at both sizes.
7. **Milestone 2, dragging.** At 960 × 540 drag the first title bar 3 px: nothing moves. Drag it 200 px right and 50 px down: the window is at 304, 74 within 1 px. Release at x = 8: it fills 0, 0, 480, 492. Release another at x = 9: it does not fill. Drag to x = −2,000: the left edge is 120 − 595 = −475. Press Escape during a drag: the start rectangle returns and the desktop stays open.
8. **Milestone 2, without dragging.** Using only the keyboard, then only taps, open two apps, set Left half and Right half, resize, move, minimise, restore and close. Every step works. Each target is at least 44 × 44 px, except the resize handle at 24 × 24, whose menu alternative passes.
9. **Milestone 2, small screens and edge cases.** At 719 × 480 and 390 × 844 all windows fill the work area. Type "abc" in a field, then rotate from 390 × 844 to 844 × 390. The text, cursor and window remain. At 720 × 480 with text at the largest supported size, no label is clipped and every window can be closed. With reduced motion no fade runs.
10. **Milestone 2, look.** Render the desktop beside the phone handset in one wide image, 1920 × 1080. The colours match the art table exactly, and the contrast ratios are at least the listed ones within 0.05. A reviewer who has not seen the spec does not name an existing operating system as its source.
11. **Milestone 3, theft and recovery.** In setup L create "Essay" with 1,000 characters and wait for the save. With the desktop open, commit a `take` through `walk.inventoryQA.command`, with producer `city-property` and a resident as actor. It closes on the next update, reason `taken`. Issue a second laptop to the player with producer `fixture`, since the market sells only one: it has 0 files. Commit `recover` for the first with the same producer and its theft case ID, and choose it from the list: "Essay" has all 1,000 characters and the same window rectangle. Repeat across a page reload at each stage. Save a normal view of both laptops' Files windows and a wide view of the seated player just after the theft.
12. **Milestone 3, limits.** A file of 32,768 bytes saves and one of 32,769 returns `full` with the old body intact. File 64 saves and file 65 is refused. Issue four laptops with the fixture command. Three stores of 131,072 bytes total 393,216, and one more file in the fourth is refused. The complete record is at most 524,288 bytes. Report the time of one checkpoint at that size.
13. **Milestone 3, conflicts.** Two views read revision 4. The first write returns `saved` with revision 5 and the second `stale`. Make writes to `waterloo.thing.1.laptop-desktop-shell` throw with the test control: "Could not save" shows, the text remains, and Try again succeeds after storage is restored. A move whose copy fails leaves the original.
14. **Milestone 4, apps.** In setup L open all seven apps in turn, with at most six open. Each performs its listed function, and Browser reaches Used laptops and shows the food counter line. The button names used by the device replay appear in the first window whenever the old panel offered them. Search the launcher: there are no tiles for writing, spreadsheet or code apps. Save a normal view with Browser and Notes side by side and a wide view of the seated player.
15. **Milestone 4, failures and replacement.** Register a test app that throws on mount, one that never resolves and one with ID `mail`. The first shows "This app stopped", the second does so at 5,000 ms, and the third replaces Mail for new windows only. Removing it restores the built-in Mail. With the network set off by the test control, Files and Notes still work and Browser shows Offline.
16. **Milestone 4, autosave.** Type at 0 ms and stop. No write occurs by 1,983 ms, and one has occurred by 2,017 ms. Type again and take the laptop 1,000 ms later: the new text is absent after recovery and the earlier text is present.
17. **Milestone 5, idle time.** Sign in at setup C with a file in Session and one in Account. With idle at 839,999 ms there is no warning. At 840,000 ms it shows 60 s. Activity at 899,999 ms keeps the session. In a second run with none, 900,000 ms signs out with `idle`. The Session file is gone, the Account file remains, and the page's elements contain none of the private text. Save the warning as a normal view.
18. **Milestone 5, absence.** Leave with Escape, stand and walk 4 m away. On the live clock, call `walk.city.elapse(10, …)` and sit again: the windows are there without a sign-in. Repeat with 20 minutes: the sign-in page shows. Save a wide view of the empty chair. Open the map and advance the harness by 20 minutes: idle time grows by 0 ms. Choose a time by hand and step 60 s: idle time does not grow.
19. **Milestone 5, limits.** Press a key once a minute, so the idle limit never applies. For a test station from the test control with 60 minutes and 45 already used, the warning shows after 10 minutes and the session ends after 15. For `closesAt` 20:00, sign-in at 19:44 gives a warning and one minute, and at 19:45 it is refused. If the limit and the closing coincide, the reason is `closing`. After midnight the used time is 0.
20. **Milestone 6, every station.** Load each floor that contains a `workstation`. Every instance is reported once as public, staff, resident's place or no seat, and the four totals add up to the instance count. No seat belongs to two stations. Sit at each public one: the desktop opens, and it closes with Escape. Staff ones do not open. MC 3008 must have public stations, because its seats are made in a different way. Report the totals by building. Save normal and wide views at one station each in LIB, DC, MC and a residence.
21. **Milestone 6, world screen.** This needs a screen from `computer-lab-kit` or `home-electronics`. If neither is built, paint `picture` into a test canvas, do the comparison and leave the 2 m and 12 m views to the first of those items. With two windows open, draw the full desktop scaled to 512 × 288 and compare it with the world picture. Each window, title bar and taskbar rectangle differs by at most 2 px. After replacing text regions by their average colour in both, the mean difference is at most 6 of 255 per channel (chosen as hard to see at 2 m). Save both as a pair, plus a wide view at 2 m and at 12 m. No readable private word appears.
22. **Milestone 6, speed.** Record outside the capture harness, because it replaces the page's timer. With six windows open, drag one for 10 s. Script and layout time per pointer event is at most 2 ms at the 95th percentile, and opening the desktop takes at most 100 ms. The scene's draw calls and triangles are identical before and after opening. There are at most 1,200 elements. After 50 openings and closings, listener count and element count return to their first values and memory grows by at most 2 MB.
23. **Milestone 6, language and access.** Repeat checks 2, 8 and 17 in French with no English label left and no clipped text. Every window has a dialog or region name, the front window is announced on change, and focus never reaches the game behind the desktop.

All chosen timings are design values until play confirms them, above all the 1,500 ms automatic opening, the 120 ms fade, the 2,000 ms autosave, the 60 s warning and the 10 minute lock.

## Out of scope

- Lid, typing hands, poses, camera moves, table theft and shoulder watching: `laptop-and-computer-use`.
- Device models, batteries, screen damage and light: `home-electronics` and `computer-lab-kit`.
- The complete browser: `web-browser-and-sites`. Page content: `in-game-web`.
- Email content, sending and offers: `email-and-notices` and `phone-email`.
- Documents, spreadsheets, code and study tasks: `productivity-apps` and `work-task-kit`.
- Kiosks, printing charges, bookings and staff help: `public-computer-terminals` and `library-services`.
- Contents of residents' laptops: `stolen-device-contents`.
- Excluded: real websites and operating systems, multiplayer, nested folders, custom wallpapers and installing programs.
