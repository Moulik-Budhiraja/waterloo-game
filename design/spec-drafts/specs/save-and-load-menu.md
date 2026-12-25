# Save and load menu

## Summary

The Save tab of the pause menu becomes a full save and load screen. The player can keep 12 named manual saves, each with a picture of the moment, the in-game date and time, the place and the money in hand. The game also keeps three rotating autosaves, made after sleep, after map travel and after every five minutes of play once things are calm, plus one safety save made just before any load. Replacing or deleting a save always asks first and shows what would be lost. Loading puts the player back at the place, floor and direction where they saved. A damaged save, or one from a newer version of the game, says so in one plain sentence and offers the last good autosave.

## References

No gameplay footage was timed for this spec, because the computer it was written on cannot play video. No animation or feel timing here is presented as measured. Screens in this item change without movement, as `pause-menu` already specifies, so there is no animation interval to count. Every timing below is marked chosen.

| Source | Date | What it shows and what to take |
|---|---|---|
| [Game Accessibility Guidelines, full list](https://gameaccessibilityguidelines.com/full-list/) (the wishlist reference) | Undated, read December 2026 | Lists "Provide an autosave feature", "Provide a manual save feature" and "Provide gameplay thumbnails with game saves". Take all three. |
| [Xbox Accessibility Guideline 115, error messages and destructive actions](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/115) | Archived page updated 2 December 2026 | Destructive actions, including overwriting a save, should be reviewable, confirmed or reversible, without a held button. Errors should be easy to tell apart. Take the comparison before overwriting, the safety save before loading and the absence of holds. |
| [Red Dead Redemption 2 save guide](https://howtovideogame.com/red-dead-redemption-2-save-game-how/) | 24 September 2026, updated 7 November 2026 | Describes 15 manual slots and one separate autosave slot that is always overwritten. Saving is blocked in missions, in combat, when wanted and in minigames. Take the separate autosave area and the blocked states. Three autosaves replace its one, because one damaged autosave would leave nothing to offer. |
| [GTA V story mode save guide](https://afrsports.co.uk/blogs/2026/08/22/guide-how-to-save-in-gta-5-story-mode-easy-steps.html) | 22 August 2026 | Describes saving by sleeping in a bed, a Quick Save on the phone, a choice between an empty slot and an existing one, autosaves after missions, and refusal when wanted or fighting. Take sleep as a save point and the choice of slot. |
| [Indexed Database API 3.0](https://www.w3.org/TR/IndexedDB/) | W3C Working Draft, 30 October 2026 | A transaction either commits whole or is rolled back. The `complete` event follows the commit, and `strict` durability asks the browser to flush to disk. Take one strict transaction per save. |
| [MDN, storage quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) | 5 January 2026 | localStorage is limited to about 5 MiB, while IndexedDB can use a large share of the disk. Browsers may evict sites that have not asked for persistent storage. Take IndexedDB for slots and one request for persistence. |
| `design/specs/save-state.md` and `src/things/save-state/` | In the repository | The connected service, `createStore(entries, backend).connect(signal)`, provides `capture()` and `inspect()`. They leave slot storage, confirmation, last-good retention, autosave timing and applying an image to this item. |
| `design/specs/pause-menu.md` | In the repository | A spec only: `src/things/pause-menu/` does not exist today. It will provide the Save tab, the page panel, input order, colours and the common test start S. |

What the game has today: progress is one set of browser records that saves by itself. There are no slots and no way back to an earlier moment. A reload normally starts at the Arts Quad. The exceptions are custody, bus duty or `#platform5`, carried household books, and `?ion`, each of which has its own start in `src/main.ts`. Only custody and carried books save a position. Keep those live records exactly as they are. When `pause-menu` is built, replace its interim Save page. Delete nothing else.

## Player experience

The player presses Escape and moves to Save. On the left is a list of saves with small pictures. "New save" is at the top, then the three autosaves, then "Before loading" when there is one, then the manual saves, newest first. On the right is the chosen save: a larger picture, its name, the place, the in-game date and time, the money, and when it was made in real time.

Choosing "New save" opens a name field already filled with the place, such as the name the game shows for the Arts Quad. Pressing Enter saves. The new row appears at once with the view that is frozen behind the menu, and the page says "Saved."

Choosing Replace on an existing save shows the old save and the current moment side by side, with both pictures, places, dates and amounts of money. The first button, "Keep old save", has the focus. Nothing is held down and nothing counts down.

Choosing Load says which moment will return and that the current moment will be kept under "Before loading". After confirmation the normal loading screen appears, and the player is standing where they saved, on the same floor, facing the same way, with the same money and time of day.

In ordinary play the player does nothing. After waking, after arriving from the map and roughly every five minutes, the word "Saving" appears in a corner, changes to "Saved" and goes away. It never appears during a fight, a chase, a conversation or a drive.

If a save is damaged, its row says "Damaged". Its page says "This save is damaged and can't be loaded." Below that is one button that loads the last good autosave, with its place and date written beside it.

A good version is predictable. The picture matches the moment, a save made on the fifth floor returns to the fifth floor, and a failure never costs an older save. A bad version has any of these faults: a black or stale thumbnail, a hitch every five minutes, an autosave taken in mid-fight, a slot named only by a number, a confirmation whose default destroys the old save, a load that silently mixes two saves, or an error code in place of a sentence.

## Behaviour and numbers

### Slots

| Kind | Count | Slot IDs | Who writes it |
|---|---|---|---|
| Manual | 12 | `manual-1` to `manual-12` | The player only |
| Autosave | 3 | `auto-1` to `auto-3` | The game only |
| Before loading | 1 | `before` | The game, before every confirmed load |

All counts are chosen. Twelve fills two screens of the list and is close to the 15 slots reported for Red Dead Redemption 2. Three autosaves cover about 15 minutes of calm play. Autosaves and "Before loading" can be loaded and deleted but not renamed or replaced by the player.

### What a save holds

A save is three records under one slot ID.

1. `meta`: slot ID, kind, name, reason, format number 1, real save time in milliseconds, in-game year, month, day and minute, place as text and as a localized `Reference` when there is one, money in whole cents, build string, complete flag, data length in bytes and checksum.
2. `data`: one JSON string holding `{format:1, image, legacy, catalogue}`. `image` is the image from `save-state` `capture()`. `legacy` maps four localStorage keys to their raw strings, or to null when absent: `waterloo.city.1`, `oak.care.1`, `waterloo.households.v1` and `waterloo.atmosphere.v1`. These four are not covered by `capture()`. `catalogue` lists the ID and version of each world feature in the build that made the save.
3. `picture`: a JPEG.

The checksum is CRC-32 (polynomial 0xEDB88320, reflected, initial value and final XOR 0xFFFFFFFF) over the UTF-8 bytes of the `data` string. CRC-32 is chosen because it finds accidental damage cheaply, and the save is not a security boundary.

The money is `Math.round(city.state.data.cash * 100)`. It is shown with the existing `cents` profile of the `localized-text-system` `format()`, so 45 dollars is "$45.00" in English. Zero is "$0.00". A bank balance is not included, because the want line asks for one amount and cash is the amount the game already shows.

The date is taken from the `game-clock` service, `ctx.get('game-clock').now()`, which gives `year`, `month`, `day` and `minuteOfDay` and is the clock that is saved. Do not use `waterloo.value`: while a time chosen on the weather page is waiting, that value already shows the choice, but the saved clock has not moved. With `?qa` it also stays pinned to the browser's time. The text is made from the existing `civil` and `phone` format profiles, as "December 19, 2026, 12:00". The real save time uses `instant` and `phone` and is shown smaller as "Saved December 24, 2026, 15:42". The label "Saved" prevents confusion between the two.

### Player pose

This item is also a world feature with ID `save-and-load-menu`, version 1. Its record is `{x, y, z, yaw, pitch, building, level}`. Positions are in metres and angles in radians. `building` is the active room's `l.b.id`, a number, or null outdoors. Do not use `l.b.ref`: 2,316 of the 2,391 blocks in `public/assets/campus.json` have none, while every ID is present and unique. `level` is the room's level number, or null; 0 is a real lower level. `yaw` and `pitch` are those of `chase`.

The host's `flush()`, `pagehide` and stop call `save()` on every feature, so `save()` must always return something that `accepts` allows. It returns the pose held in memory by the last capture, or the pose already on disk, or null if there has never been one. The pose therefore changes only when a slot is captured, and it travels inside the image. An ordinary reload does not act on it and starts where it does today.

`accepts` allows null. Otherwise it requires finite numbers, x and z accepted by `insideWorld`, y from −50 to 500 m, pitch from −1.5 to 1.5 rad, and either both or neither of `building` and `level`. The height and pitch limits are chosen to be wider than any place in the game.

### Capturing

Capture runs in one JavaScript task, in this order:

1. Check that saving is allowed, using the table below.
2. Put the current pose in memory, ready for this item's `save()`.
3. Call `pets.save()`, then `homes.save()`, then `city.state.save()`. Homes go before the city because `homes.save()` first updates the inventory through `guard.property`.
4. Call the feature host's `flush()` last, so that every world record includes those changes.
5. Call `save-state` `capture()` and read the four raw legacy strings.
6. Read the place, clock and money for `meta`.

A feature cannot reach `flush()`, `pets`, `homes`, `render()` or `placeName()` today: none of them is in the feature `Context`. `main.ts` must supply them, as listed under "Changes to shared code".

One task matters because `src/things/economy/city.ts` compares the economy record with the payment sequence in the city record. If the two came from different moments, a load could count a payment twice.

`city.state.save()` and `homes.save()` return false on failure. `pets.save()` returns nothing and hides a failed write, so afterwards compare the stored `oak.care.1` string with `JSON.stringify(pets.s)`. A false result, a difference, or any issue from `capture()` makes the capture incomplete. `capture()` lists an issue for every status except empty, durable and upgraded, and it does not include device records.

An incomplete autosave is not written. An incomplete manual save asks first: "Some progress could not be included. Save anyway?" If accepted, the slot is marked incomplete, its page says "Some progress is missing from this save.", and it is never offered as a good save. An incomplete safety save is written and marked in the same way without a second question.

The place is the location part of `placeName()` only: the room title, Petro-Canada, the district or Lester Street. Today that function returns pet, response and transit messages first, so a save could otherwise be named after a status. Split the location part into its own function that both callers use. It returns English text and passes a `Reference`, or nothing, to its callback.

### When saving is allowed

| Condition | Manual save | Autosave | Sentence for a manual save |
|---|---|---|---|
| Clock journal pending: `bridge(city).api.pending()` returns an ID | No | No | "The game is still finishing a time change. Try again in a moment." |
| Held by police: `restraint` is not `free`, or `status.receipt` | No, the menu is not available | No | "You can't save while you're being held." |
| Chased: `status.wanted`, which means the active case is in state `follow` | No | No | "You can't save while the police are looking for you." |
| Fighting: action kind `fighting`, or an entry of `crowd.encounters.active` whose `mode` is `fight` or `run`. Ignore `down` and `return`, which can last long after a fight | No | No | "You can't save during a fight." |
| Knocked down: `status.down` | No, the menu is not available | No | "You can't save during a fight." |
| Driving duty: `status.duty` | No, the menu is not available | No | "Finish your shift before saving." |
| Moving car or cycle: `drive.exitSpeed` or the size of `cycles.speed` is 0.5 m/s or more | No | No | "Stop before saving." |
| Riding: `support.role` is `passenger` | No | No | "Get off before saving." |
| Airborne: `body` is `airborne` | No | No | "You can't save while you're in the air." |
| Conversation or open phone | Yes, after the menu has closed it | No | None |
| Any other action, focus or seat | Yes, but the action itself is not restored | No | None |
| Map travel in progress | No, the menu is not available | No | None |

The names without an owner are fields of the `player-activity-state` snapshot. Where the menu is not available, `can('openMenu', {owner:'map'})` refuses it or `toggle()` returns early. Those sentences are therefore the text of the rejection from a direct `save()` call and are never seen in the menu.

These refusals are chosen because a chase, a fight, a fall and the motion of a vehicle are not stored, so loading would otherwise be a way to erase them. Custody and bus duty are stored, but they have their own starting places and rules, so slots stay out of them. Do not use `status.shift`: it means only that the day's driving job is held, it is stored, and it stays true while that job is paused, so it would block saving for a long time. Do not use `status.moving` either: it is true at any speed that is not zero, and has no unit.

The first matching row supplies the sentence. The limit of 0.5 m/s is chosen because it is below walking pace and above physics jitter. The "New save" and Replace buttons stay visible when saving is refused, marked `aria-disabled`, with the sentence under them.

### The picture

The picture is 320 × 180 pixels, JPEG at quality 0.8, with a target of at most 40 KB. If the result exceeds 40 KB, encode once more at quality 0.6 and keep that result whatever its size. These values are chosen: 320 × 180 fills the detail view at one to one, and JPEG is encoded by every supported browser.

The renderer does not keep its drawing buffer, so the canvas must be read in the same task as `render()`. Take the largest centred 16:9 rectangle of `canvas.width` × `canvas.height`. Those are drawing-buffer pixels: the game draws at up to 1.5 times the page size, or 1.6 on mobile. At a ratio of 1, 960 × 540 uses the whole canvas, 480 × 320 uses 480 × 270 starting 25 px from the top, and 320 × 480 uses 320 × 180 starting 150 px from the top. At a ratio of 1.5 multiply each by 1.5.

- **Manual save.** The world is frozen, so call `render()` exactly once and call `createImageBitmap` with that rectangle in the same task. This happens when the name field or the replace comparison first needs the picture. The picture is reused until the menu closes, because the world does not update while paused. Opening the menu puts the exposure into its preview state (`lens.exposure.preview(true)`), and a time chosen on the weather page is already shown in the light. A builder must check that this one render matches the last frame before the menu.
- **Autosave.** Use a one-shot callback after the next ordinary `render()`. Capture runs on one frame and the picture is taken on the next, so that both costs do not fall on one frame. At 60 frames per second the two moments are about 17 ms apart.

The interface is HTML and is not in the canvas, so no menu, name or notice appears in a picture. If a picture cannot be made, the save is still written and shows a flat `#1c2928` rectangle with the place name.

### Writing

Slots live in the IndexedDB database `waterloo-saves`, version 1, with three object stores named `meta`, `data` and `picture`, each keyed by slot ID. A save writes all three in one `readwrite` transaction with `{durability:'strict'}`. The page says "Saved." only after `complete`. An abort leaves the old save untouched.

After `complete`, read `data` back and compare its checksum. If it differs, mark the slot damaged and say "This save could not be written." Only one write runs at a time. A manual save waits for a running autosave, and a second request for the same slot while one is running is ignored.

The first successful manual save calls `navigator.storage.persist()` once. The answer changes nothing the player sees.

### Names

- A name has 1 to 32 characters after trimming, counted as code points. The limit is chosen to fit one line at 16 px in the detail column.
- The field starts with the current place name, cut to 32 characters, with all of it selected.
- An empty name uses the place name. Line breaks and control characters are removed.
- Two saves may have the same name, because picture, date and money distinguish them.
- Names are written with `textContent`, never as markup.
- Autosaves are named by reason: "Autosave: slept", "Autosave: travelled" and "Autosave". The safety save is "Before loading".

### Autosave

An autosave request has a reason: `sleep`, `travel` or `timer`.

- **Timer.** Add up the `dt` of play updates while the game is not paused, hidden, travelling or frozen. At 300 s the timer requests an autosave. The value is chosen as the plainest reading of "every few minutes": three slots then hold about 15 minutes. Any completed autosave, manual save or load resets the sum to 0.
- **Travel.** Subscribe to `player-activity-state`. A completed journey is a change whose `cause` is `finish`, whose previous action has kind `travel`, owner `map` and phase `committed`, and whose current snapshot has no action. The player must also be within 0.5 m of the action's target, which is the text `x/z`; the distance is chosen as less than one step. The phase alone is not enough, because `go()` in `src/main.ts` commits before it moves the player and can still fail or be cancelled after that. The owner matters because a clinic journey (`src/recovery.ts`, owner `recovery`) has the same kind. The first arrival at startup has no travel action and makes no request.
- **Sleep.** The item that owns sleep calls `autosave('sleep')` once the player is awake. As a fallback, a finished `game-clock` skip whose reason is `sleep` makes the same request. Today no code uses that reason. The reasons in play are `shift`, `course`, `clinic`, `repair`, `supply`, `duty`, `manual` and `live`; test controls also use `overnight` and `test`. None of them counts as sleep.

A request waits until play has been calm for 3 s without a break, then is carried out. Three seconds is chosen so that a pause between two punches does not count as calm. Calm means that every autosave row in the table above allows saving, the player is on the ground, and `player-activity-state` shows no action, no focus and no restraint. Walking and running are calm.

Several waiting requests become one save, with the reason chosen in the order sleep, travel, timer. If a request fails or is incomplete, try again after 30 s of play, chosen so that a full disk does not cause constant work. A waiting request is dropped by a reload.

Choose the slot in this order: an empty autosave slot, a damaged or unreadable one, then the oldest by real save time. A good autosave is therefore replaced only when all three are good, so at least two good ones always remain. There is one exception. If the newest autosave has the reason `travel` and was made under 60 s of play ago in this page load, another `travel` save replaces that same slot, so that a quick tour of the map does not push out older moments. The value is chosen as longer than looking around and leaving again.

### The saving note

The text "Saving" appears at the start of capture and becomes "Saved" after the write completes. "Saved" stays for 1.5 s, which is chosen as long enough to read one word. If writing takes under 0.5 s, "Saving" still stays for 0.5 s to avoid a flash. The note is 14 px text in `#f6f4eb` on `#172222` at 80% opacity, 16 px from the right and bottom safe edges, and it moves above any subtitle or touch control there. It has no sound and is not read aloud, because it is routine.

If two autosaves in a row fail, the note reads "Autosave isn't working. Open Save in the menu." for 5 s, once per page load, and is announced politely to screen readers.

### Loading

1. The player chooses Load. Verify the slot, using the rules in the next section.
2. The confirmation reads "Load this save?" with the save's picture and details, and "Where you are now will be kept as Before loading." The buttons are "Cancel", which has the focus, and "Load".
3. On Load, capture the current state into the `before` slot. This save ignores the refusal table, because it is a way back and not a chosen save. The one exception is a pending clock journal: Load then shows that row's sentence and does nothing. The safety save also keeps the raw strings of any protected damaged records in an extra `raw` field.
4. If the safety save fails, ask "Where you are now could not be kept. Load anyway?" with "Cancel" focused.
5. Write the localStorage key `waterloo.load.1` as `{"slot":ID,"checksum":N,"attempts":0}`.
6. Use `history.replaceState` to remove the hash and the `shift` and `ion` parameters from the address, then call `location.reload()`. Other parameters stay.

Loading by a fresh start is chosen because many systems read their state only when they are created. It also means the old page's final saves on `pagehide` land before the chosen save is applied, so they cannot overwrite it. A reload is used and not a link to a new address, because a link would leave the old page in the browser's history. Pressing Back could then wake it, and it would write its old legacy strings, which have no conflict check, over the loaded save.

The first awaited step of `start()` in `src/main.ts`, before `new Waterloo()`, is `applyLoad(catalogue())`. `main.ts` already imports `catalogue` and passes the list in:

1. If there is no marker, return at once without opening the database. If the marker says `applied`, follow "If the loaded save cannot start" below.
2. Wait up to 2 s for the Web Lock `waterloo-saves`, which the old page releases as it closes. If another tab keeps it, change nothing and report failure, and remove the marker if `attempts` is 0. No record is written before the lock is held.
3. Add 1 to `attempts` and write the marker back. If `attempts` is now over 2, put back `before` as described below, remove the marker and report failure. Then open the database and read the slot, waiting at most 5 s in all. This value is chosen so that a blocked database cannot hold the game closed.
4. Check that the checksum equals the marker's, then verify the save again.
5. Keep the old strings of every key about to change in memory.
6. Remove the live record of each world feature that is registered in this build. Then write the image rows under `waterloo.thing.1.ID` as `{version,data}` and the four legacy strings, removing a legacy key whose saved value is null.
7. Leave device records and unknown keys alone. Settings such as volume and language therefore never change with a load.
8. Change the marker to `applied` last and return the pose. The marker is removed when `body` gets its `ready` class.

If a write throws in step 6, put every old string back, remove the marker and report failure. If the page is closed during step 6, the marker is still there and the next start repeats the whole step from the same slot. Repeating it gives the same result. After two cut-short tries the third start puts back `before`, so that a mixture is never left.

**If the loaded save cannot start.** One feature that throws in `setup` stops every feature and `start()` shows the failure screen, so the menu that could undo the load is out of reach. If a start finds the marker `applied`, the last start never became ready. Give it a count of 1, take the pose from this item's live record and try once more. If a start finds that count, apply the `before` slot by the same steps, remove the marker and report failure. If `before` was not saved, remove the marker and leave the records alone.

`startTarget()` then takes the pose as an extra argument, so that the right area of the world is streamed first. Its order becomes custody, duty or `#platform5`, a carried household load, `?ion`, the restored pose, then the Arts Quad. The separate chain at the end of `start()` that places the player gets the same new branch, just before `travel(0)`. A save made while carrying household books therefore returns to the household record's own position, facing yaw 0, as any reload does today.

The new branch calls `go(x, z, yaw, pitch)`. That function returns false when the area cannot supply a floor height outside `?qa`, and it never tests whether the point is blocked, so the branch must check both. If `building` is set and the active room is not that building and level, find the layout whose `b.id` matches and whose `storeys()` includes the level, call `rooms.load(layout, level)` and `rooms.enter(room)`, then `p.teleport(x, y, z, yaw)` and `chase.place(yaw, pitch)`. These are the calls that the lift uses in `rooms.choose()`. Then run `update(0, true)`. The camera distance is not saved and returns to its usual value.

If the point is blocked, or the room no longer exists, use the point from `landing(phys, x, z)` if its `offset` is at most 25 m, then the Arts Quad. `landing()` finds outdoor points only and searches up to 110 m, so the limit must be tested here. The distance is chosen as about one building width. In that case say "Your exact spot isn't there any more, so you're nearby."

On success the game says nothing. On failure it starts with the unchanged live progress, says "That save could not be loaded. Nothing was changed.", and the Save page shows the reason.

### Verifying and plain sentences

Verification runs these tests in order and stops at the first failure. "Label" is the word in the list, and "Sentence" is the text on the page.

| Test | Label | Sentence |
|---|---|---|
| `data` is missing, its length or checksum is wrong, it does not parse, or `inspect()` reports `corrupt`, `format` or `duplicate` | Damaged | "This save is damaged and can't be loaded." |
| Format number above 1, a row reported `newer`, or an `unregistered` row that is not in this item's `retired` list | Newer version | "This save was made in a newer version of the game. Reload the page to update, then try again." |
| A row reported `unsupported` or `migration-failed` | Too old | "This save is from an older version that the game can no longer read." |
| A legacy string that the game's own readers would reject | Damaged | "This save is damaged and can't be loaded." |

When the format number is above 1, `meta` alone decides it, before the checksum, so a newer save is never called damaged. `retired` is a list of feature IDs that were removed from the game on purpose. It is empty today.

For the city record the legacy test is the one in `src/city-state.ts`: `cash` is finite, `people` is present, and `history`, `keys` and `taken` are arrays. The other three must be null or parse to an object.

A failing slot cannot be loaded in part. This is chosen because records refer to each other, and half a save could lose money or belongings without saying so. The slot stays in the list until the player deletes or replaces it, because a newer build may still read it.

Under each of these sentences is the last good autosave: its picture, place and in-game date, and the button "Load last good autosave". It is the autosave with the newest real save time that is complete and passes verification. If there is none, the text is "There is no good autosave yet." and there is no button.

The same offer appears when the live progress itself is damaged at startup, meaning that `capture()` reports `corrupt`, `newer`, `unsupported` or `migration-failed`, or `city.state.invalidWallet` is true. The game still starts, as it does today. It says "Some progress could not be loaded. Open Save in the menu." once, and the Save page puts the offer above the list.

### Layout

At 960 × 540 the panel is 880 × 461 px. With 20 px side padding and 16 px above and below, the content is 840 × 429 px. The list is 360 px wide, the gap is 20 px and the detail column is 460 px: 360 + 20 + 460 = 840.

- A row is 64 px high with a 96 × 54 px picture and 5 px above and below it. The text beside it is the name at 16 px, then place and in-game date at 14 px on one line, shortened with an ellipsis.
- The list holds at most 1 + 3 + 1 + 12 = 17 rows. That is 17 × 64 = 1,088 px, and 429 ÷ 64 = 6.7 rows show at once. The list scrolls on its own.
- The detail column holds the picture (180), a gap (12), the name (28), four lines of 22 (88), a gap (12), up to two lines of status (44) and buttons (44), which is 408 px and fits in 429.
- The four buttons, Load, Replace, Rename and Delete, are 106 × 44 px with 12 px gaps: 4 × 106 + 3 × 12 = 460. Load is left out until milestone 2.
- The replace comparison has two columns of 220 px with a 20 px gap. Each has a 220 × 124 px picture and four 22 px lines, so 212 px. With a 28 px heading, two 12 px gaps and 44 px buttons the total is 308 px.

In the compact layout of `pause-menu`, the list, the details and each confirmation are separate full-width views. Text at 200% may wrap the buttons to two rows and make the detail column scroll.

### Input

Up and Down move through rows, and moving selects. Right or Enter goes to the details, and Left returns. Delete opens the delete confirmation. In a name field all letters, including E, Q and M, type text. Today `keyboard()` in `src/things/ui-framework/map.ts` tests for M before it tests for a text field, so typing "m" would close the page. Move the text-field test above the M test and leave Escape where it is. The same function stops every key before a page can hear it and gives arrow keys only to `nav` and `#skies`, so the page needs its keys passed to it: by `keys` in `pause-menu`, or by an optional key handler added to `mapSubview` for the fallback. Enter accepts and Escape cancels. A click or tap selects a row, and nothing is triggered by a double click. The gamepad uses the menu's `accept`, `back` and direction commands. On a gamepad with no keyboard, accepting the name field as filled in is enough to save.

`back()` closes one layer at a time: a confirmation or name field returns to the details, and in compact layout the details return to the list. Otherwise it returns false and the walk resumes.

When all 12 manual slots are full, "New save" stays and reads "All 12 saves are used. Choose one to replace or delete." It then moves the focus to the oldest manual row.

Delete asks "Delete this save? This can't be undone." with "Keep" focused. Rename changes only `meta`.

## States and edge cases

| Situation | Result |
|---|---|
| The page is opened before the database answers | "Looking for your saves." appears after 0.3 s. The menu stays usable. After 5 s: "Your saves can't be opened in this browser." with "Try again" |
| The browser blocks IndexedDB | The same sentence. Live progress still saves by itself, and autosave stops trying |
| This item's own `setup` meets an error | A throw there would stop every feature and the game. Catch errors from the database, the lock, `tab()` and `mapSubview()`, log them, and leave only this page unavailable. The pose record still loads |
| The disk or quota is full | "There isn't enough space to save. Delete a save and try again." The old save is unchanged |
| The menu closes during a write | The write finishes. Nothing is drawn into the closed page |
| The page unloads during a write | The transaction commits whole or not at all |
| The feature host stops and restarts | Subscriptions, timers and the after-render callback are removed, and the connection closes. A late database result checks the abort signal and is dropped. The timer sum starts at 0 |
| Two game tabs | One tab holds the Web Lock `waterloo-saves`. The other shows its saves read-only: "The game is open in another tab. Close it to save or load here." It does not autosave. When the lock becomes free it takes over within 1 s |
| Reload after confirming a load | The new page waits up to 2 s for the old page's lock, before any write. If another tab holds it, the load is abandoned and nothing changes. The value is chosen |
| The loaded save stops the game from starting | The next start tries once more, and the one after puts back "Before loading" |
| Web Locks are missing | Treat this tab as the owner. `save-state` still reports `conflict` for competing records |
| Another tab deletes or upgrades the database | On `versionchange`, close the connection and show "Try again" |
| The real clock moves backwards | Order saves by a counter stored in `meta`, which rises by 1 per write. Real time is only displayed, except that "oldest" and "newest" also use the counter |
| A chosen save is replaced between choosing and applying | The marker's checksum no longer matches, so the load fails and nothing changes |
| Loading the "Before loading" save | The current state is written into `before` in the same transaction that copies the old contents to a temporary `loading` record. The marker names `loading`, and that record is deleted after the load succeeds |
| Season, weather and time of day | The clock and the sky choice return with the save. Live weather is fetched again as at any start |
| Saved in a parked car or on a stopped cycle | The player returns on foot at the nearest clear point. `player-vehicle-persistence` later owns the vehicle |
| Traffic, crowds and an unfinished animation | They are generated again, as after any reload |
| A building closed at the saved hour | The player still returns inside, and normal access rules then apply |

A save survives a reload, a browser restart and a game update. It does not move between browsers or devices.

## Interfaces

### Files

Code goes in `src/things/save-and-load-menu/`:

- `thing.ts`: the feature, the pose record, autosave requests and the tab.
- `slots.ts`: the database, checksum, verification and slot choice, with the backend passed in so tests can use memory.
- `capture.ts`: the capture task and the picture.
- `apply.ts`: `applyLoad(entries)`. It imports `createStore` from `save-state` and `slots.ts`, and nothing that builds the world. `main.ts` passes the feature list.
- `link.ts`: a `WeakMap` keyed by `city`, through which `main.ts` gives the feature its functions. `src/things/game-clock/live.ts` uses the same method for its `links`.
- `page.ts` and `style.css`: the screen.
- `qa.ts`: the test controls.

Tools go in `tools/things/save-and-load-menu/` and unit tests in `tests/save-and-load-menu.test.mjs`. There are no exported assets.

The feature requires `save-state`, `game-clock`, `player-activity-state`, `ui-framework`, `localized-text-system` and `pause-menu`. Naming a feature that is not in the catalogue stops the game at startup, so add `pause-menu` to the list only once `src/things/pause-menu/thing.ts` exists. The other five exist today. `ctx.get(id)` works only for IDs in this list.

### Provided

```ts
type Kind='manual'|'auto'|'before'
type Reason='sleep'|'travel'|'timer'
type SlotStatus='good'|'incomplete'|'damaged'|'newer'|'old'
type SlotInfo={id:string,kind:Kind,name:string,reason?:Reason,order:number,savedAt:number,
  date:{year:number,month:number,day:number,minute:number},place:string,cents:number,status:SlotStatus}
type Saves={
  list():Promise<readonly SlotInfo[]>
  picture(id:string):Promise<Blob|undefined>
  save(id:string|undefined,name:string):Promise<SlotInfo>   // undefined means the first empty manual slot
  rename(id:string,name:string):Promise<void>
  remove(id:string):Promise<void>
  load(id:string):Promise<never>                            // the caller has already confirmed
  latestGood():Promise<SlotInfo|undefined>
  newest():Promise<SlotInfo|undefined>                      // any good slot
  autosave(reason:'sleep'):void
  newLife():Promise<never>
  subscribe(fn:(e:{type:'saving'|'saved'|'failed'|'removed'|'renamed',id:string,reason?:Reason})=>void):()=>void
}
```

A rejected call carries a `code`: `refused`, `full`, `space`, `closed`, `other-tab`, `damaged`, `newer`, `old` or `missing`. No rejection changes a slot. `saved` is sent once, after the read-back succeeds. A subscriber that throws is caught, reported once and removed.

`newLife()` makes the safety save, then uses the marker with the slot `new`. `applyLoad()` then removes the registered world records and the four legacy keys and writes nothing. No button in this item calls it.

### Used

| Owner | What is used | Fallback |
|---|---|---|
| `pause-menu` | `tab('save', mount)`, `PageApi`, `back`, `keys`, `command`, panel, colours | If that item is not built when milestone 1 starts, mount the same page from a "Save" button on the map screen through the existing `ui-framework` `mapSubview(back)`, and move it to `tab()` when it exists |
| `save-state` | `capture()`, `inspect()`, its key prefix and statuses. In `applyLoad()`, `createStore(entries, backend).connect(signal).inspect()` with a memory backend runs before the host exists | None needed, since this is built |
| `feature-modules` | `catalogue()` through `main.ts`, `ctx.checkpoint`, `ctx.signal`. `flush()` is on the host, not in the feature's context, so `main.ts` passes it | None needed |
| `game-clock` | `now()`, `bridge(city).api.pending()`, `subscribe()` for finished skips | None needed |
| `player-activity-state` | `read()`, `subscribe()` | None needed |
| `localized-text-system` | English and French text for every sentence here | None needed |

### Changes to shared code

| File | Change |
|---|---|
| `src/main.ts` | Await `applyLoad(catalogue())` first in `start()`. Pass the pose to `startTarget`. Add the restored-pose branch before `travel(0)`. Add a one-shot after-render callback list, run at the end of `render()`. Split the location part out of `placeName()`. Before `host.start()`, link `host.flush`, `render`, that location function, `pets`, `homes.save`, `chase`, `drive` and `cycles` to the feature. Mark `ready` for the load marker. Add the `walk.saveQA` getter |
| `src/things/world-streaming/ground.ts` | `startTarget` takes an optional restored position, checked after `?ion` |
| `src/things/ui-framework/map.ts` | Test for a text field before the M key. If the fallback is used, let `mapSubview` take a key handler |
| `src/things/feature-modules/` catalogue | No edit. The build finds every `src/things/*/thing.ts` whose literal `id` matches its folder |
| `src/things/localized-text-system/messages.ts`, and `fr-CA-pending.json` and `writers.json` in `tools/things/localized-text-system/` | Add the text |
| `src/main.css` | Import `style.css` |

`src/terminal-plan.ts` reads `waterloo.city.1` when it is imported, before `start()`, but only when the address has `?shift`. Loading removes that parameter, so it never sees old data. No other module was found that reads saved data on import.

Code that writes the four legacy keys stays unchanged: `src/city-state.ts`, `src/pet-walk.ts`, `src/neighbours.ts` and `src/weather.ts`. The capture harness writes `waterloo.atmosphere.v1` before every page load, including the reload that applies a save. `applyLoad()` runs later and writes the saved string over it, so a load still works there. Tests and tools that seed those keys keep working for the same reason. Those most exposed to the changed start order are `tests/world-streaming.test.mjs`, `tests/conditions.mjs`, `tests/fleet-play.mjs`, `tests/learning-play.mjs`, `tests/route13-play.mjs` and, under `tools/things/`, the check scripts of `save-state`, `feature-modules`, `game-clock`, `economy` and `world-streaming`. Run all of them after milestone 2. The `pause-menu` checks of the interim Save sentences move to this item's checks 1 and 11.

### Hooks for later items

No wishlist item lists this one as a dependency, but these need it:

| Item | Hook |
|---|---|
| `title-screen` | Continue uses the live progress, or `newest()` and `load()` when that progress is damaged. New life uses its own confirmation and `newLife()` |
| `lie-down-and-sleep`, `wait-and-sleep-interface` | Call `autosave('sleep')` after the player wakes. Waiting on a bench is not sleep and makes no request |
| `player-home` | Its bed may open the Save tab. The save itself is the same |
| `fast-travel-sky-switch` | Keep the `travel` action committed until control returns, so that the autosave happens after landing |
| `player-vehicle-persistence` | Stores vehicles in its own world record, which is then included automatically |
| `photo-mode` | Hides the saving note. Its focus already prevents an autosave |

Every new world feature is included in saves through `capture()` with no change here. A feature that adds a new raw localStorage key outside `save-state` would not be, and must not do so.

### Test controls

On loopback with `?qa`, `walk.saveQA` provides:

- `read()`: slots, view, focus, timer sum, calm time, waiting reason, lock state and extra render count.
- `trace()`: ordered records of capture, picture, write, complete, verify, autosave, refusal, apply and error, each with a time. The `apply` records are kept in `sessionStorage`, so they can be read after the reload.
- `advance(seconds)`: adds to the timer sum only.
- `calm(value)`: forces calm true or false, or restores it with no argument.
- `sleep()`: calls `autosave('sleep')`.
- `seed(rows)`: fills slots with given `meta` values and the current data.
- `damage(id, how)`: `byte` flips one bit in the middle byte of `data`, `newer` sets format 2, `row-newer` raises one row's version to 999 with a correct checksum, and `missing` removes `data`.
- `fault(name)`: fails once at `open`, `write`, `space`, `readback`, `picture`, `safety`, `apply`, `apply-close` or `boot`. An unknown name throws. `apply-close` reloads the page half-way through writing records, and `boot` makes two starts throw after a load. The last three act after a reload, so they are kept in `sessionStorage`.
- `clear()`: deletes the database and the marker.

Milestone 1 delivers `read`, `trace`, `seed`, `clear` and the `open`, `write`, `space` and `picture` faults. Milestone 2 adds the `safety`, `apply`, `apply-close` and `boot` faults, milestone 3 adds `advance`, `calm` and `sleep`, and milestone 4 adds `damage` and the `readback` fault.

## Coverage

| Requested | Delivered |
|---|---|
| Autosave on sleep | Milestone 3, check 8. The sleep action itself belongs to `lie-down-and-sleep` |
| Autosave on travel | Milestone 3, check 7 |
| Autosave every few minutes of calm play | Milestone 3, check 6 |
| Manual saves in named slots | Milestone 1, checks 1 and 3 |
| Thumbnail, in-game date, place and money | Milestone 1, check 1 |
| Confirmation before overwriting | Milestone 1, check 2 |
| A damaged or newer save says so plainly | Milestone 4, checks 9 and 10 |
| Offers the last good autosave | Milestone 4, checks 9 to 11 |

There is one menu and at most 16 stored saves: 12 manual, 3 automatic and 1 safety save. Saving works everywhere on the map that the pause menu opens, indoors and outdoors. A restored pose works at all ten map destinations, on upper floors and on lower levels. The variants are the three kinds of slot, the five statuses, two languages and the four window sizes of `pause-menu`.

## Art direction

The page uses the look of the pause menu: ground `#1c2928` at 82%, panel `#172222f5`, text `#f6f4eb`, detail text `#d3dddc`, gold `#ffcf36` for the selected row, and the Inter face. The approved reference asset is the existing map overlay with its destination list and Resume button. Capture this page beside it.

- The pictures are the only images. They have square corners, no frame, no tint and no icon on top.
- The selected row has a 3 px gold bar on its left edge and a slightly lighter ground. Focus uses the existing outline as well, so selection and focus can be told apart.
- "Damaged", "Newer version" and "Too old" are words in `#f6f4eb` in the row's second line. Colour is never the only sign.
- Destructive buttons look like other buttons. Their words and the default focus protect the player.
- There are no progress bars, disc icons or spinners, and nothing is copied from another game's save screen.

| Budget | Limit | Working |
|---|---|---|
| Triangles, draw calls and GPU textures | 0 added | The page is HTML. One extra `render()` per manual save draws the same view |
| Decoded pictures | 3.7 MB | At most 16 × 320 × 180 × 4 bytes = 3,686,400 bytes. Object URLs are released when the page closes |
| Stored pictures | 640 KB target | 16 × 40 KB, JPEG |
| Stored data | 16 MB target, chosen | At most 16 slots of 1 MB. The present size of a capture was not measured |
| Database connections | 1 | Closed when the feature stops |

A picture is always shown at or below its own size at device ratio 1. No reduced version of the world is drawn, so there is no level-of-detail comparison to make.

## Milestones

```json
[
  {
    "title": "Named manual saves with pictures",
    "goal": "The Save tab lists 12 manual slots kept in IndexedDB. The player can save, name, rename, delete and replace them, each with a picture, in-game date, place and money, and replacing shows both moments and asks first."
  },
  {
    "title": "Loading back to the same moment",
    "goal": "Loading asks, keeps the present as Before loading, restarts the game and restores every world record, the four older records and the player's place, floor and direction. A failed or interrupted load changes nothing or finishes on the next start."
  },
  {
    "title": "Autosaves after sleep, travel and calm play",
    "goal": "Three rotating autosaves are made after sleep, after completed map travel and after 300 s of play, only when play is calm, with a short note on screen and no visible hitch."
  },
  {
    "title": "Damaged, newer and unavailable saves",
    "goal": "Every unreadable save gives its plain sentence and offers the last good autosave. Damaged live progress makes the same offer, and full disks, blocked storage and a second tab are explained without losing a save."
  },
  {
    "title": "Every place, size, language and input",
    "goal": "Saving and loading work at all ten map destinations and on upper floors, and the page works at four window sizes, in English and French, with keyboard, mouse, touch and gamepad, within the time budget."
  }
]
```

## Acceptance checks

These checks were worked out from the code and have not been run. Every check begins from the common start S of `pause-menu`: a new Chrome context with `?qa`, 960 × 540, device ratio 1, empty storage, `Math.random` seeded with 12345, `Date` starting at 19 December 2026 17:00 UTC, no weather report, the game frozen, sky Clear, minute 720, and `await walk.go(57.8, 58.1, 1.438, 0.084)`, then `walk.update(0, true)` and `walk.render()`. The following camera is then at (62.590, 6.994, 58.740). The wide view W uses a camera at (61.632, 7.267, 58.612), aimed 1.2 m above the player's feet, 76° vertical.

At S the local time is (17 − 5) × 60 = 720 minutes, which is 12:00, and the date is Saturday 19 December 2026. The game's own date and minute come from `walk.clockQA.live().now()`, because with `?qa` the screen clock is pinned; at S they are 19 December 2026 and 12:00, or a minute later if the start was slow. Starting cash is 45 dollars. "Spend 3" means `walk.city.state.record('Test', -3)`, which goes through the economy and leaves 45 − 3 = 42 dollars. "Play for n seconds" means n × 60 calls of `walk.step(1/60)`, which updates even while frozen. Scripts that run before each page load run again on the reload made by Load. Any that clear or seed storage must do so once, guarded by a `sessionStorage` flag. A load also ends `walk.freeze()`, so call it again after `ready`. `walk.saveQA` does not exist today; each milestone adds the parts listed above. Inputs fall on a 40 ms grid. Wait for the named `walk.saveQA.trace()` record, never for a number of frames. Run a case with `node tools/things/save-and-load-menu/check.mjs --case N --out DIR`, which starts and stops only its own server.

1. **Milestone 1, first save, normal and wide view.** At S, record `render()`'s pixels and the text of `#place`, which changes to the map title once the menu is open. Open the menu, choose Save, choose New save and press Enter. Await `complete`. There is one manual row. Its name and place equal the recorded text, the date reads "December 19, 2026" with the game's minute, and the money reads "$45.00". `read()` shows exactly 1 extra render. The decoded picture is 320 × 180, and compared with the recorded frame scaled to the same size its mean absolute difference is at most 6 of 255 per channel, which allows for JPEG loss. Repeat at W by setting the camera before the save render. The picture matches W, and no interface element is in either picture.
2. **Milestone 1, replacing.** After check 1, close the menu, spend 3, reopen Save, select the row and press Replace. The comparison shows "$45.00" for the old save and "$42.00" for now, and "Keep old save" has the focus. Press Enter: the stored checksum is unchanged. Press Replace again, move to the Replace button and press Enter. The row shows "$42.00", and there is still one manual save.
3. **Milestone 1, names, limits and failed writes.** Save with a name of 40 letters: 32 are kept. Save with only spaces: the place name is used. Save as `<b>x</b>`: those characters appear as text. Type "eqm" in the field: the tab does not change and the menu stays open. Then `seed` 12 manual rows. New save shows the full message and focuses the oldest row. Set `fault('write')` and confirm a replacement: the failure sentence appears and the old checksum is unchanged. Repeat with `fault('space')`. With `fault('picture')`, the save succeeds with the flat rectangle. Delete one row: "Keep" is focused first, and confirming leaves 11.
4. **Milestone 2, going back, normal and wide view.** At S, save as A. Spend 3, call `walk.clockQA.live()` and `walk.city.elapse(60, 'repair')`, and await `walk.go(268.4, -239.2, 0.534, 0.069)`. Choose A and confirm Load. Await body `ready` and `walk.things.ready`. Money is 45 dollars. The game's minute is the one saved in A, and not that plus 60, with 1 minute allowed for running time. The player is within 0.05 m of (57.8, 58.1) and within 0.01 rad of yaw 1.438. The marker is gone, and "Before loading" shows "$42.00". Every device record is byte-identical to its value before the load. Capture the normal view and W: the player stands on the ground, and the scene is complete.
5. **Milestone 2, upper floor, interruption and failure.** Call `walk.go(-25.07038, 34.02171, 2.034216, 0)`, which stands at the Dana Porter lift on level 2, y 6.788. Use `walk.rooms.choose(10, walk.p, walk.chase)`; its stops are 1, 2, 3 and 6 to 10. Save, return to S and load. The building and level match, and the position is within 0.05 m on each axis. Repeat with `fault('apply-close')`: the next start finishes the load, and the result is the same. Repeat with `fault('apply')`: the `apply` trace record holds a checksum of every localStorage string except the marker, taken when `applyLoad()` begins and ends, and the two are equal. Do not compare after `ready`, because features write again by then. The failure sentence appears and the marker is gone. Repeat with `fault('boot')`, reloading after each failure screen: the third start plays on from "Before loading". With `fault('safety')`, the second question appears with Cancel focused. Loading "Before loading" twice in a row swaps between the two states.
6. **Milestone 3, timer and calm, normal and wide view.** At S call `advance(297)` and play for 3 s. 297 + 3 = 300 and calm time is 3 s, so exactly one autosave with reason `timer` starts after 180 steps, with 1 step allowed for rounding. The note is visible, inside the window and not over a subtitle at the normal camera and at W. Then `advance(300)` with `calm(false)` and play for 5 s: no save. Call `calm(true)` and play for 3 s: one save. Pause the menu for 10 s of real time: the timer sum does not change. Make two more with `advance(300)` and 3 s of play each. That is 1 + 1 + 2 = 4 autosaves made, and only three exist, with the three highest order numbers.
7. **Milestone 3, travel.** At S choose the second map destination with the real map control and await arrival. Play for 3 s after the travel action ends. One autosave with reason `travel` exists, and its pose is within 0.05 m of (268.4, −239.2) before any input. Travel again at once and play for 3 s: there is still one travel autosave, with a higher order number. Start another journey and end it with `walk.city.activity.cancel(token, 'test')`, once while its phase is `preparing` and once when it is `committed`: neither records a request. `walk.go()` makes no travel action and records none. A fresh start by itself records none.
8. **Milestone 3, sleep, merging and cost.** Call `sleep()` and `advance(300)` together and play for 3 s: one save, with reason `sleep`. Call `walk.city.elapse(20, 'repair')`: no sleep request. On Ralph at S and at W, alternate 100 autosaves with 100 equal periods without one. The capture task and the picture task each add at most 8 ms on the main thread at the 95th percentile, no two fall on one frame, and the 95th percentile frame time with autosaves is at most 8 ms above that without. The 8 ms limit is chosen as half of a 60 Hz frame. The cost of a capture today was not measured, so measure it before building the milestone.
9. **Milestone 4, damaged save, normal and wide view.** At S make one autosave, spend 3 and make a manual save. Call `damage(manual, 'byte')` and open Save. The row says "Damaged", the page shows the damaged sentence, Load is absent, and the offer shows the autosave's place and in-game date. Choose the offer and confirm: after the restart the money is 45 dollars. Repeat with `missing`, with the menu opened at W. The page is the same, and the list stays readable over the blurred background.
10. **Milestone 4, newer save and choice of autosave.** With three autosaves, use `damage` with `newer` and then `row-newer` on a manual save. Both show the newer-version sentence and never the damaged one, and their stored bytes are unchanged after closing the page. Damage the newest autosave: the offer moves to the second newest. The next autosave replaces the damaged slot, and the other two are unchanged. Damage all three: "There is no good autosave yet." appears with no button.
11. **Milestone 4, damaged progress, storage and two tabs.** Make one good autosave, then reload with a browser init script that sets `waterloo.thing.1.inventory-and-ownership` to `{` once, guarded by a `sessionStorage` flag, before any game code runs. The city record is not used here, because the economy may repair it. The game starts, gives the notice once, and the offer is above the list. Accepting it restores 45 dollars. With `fault('open')`, the "can't be opened" sentence appears, Try again works and walking continues throughout. With `fault('readback')`, the slot is never called saved. Open a second tab in the same context: its buttons are disabled with the other-tab sentence, and it makes no autosave after `advance(300)` and 3 s of play. Close the first tab: within 1 s the second can save.
12. **Milestone 5, every place, normal and wide view.** For each of the ten entries of `places` in `src/hud.ts`, travel, save, return to S and load. The restored x and z are within 0.05 m of the saved ones, the place text matches, and the normal and wide captures show the player on the ground. Repeat on level 0 of `QNC`, whose levels are 0 to 5, entered with `walk.rooms.load` and `enter` and a point from one of that room's `elevators`, and in a parked car entered with `walk.city.drive.enter(car, walk.p, walk.chase)`. The car case returns the player on foot, unblocked and within 25 m.
13. **Milestone 5, sizes, languages and inputs.** With 16 saves, run every view at 960 × 540, 1280 × 800, 480 × 320 and 320 × 480, in English and French, with text at 100% and 200%. No text is cut except the list line with its ellipsis, every target is at least 44 px high, and there is no sideways scrolling. Complete save, replace, rename, delete and load with the keyboard only, by touch, and with the menu's gamepad commands only. A name is accepted as filled in with the gamepad. Escape from a confirmation returns to the details, and a second Escape resumes play.
14. **Milestone 5, page cost, normal and wide view.** On Ralph at S and at W with 16 full saves, open and close the Save page 50 times. The list is readable within 100 ms of input at the 95th percentile, which is chosen as the limit for feeling immediate. No world render happens while the page is idle. After the last close there are 0 live object URLs, and the listener count equals its first value. Draw calls at both views after resuming match those before opening.

## Out of scope

- The pause menu, its tabs, blur and gamepad routing belong to `pause-menu`.
- Record format, migrations and protection of damaged live records belong to `save-state`.
- Lying down, sleeping and waiting belong to `lie-down-and-sleep` and `wait-and-sleep-interface`.
- The bed and storage at home belong to `player-home`.
- Continue and New life buttons belong to `title-screen`.
- The travel flight and choice of landing point belong to `fast-travel-sky-switch` and `fast-travel-landing-rules`.
- Keeping vehicles where they were parked belongs to `player-vehicle-persistence`.
- Cloud saves, export to a file and moving saves between devices are not included, and no wishlist item was found that owns them.
- A quick-save key and a phone save app are not included. The want line asks for autosaves and named manual saves, and the menu is one key away.
