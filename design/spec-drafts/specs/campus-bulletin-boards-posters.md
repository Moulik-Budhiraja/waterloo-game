# Indoor campus bulletin boards and posters

## Summary

Every bulletin board inside a University of Waterloo building or residence carries real printed sheets: club events, roommate ads, tutoring offers, research study calls, residence floor notices and service notices. There are 167 boards on 61 floors of 35 buildings. The game already draws 136 boards and 10 loose or one-off panels with blank or static paper, and this item replaces their paper and adds 21 boards, 20 of them at places on the student union's own poster run sheet. Each board changes once a week, at a fixed minute, and the density follows the term: crowded in the first two weeks, normal through classes, thin in reading week and exams, nearly empty in the break. Sheets overlap, curl, tear, lose their tabs and leave staples and corners behind. The same date always shows the same boards, whether the player walked there, slept or reloaded.

## References

No dated photograph of an indoor Waterloo board was found. The locations and rules below are sourced. The look of the paper, its density and its tearing are chosen and marked so.

- [WUSA poster run locations](https://wusa.ca/wp-content/uploads/2026/06/Poster-Run-Winter-2025-Locations-Copy-for-External.pdf), headed Fall 2025, uploaded June 2026. It lists indoor boards by building, floor and nearest room, three outdoor kiosks and the copies sent to residence dons. Take the indoor board places. The DWE rows add up to 6 boards although the sheet says 5. The rows total 33, which matches WUSA's own count for fall, so this spec uses the rows.
- [WUSA Poster Run](https://wusa.ca/services/student-supports/poster-run/), read December 2026, with dates for spring 2026 to winter 2027. Runs go up from Thursday 13:00 to Friday 20:00 and stay two weeks. They are weekly in fall and winter and every second week in spring. Letter (8.5 by 11 inches) and tabloid (11 by 17 inches) are accepted. Take the weekly visit, the two-week life and the sizes.
- [Student Life Centre poster boards](https://uwaterloo.ca/student-life-centre/poster-boards), undated, read December 2026. Posters are stamped at the Turnkey Desk, stay up to two weeks and are limited to four letter or two tabloid copies. Unstamped sheets are removed and housing posters are refused. Take the stamp and the ban on roommate ads in the SLC.
- [Science Society stamping policy](https://uwaterloo.ca/science-society/services-resources/poster-stamping-policy), undated. A stamped "remove on" date applies. [Arts Student Union poster information](https://uwaterloo.ca/arts-student-union/tuck-shop/poster-information), undated, gives signed posters on designated boards in AL, ML, HH and PAS. Take the visible removal date.
- [Research ethics recruitment materials](https://uwaterloo.ca/research/office-research-ethics/research-human-participants/application-process/samples-and-other-supporting-materials/recruitment-materials), undated. Permission is needed for boards. [A lab's published call](https://uwaterloo.ca/digital-industrial-ergonomics-shoulder-evaluation-laboratory/news/participants-needed-research-study), undated and known only from a search extract, shows the usual contents: who can take part, the task, the payment and an ethics clearance sentence. Take the kinds of content and write original wording.
- [2026–2027 residence contract](https://uwaterloo.ca/campus-housing/sites/default/files/uploads/documents/2026-2027-grad-single-term-tc-remediated.pdf), known only from a search extract. Residence posters need written Campus Housing approval, and mounts come from the front desk. Take the housing approval stamp.
- [Interior signage guideline](https://uwaterloo.ca/plant-operations/policies-guidelines/interior-signage), endorsed 9 January 2008. Material on bulletin boards is not building signage, so the sign face generator does not own it.
- [Direction](../direction.md), [corridor kit](academic-corridor-kit.md), [asset pipeline](asset-pipeline.md) and [game clock](game-clock.md) in the shared source, read December 2026.
- Current code: `src/academic-space.ts` (`notices`), `src/great-hall.ts` (`bulletin`), `src/west-furnish.ts` (`notice`), `src/eng-three-halls.ts` (`cork`, private), `src/eng-two-foyer.ts` (its own private `notice`), `src/eng-earth-gallery.ts`, `src/health-commons.ts`, `src/psychology-teaching.ts`, `src/interiors.ts`, `src/things/feature-modules/notices/index.ts` and `tools/campus-notices.py`.

## Player experience

The player comes through the SLC doors on the first Thursday evening of October. The board beside the door is a wall of paper. From three metres four or five big titles can be read. From one and a half metres the date, room and price on each sheet are clear, and small things show: a tutoring sheet with three of its eight tabs gone, a chess poster stapled across last week's film night, a corner still under its staple. A blue stamp on each approved sheet says when it comes down.

The next week the board is recognisable but different. Some sheets have softer corners. Others are buried or gone. In reading week fewer new sheets arrive. In late December there is mostly bare cork, staples and a few forgotten posters. On the first posting day in September the board has been stripped and only a handful of sheets hang on it.

A residence board has a different voice. Quiet hours, a kitchen that needs cleaning, a floor dinner and a lost key share the space with fewer club posters, held by coloured pins more often than staples.

Walking past is enough to see this. E on a board belongs to `inspect-and-read`, which moves the camera in, and this item supplies the sharp sheet. Later fight and tool items can mark the paper by calling `strike`. Nothing in the game calls it today. This item adds no prompt, sound, press or wait.

**Good.** Every sheet is separate paper with its own small shadow and a design made for its subject. Dates agree with the calendar. Old and new layers can be told apart. Every sheet is still attached to something.

**Bad.** One flat picture of posters is pasted on the cork. Body text is grey bars. Every sheet is straight and evenly spaced. The same poster repeats side by side. A fresh board advertises an event from two months ago. Paper floats off the cork, flickers or hangs over the frame. The board changes while the player watches.

## Behaviour and numbers

Units are millimetres (mm) for paper, metres (m) for places, minutes of the Toronto day and dates from the game clock.

### Boards

Each board is one **host** record with these fields: `id`, building reference, level, group, position and facing in room coordinates, face width and height, height of the face centre, face depth, columns, rows and evidence. IDs are `uw/BUILDING/LEVEL/N`. N is the build order for the 136 existing boards, `p1` onward for loose and one-off panels and `n1` onward for new boards. Freeze the list in `src/things/campus-bulletin-boards-posters/hosts.json`. When a floor is built, match each board to the list by position within 50 mm and never by its order, so a later change in build order cannot rename a board. The height must include raised floors: the four boards on SLC level 2 are built inside `onLanding(r, officeFall, …)`, and the Health and Psychology panels stand on a landing and a sill.

| Family now in the game | Count | Printed face (width by height, m) | Centre height above its floor, m |
|---|---|---|---|
| `notice` in `west-furnish.ts` | 82 | (w − 0.062) by 1.193, clear part 1.075 high | 1.516, clear part 1.457 |
| `notice` in `eng-two-foyer.ts` (E2) | 20 | (w − 0.052) by 0.950 | 1.487 |
| `notices` | 18 | (w − 0.100) by 1.239 | 1.560 |
| `cork` | 9 | (w − 0.046) by 1.065 | 1.573 |
| `bulletin` | 7 | (w − 0.081) by 1.283 | 1.613 |
| Loose "Campus posters" panels | 5 | label size | label height |
| "CEIT Bulletin" plaques | 3 | (w − 0.074) by (h − 0.074) | 1.479, 1.479, 1.765 |
| One-off panel, Health foyer (HLTH level 1) | 1 | 2.370 by 1.310 | 1.441 above the raised foyer |
| One-off panel, Psychology hall (PAS level 2) | 1 | 2.128 by 0.786 | 1.442 above the sill |
| New boards, corridor kit cork | 21 | 1.720 by 1.120 | 1.560 |

The outer width w runs from 0.939 to 5.217 m. The outer height h is 1.277 for the west `notice`, 1.011 for the E2 `notice`, 1.339 for `notices`, 1.117 for `cork` and 1.370 for `bulletin`. The heading strip of the west `notice` hangs in front of the cork from 1.995 m upward, so its paper must stay in the 1.075 m below.

### Slots

A letter sheet is 216 by 279 mm. For existing boards use a pitch of 236 mm across and 299 mm down, which is the sheet plus the corridor kit's 20 mm gap. Columns = floor((w − 0.060) / 0.236) and rows = floor((h − 0.060) / 0.299), with w and h in metres. The smallest board gives floor(0.879 / 0.236) = 3 columns and the largest gives floor(5.157 / 0.236) = 21. Heights 1.339 and 1.370 give 4 rows, because 1.279 / 0.299 = 4.28. Heights 1.117 and 1.011 give 3. The west `notice` also has 3, because its clear 1.075 m holds 3 × 0.299 = 0.897. New kit boards use the kit's 18 slots in 6 columns and 3 rows. For the loose panels use the label size as w and h, and for the two one-off panels the face size, which gives 9 by 4 and 8 by 2. Centre the grid on the face, or on the clear part of a west `notice`. Number slots row major from the upper left, starting at 0. The 167 boards have 5,518 slots.

### Weekly visits

A **board week** is w = floor(dayKey / 7). The day key counts days from 1 January 1970, a Thursday, so every board week starts on a Thursday. Day key 20,727 is Thursday 1 October 2026 and gives w = 2,961.

Each board changes once in each board week, at its **visit**:

- On student, faculty and college boards, u = floor(1,140 × draw(visit)). If u is below 420 the visit is on Thursday at minute 780 + u. Otherwise it is on Friday at minute 480 + (u − 420). The earliest is Thursday 13:00 and the latest is Friday at minute 480 + 719 = 1,199, which is 19:59. This follows the WUSA run hours, with 08:00 chosen as the earliest Friday start so nobody posts at night.
- On residence boards the visit is on Sunday at 20:00, minute 1,200. This is chosen as the evening a don prepares the week.

A board shows week w from its visit onward and week w − 1 before it. Nothing is posted or removed between visits.

### Draws

Every random choice is a pure function, so skipping time gives the same boards as waiting. Build the text `seed|hostId|week|slot|name` in ASCII. The visit draw omits the slot: `seed|hostId|week|visit`. Hash it with 32-bit FNV-1a (offset 2166136261, prime 16777619), then apply the finalizer h ^= h >>> 16, h ×= 0x85ebca6b, h ^= h >>> 13, h ×= 0xc2b2ae35, h ^= h >>> 16 in unsigned 32-bit arithmetic, and divide by 4,294,967,296. The result is at least 0 and below 1. The world seed is 37, chosen to match the corridor kit's fixtures. Two test values are `37|uw/SLC/1/2|2961|visit` = 0.688334604 and `37|uw/SLC/1/2|2961|0|post` = 0.953281488.

### How many sheets go up

At a visit, each slot gets a new sheet when draw(post) is below p. Take the phase from the clock service, by calling `at` for noon on the Thursday that starts the board week. Its phases are `between`, `classes`, `reading`, `preparation` and `exams`. It does not give the first day of term, so a Thursday is in the first 14 days when its phase is `classes` and the phase 14 days earlier is `between`.

| Phase on that Thursday | p |
|---|---|
| First 14 days of classes | 0.70 |
| Rest of classes | 0.55 |
| Reading week | 0.15 |
| Exams | 0.20 |
| Any other day, including `preparation` | 0.05 |

In spring multiply p by 0.5, because WUSA posts every second week then. These rates are chosen. With two-week sheets they cover about three quarters of the slots in normal weeks. The largest value is 0.70 and the smallest is 0.05 × 0.5 = 0.025, so no board is ever guaranteed full or empty.

### What each sheet is

Choose the category by walking the row below with 100 × draw(category). The weights are chosen from the sourced rules: no roommate ads in the SLC, and floor notices only where people live.

| Group | Club event | Roommate ad | Tutoring | Research call | Floor notice | Service, sale, lost and found |
|---|---|---|---|---|---|---|
| Student (SLC), 12 boards | 62 | 0 | 10 | 12 | 0 | 16 |
| Faculty buildings, 75 boards | 40 | 14 | 18 | 18 | 0 | 10 |
| Residence, 22 boards | 28 | 6 | 8 | 6 | 42 | 10 |
| College, 58 boards | 34 | 10 | 12 | 10 | 20 | 14 |

Residence covers REV, V1, MKV, UWP, DLR, JRF, LOU and RSH. College covers UTD, CGR, SWH, SJ1, SJ2, REN, WPAV and WMRC. All other buildings except SLC are faculty.

An **issue** is one printed design. An **issue run** is that design posted in one board week, with its own dates. Each floor has a pool of 18 issues per board week, shared out over the group's categories by largest remainder, so the same poster turns up on several boards as it does in life. Order the eligible issues by draw with the floor as the host ID and the issue ID as the slot. A slot takes the issue in its category that is used least on that board, breaking ties by the lower draw(issue). An issue is eligible when the board week falls inside its first and last teaching week and the group is on its list. If a category has too few eligible issues, repeat the issues it has. If it has none, use a service issue. Every term catalogue must hold at least three year-round issues in each category, so a category is never empty.

### How long it stays

- Research, roommate, tutoring and service sheets have two weeks. Their removal date is the Thursday plus 13 days, inside the two-week limit.
- A club or floor sheet has two weeks when draw(life) is below 0.6 and one week otherwise. The shares are chosen, because some events are only days away.
- A visit removes every sheet that has served its weeks. With chance 0.2, from draw(linger), an expired sheet is missed once and removed at the following visit. The chance is chosen to leave a few stale posters.
- A sheet posted at visit w is therefore on the board at w, possibly at w + 1 and w + 2, and never at w + 3.
- For three visits after a sheet leaves, its staples or pin holes remain. This is chosen so old boards look used. With chance 0.25 from draw(scrap), one torn corner of 30 to 55 mm stays under a staple.
- The first visit on or after 1 January, 1 May and 1 September strips the board completely, staples included. Only sheets posted since then can be shown. This is chosen as the start-of-term clean-up.

A new sheet goes on top of whatever is in its slot. At most three sheets can share a slot: one each from w, w − 1 and w − 2.

### Dates on the sheet

- An event has a weekday, a start minute and a venue. Its earliest date is the first such weekday at least 3 days after the Thursday. Relative to the Thursday that is Sunday 3, Monday 4, Tuesday 5, Wednesday 6, Thursday 7, Friday 8 and Saturday 9 days.
- For a two-week event whose earliest date is Sunday to Wednesday, add 7 days. The result is 10 to 13 days. Two-week events on Thursday, Friday or Saturday keep 7, 8 or 9 days.
- For a one-week event only Sunday to Wednesday issues are eligible, giving 3 to 6 days. Every event therefore falls between 3 and 13 days after its Thursday.
- If the date falls outside classes, in reading week or on a university holiday, leave the date line blank and print "Dates at our next meeting". The sheet still hangs, so the counts do not change.
- The stamp date is the event date for events and Thursday plus 13 days for everything else. A lingering sheet keeps its old date.
- Print dates as "Wed 14 Oct · 7:00 pm". Use the building code and room from the venue record.

Venues come from a list of 40 public rooms, written by the builder from room plates that already exist in the game's floors. Never print a room the player cannot find. Once the campus room registry publishes a release, check the list against it.

### Placing the paper

- Shift each sheet by up to ±18 mm across and ±22 mm down, uniform. Rotate it by up to ±2.5 degrees, or up to ±7 degrees with chance 0.08. With a 20 mm gap, two neighbours can overlap by up to 2 × 18 − 20 = 16 mm before rotation. Then move the sheet inward until its rotated outline is inside the face.
- A club or service sheet at an even column and an even row, with a full slot to its right and below, becomes a tabloid of 279 by 432 mm with chance 0.12. Centre it on the block of four slots. It suppresses the new sheets of its other three slots in that week, and sheets already there show around its edges. Decide tabloids after the counts, and keep the suppressed sheets in the state with `hidden: true`.
- Half of all roommate ads are handbills of 108 by 140 mm with eight tear-off tabs, each 13.5 by 32 mm. Two thirds of service sheets that are not tabloids are handbills of the same size without tabs, matching the 8 handbill and 4 letter designs in the catalogue. Tutoring letters have eight tabs of 27 by 45 mm.
- Fasteners for student, faculty and college boards are four staples 55 percent, two top staples 25 percent, four pins 12 percent and tape corners 8 percent. Residence boards use four pins 60 percent, four staples 30 percent and tape 10 percent. A staple is 12.7 mm wide and stands 0.6 mm proud. A pin head is 9.5 mm across. The shares are chosen.
- Older sheets are drawn deeper. The bottom layer starts 0.8 mm in front of the cork and each layer adds 0.6 mm, which prevents flicker. Curled edges lift up to 9 mm. Three layers reach 0.8 + 2 × 0.6 + 9 = 11.0 mm, inside the kit's 12 mm recess. Existing boards do not all have a recess. On the E2 boards the cork lies 2 mm in front of the frame, so paper stands proud there. Measure from the cork face, not the frame.

### Wear

Age a is 1 at the first visit, 2 at the second and 3 at the third. Use one draw(wear) per sheet, compared in order: half torn away below 0.03a, a ripped edge below 0.08a, a torn corner below 0.18a, hanging from its upper fasteners below 0.22a, otherwise intact. At age 3 the last limit is 0.66, so a third of old sheets are still whole. A half-torn sheet keeps its fastened top 35 to 60 percent. The torn edge shows a 2 to 4 mm fringe of white paper core.

Tabs taken = floor(9 × draw(tabs) × a / 3), so at age 1 it is 0 to 2 and at age 3 it is 0 to 8. The count can only grow. Colour fades by 4 percent toward the paper colour per week of age.

### Change while someone is looking

At a visit minute, replace the board at once if no part of it is on screen. The player being on another floor is not enough, because open galleries show boards on other floors. If it is on screen, hold the old state until the board has been outside the view, or hidden behind a wall or closed door, for 1 second. The 1 second is chosen so that a quick camera turn does not reveal the change. While the player stays and looks, the hold has no time limit.

## States and edge cases

**States.** A board is empty, loading, shown, holding a newer week or failed. Loading shows the bare cork and its staples.

**Rooms.** The game keeps more than one floor alive. For every building where `fullStack` in `src/interiors.ts` is true, including SLC, REN, V1, MC, RCH, LIB, AL, ML and PAS, all floors are built together and mostly stay visible, and nearby buildings are built before the player enters. So follow rooms, not the player. Add a callback to `rooms.rendered`, which runs after each floor is built, and run it once for floors already in `rooms.live` and their `layers`. Remove the paper through the room's `cleanup` list, which runs when it unloads. The callback must catch its own errors, because a throw there stops the room from loading. The first live floor starts one load of the current term's print page.

A live floor is **full** or **flat**. The player's floor is full. One other floor may also be full: the one whose nearest board is within 8 m of the camera. All other live floors are flat, with one two-triangle sheet per paper, no fasteners and no date text. At 8 m a 9 mm curl covers under one pixel (0.846 / 8 × 9 = 0.95), so the change is hard to see. Return a full floor to flat at 9 m, chosen to stop flicker.

**Time.** Boards depend only on the shown date and minute, so a skip, sleep, wait or backward QA date gives the same result as normal passage. In `update`, read `ctx.clock.current()`, which follows a pinned QA time. The service's own `now()` ignores pins. Keep the earliest next visit of all hosts and compare one number per frame. Recompute it after a visit or when the time goes backward. A skip over several weeks draws only the final week. Do not replay the weeks between. Never read the device date.

**Reload.** Generated sheets are not saved. Save only changes made by the player or another item, as version 1 with two lists. Tears and tabs are `{host, week, slot, kind, amount}`, at most 512, dropping the oldest first. At 60 bytes each that is about 31 KB. Outside sheets are `{id, owner, host, slot, issue, from, until, stamp}`, also at most 512. At about 120 bytes each that is about 61 KB. Never drop an outside sheet to make room: return `full`. Both limits are chosen, and both sizes are estimates to measure. Delete a change when its sheet leaves. Pictures and words are not saved. The owner registers its issue again at startup, and until then its sheet stays in the state with `waiting: true` and is not drawn. `accepts` checks every field, and the store rejects a record that fails it.

**Failure.** Setup must never wait for the print page or let its load reject. A setup error in one feature stops every feature and the game does not start, and the old SLC atlas has this fault today. Start the load after setup and catch its error. An error thrown from `update` removes this feature and those that require it until the features are restarted. If the print page fails to load, keep the cork, frame and staples, report one failure and retry when the next floor with boards becomes live, or after 30 seconds, chosen to avoid repeated requests. Never show untextured white sheets. If one reading image fails, the reading camera keeps the ordinary sheet. The rest of the game continues in both cases.

**Late results.** Each live floor has a generation number and an abort signal. A page or image arriving for an older generation is discarded and disposed. The game can only stop and restart all features together, not this one alone. A stop cancels loads and removes this item's groups, materials, room callbacks and listeners. A start rebuilds from the clock, the saved changes and the live rooms. Starting twice produces one set.

**Glass covers.** Existing boards are open. If a host has the kit's glass cover, sheets sit behind it and `post` and `tear` return `covered` until the cover state is open or broken. A broken cover leaves the paper in place.

**Contact.** Paper never blocks movement, sight or the camera, and it does not move the player's body. The existing board collision stays as it is. No hit reaches paper today: the damage model registers glass, furniture, shells and vehicles but no board, and it ignores contact between a body and a fixed thing. So this item provides `strike`, and the item that owns a punch or tool calls it with a contact it has confirmed. The topmost sheet under that point tears: 5 damage points or more rips an edge, 20 or more takes half and less does nothing. Both numbers are chosen. A caller must not report a hit that a wall, closed door or cover stopped. Damage to the cork itself waits until the board's owner registers it with the damage model as wood.

**Fire and water.** Indoor boards ignore rain, wind, season light and temperature. When a fire or spray owner marks a host as burned or soaked, hide all its sheets until the next visit after the owner repairs the board.

**Residents.** Nobody has to be seen posting. A resident system may take the `visit` event and send a person, but the board changes at its minute even if that person is late.

**Renovation.** If a building owner removes a host, dispose its sheets and keep its ID reserved.

## Interfaces

### Provides

The service is `ctx.get<CampusBoards>('campus-bulletin-boards-posters')`.

- `hosts(filter)` lists boards by building, level or group, with evidence labels.
- `at(hostId, {dayKey, minute})` takes a Toronto date and minute and returns the state of the weekly rules plus saved changes: week, revision, and for each sheet its ID, slot, layer, age, category, issue, wear, tabs left, event date, stamp date, `hidden` and outline in room coordinates. It works for boards that are not loaded.
- `read(sheetId)` returns the printed text as plain lines in reading order, its language and its sheet size. `inspect-and-read` uses it for the accessible text.
- `acquireReadable(sheetId, signal)` returns the sharp image and a release function.
- `registerIssue({owner, key, language, size, text, image})` gives this item an outside design and returns a function that removes it. The owner calls it in its own setup on every start. A duplicate key throws in the owner's setup.
- `post(request)` adds an outside sheet with host, preferred slot, owner, issue key, first and last date and minute, and stamp. It returns `posted` with an ID, `covered`, `full`, or `refused` with a reason: `host`, `slot`, `issue` or `dates`. An unknown host or issue is refused, never ignored. The sheet goes on top of the slot as an extra layer, at most two per slot and 12 per host. A floor takes at most 6 different pairs of issue and stamp date, so two full floors fit the 12 image tiles and 12 date cells. Owners remove a sheet with `withdraw(id, owner)`, which refuses another owner's sheet.
- `tear(sheetId, kind, amount, actor)` handles `tab`, `corner`, `half` and `remove`. It returns the new state, `covered`, `stale` when the sheet has already gone, or `refused` for an unknown kind or a tab on a sheet without tabs.
- `strike(hostId, point, damagePoints, actor)` applies the hit rule under States and returns what `tear` returns, or `none` when no sheet is there or the hit is too weak.
- Events are `visit`, `posted`, `torn`, `withdrawn`, `ready` and `failed`. Each carries host, revision and actor when there is one. A skip sends one `visit` per host for the final week, never one per week. Send them from `update`, one listener at a time, and catch and report a listener's error so it cannot stop the rest.

When an owner's sheet and the weekly rule want the same slot, the owner's sheet stays on top until its last instant. The weekly rule never removes it. When a tear and a visit fall on the same minute, the visit is applied first and the tear then returns `stale` if its sheet is gone.

### What later items need

None of these items is built yet. They cannot use this service before milestone 3.

- `quest-lost-pet` calls `post` with its own pet picture and text, and `withdraw` when the pet is home.
- `comp-student-elections` calls `post` when the player puts a poster up. It gets the free places from `at` and learns from `torn` when a rival's poster comes down. It owns the hand motion, the stapler and the vote.
- `event-student-elections` asks `hosts` for all 167 boards and posts up to two sheets on each, with the close of voting as their last date and minute. That is 334 sheets, which leaves 178 of the 512 for others.
- `job-canvasser` uses `hosts` and `post` for boards on its route. It owns the work goal and the pay.
- `inspect-and-read` owns E, the camera and picking a sheet. Until it exists, nothing happens on E.
- `crime-vandalism` and `everyday-pranks` may call `tear`. They own the action, witnesses and blame.

### Uses

- **Feature host.** Require only `game-clock` and `save-state` at first. `ctx.get` works only for features named in `requires`, and naming one that does not exist stops the game from starting. Add the corridor kit in the change that adopts it.
- **Room lights.** Paper needs the room's baked light, or it will look wrongly lit beside its frame. Take it with `gfx.lights.acquire(room)`, pass it to `gfx.material(undefined, light)` as `Room.render` does, and release both in the room's `cleanup`. Extend that material to read the print and date pages. Each full floor therefore has its own material.
- **Corridor kit.** The 21 new boards use the cork entry through `mount`, and paper goes in through `update` with the kit's board ID, inner rectangle, cover state and revision. `src/things/academic-corridor-kit/` does not exist in the current source. Until it does, build one plain board to the kit's cork dimensions, 1,800 by 65 by 1,200 mm with a 40 mm border and a 12 mm recess, in this item's folder behind the same host record. Remove it in the change that adopts the kit.
- **Asset pipeline.** Paper shapes and fasteners are recipes under `tools/things/campus-bulletin-boards-posters/`, built with `asset.mjs build` and read with `readAsset` and `loadLevel`.
- **Game clock.** Use `ctx.clock.current()` for the shown date and minute, and the service's `boundary` and `at` for the phase of a Thursday. Do not use `registerSchedule`. It throws when called from a clock listener, each call makes open previews stale, and no event fires while the time is pinned.
- **Damage model.** Nothing is taken from `src/things/damage-model/` today. Confirmed contacts arrive through `strike`, and `tear` works without it.
- **Save state** through the feature host's `version`, `accepts`, `save()` and `ctx.checkpoint()`. **Capture harness** through `registerCapture`, whose adapter has only `prepare`, `ready`, `target`, `observe` and `dispose`. **Performance budget** through `registerCost`.
- **Events calendar** is optional and not a dependency. When present, up to 2 of the 18 pool issues may come from public campus sessions. Without it all 18 come from this item. Checks run without it.

### Replacing what exists

**Keep** every board frame, cork panel, heading strip, bench, light and collision, and the five board functions with their signatures and callers. **Replace** only the painted paper inside them.

| Now | Change |
|---|---|
| Both `notice` functions, `notices`, `cork`, `bulletin` | Draw frame, cork and heading only, then push a host onto a new `boards` array on `Room`. Keep the same `r.rnd()` draws, or later furniture will move: 5 per paper in the west `notice`, 11 per title in `notices`, none in the others. The label in `bulletin` goes in milestone 1. |
| Painted papers in `src/health-commons.ts` and `src/psychology-teaching.ts` | Remove the papers, keep the two panels and register hosts. |
| "Campus posters" labels in `src/slc.ts`, `src/great-hall.ts` and `src/student-rooms.ts` | Remove the five loose labels. Keep the panels and register hosts. |
| "CEIT Bulletin" in `src/eng-earth-gallery.ts` | Remove three plaques, keep the boards. Remove the art from `tools/eng-posters.mjs`. |
| "Campus posters" art in `tools/shop-art.mjs` | Remove and rebuild `public/assets/posters.webp` with `tools/posters.mjs`. |
| `src/campus-notices.ts`, `src/things/feature-modules/notices/`, `tools/campus-notices.py`, `public/assets/campus-notices.glb` | Delete in milestone 1, or old and new paper would draw in the same place on the seven SLC boards. Remove `installNotices` from `src/things/feature-modules/thing.ts`. |

Redraw the 12 event subjects and 4 handbills of the old SLC atlas as issues in the new catalogue.

The following also touch the old paper and change in milestone 1. `tests/campus-notices.test.mjs` is replaced by a test of the seven SLC hosts. `tests/feature-modules.test.mjs`, `tools/things/feature-modules/check.mjs` and `rooms.mjs` drop the notices asset and use the self-check and door-control assets for the same failure cases. `tools/things/save-state/check.mjs` waits for an object called "SLC notices", so keep that name on the SLC paper groups. `tools/things/asset-pipeline/catalogue.mjs` and `rebuild.mjs` drop the asset name. `tests/rooms.test.mjs` needs no change because collision does not move. After milestone 1, `installNotices` and `campus-notices` have no match in `*.ts`, `*.mjs` and `*.py` under `src`, `tools` and `tests`, leaving out `audit` and `findings` folders, which are dated records. After milestone 3 the same holds for `Campus posters`.

## Coverage

I counted the boards on this source by building every public floor in Node with the five board functions recorded. All floors built. The output was:

```text
136 { notice: 82, e2: 20, cork: 9, notices: 18, bulletin: 7 }
```

| Building | Existing boards | Building | Existing boards |
|---|---|---|---|
| REN | 30 | CGR | 5 |
| E2 (9, 8 and 3 on levels 1, 2 and 3) | 20 | | |
| E3 | 9 | RCH | 5 |
| UTD | 8 | V1 | 5 |
| SLC | 7 | SJ1, ML, MKV | 4 each |
| SWH | 7 | MC, HS | 3 each |
| REV | 6 | AL, EV1, WMRC, RSH, JRF | 2 each |
| | | LOU, LIB, EV3, SJ2, WPAV, DLR | 1 each |

The sum is 30 + 20 + 9 + 8 + 7 + 7 + 6 + 5 + 5 + 5 + 12 + 6 + 10 + 6 = 136. The loose panels are two on SLC level 0, three on SLC level 1, two on EIT level 1 and one on EIT level 2. With the HLTH level 1 and PAS level 2 panels that is 10, or 146 surfaces today.

The run sheet's 33 indoor boards match existing ones in five buildings: RCH 3 of 6, AL 2 of 3, ML 2 of 2, E3 2 of 2 and E2 4 of 4. These 13 matches are inferred from the building and floor. The other 20 are new, listed below in the room coordinates of each floor. I found each place by casting rays at the built floor. The wall is flat to 12 mm over 2.1 by 1.27 m, the 0.9 m in front is clear, and the spot is on the floor's main walking area. The nearest plate, stair or entrance on the sheet guided the choice. A place next to a matching plate is labelled "plate" and the others "inferred". The last row is not on the sheet's board list. It stands for the residence front desk in Claudette Millar Hall, where the sheet sends 45 copies, and its place is chosen.

| Host | x, z (m) and facing (rad) | Sheet location | Evidence |
|---|---|---|---|
| uw/MC/2/n1 | −6.362, 24.958, 3.142 | beside 2066 | plate |
| uw/MC/2/n2 | 12.138, 24.958, 3.142 | beside 2065 | plate |
| uw/B1/2/n1 | −124.788, 106.157, 1.571 | beside 261 | plate |
| uw/PHY/1/n1 | −27.383, 203.331, −1.571 | exit facing E2 | inferred |
| uw/DWE/1/n1 | 3.208, 305.841, 0 | beside 1501 | plate |
| uw/DWE/1/n2 | 19.708, 314.392, 0 | beside 1514 | inferred |
| uw/DWE/1/n3 | 40.208, 316.827, 3.142 | beside 1528 | inferred |
| uw/DWE/1/n4 | 120.208, 330.613, 0 | stairwell by RCH tunnel | inferred |
| uw/DWE/1/n5 | 123.708, 330.613, 0 | stairwell by RCH tunnel | inferred |
| uw/DWE/3/n1 | 59.971, 316.827, 3.142 | near 3531 | inferred |
| uw/RCH/2/n1 | −15.045, 4.343, 0 | across from 205/206 | plate |
| uw/RCH/2/n2 | 1.393, −12.516, 1.571 | across from 212A | plate |
| uw/RCH/1/n1 | −21.683, −10.016, −1.571 | beside 112/110 | plate |
| uw/SCH/1/n1 | 10.501, −8.131, 3.142 | north entrance | inferred |
| uw/AL/0/n1 | −0.814, 18.180, 1.571 | tunnel | inferred |
| uw/HH/1/n1 | −0.190, 38.904, 0 | beside 100 | inferred |
| uw/HH/3/n1 | −0.190, 38.904, 0 | across from 371 | inferred |
| uw/PAS/2/n1 | −19.552, 0.771, −1.571 | outside 2083 | inferred |
| uw/PAS/2/n2 | −0.008, 1.771, 1.571 | beside 2115A | inferred |
| uw/PAS/2/n3 | 15.097, −2.229, −1.571 | beside 2086 | inferred |
| uw/UWP/1/n1 | −3.745, 8.886, 0 | front desk | chosen |

The total is 136 + 10 + 20 + 1 = 167. If a new board covers a sign, window or switch when it is first seen in the game, slide it along the same wall in 0.25 m steps, up to 3 m each way, and record the new place in `hosts.json`.

Future floors use the same rule. When a residence owner builds a floor with rooms, it registers one residence host for each don floor in its corridor or lounge. The run sheet counts 104 copies for V1, 45 for UW Place with Claudette Millar Hall, 20 for REV, 8 for MKV, 2 for Minota Hagey and 1 each for CLV and Renison. The itemised sum is 181, while the sheet prints 180. Those floors do not exist yet, so they are not in the 167.

The issue catalogue has 120 designs per term and 360 in all.

| Category | Tabloid | Letter | Handbill | Per term |
|---|---|---|---|---|
| Club event | 8 | 32 | 0 | 40 |
| Roommate ad | 0 | 8 | 8 | 16 |
| Tutoring | 0 | 16 | 0 | 16 |
| Research call | 0 | 16 | 0 | 16 |
| Floor notice | 0 | 16 | 0 | 16 |
| Service, sale, lost and found | 4 | 4 | 8 | 16 |
| Total | 12 | 92 | 16 | 120 |

A tabloid slot draws from the tabloid designs of its category. A letter slot draws from the letters. A handbill sits in an ordinary slot. This choice is made after the category, so it changes no count.

## Art direction

**Silhouette.** A board reads as a dark or metal frame holding a ragged field of paper. The outline of the paper is uneven, with cork at the lower corners and between sheets. Lifted corners have small contact shadows drawn on the cork. Paper is not in the shadow map.

**Paper and materials.** Use the material library's paper for sheets, its painted or galvanized steel for staples, plastic for pins and cork for the kit boards. Existing frames keep their materials. Paper is white #F6F4EC in 55 percent of issues, or astrobright yellow #F2E36B, pink #F0A9BC, green #A9D8A0, blue #9CC7E6 or orange #F2B06A at 9 percent each. The colours are chosen from common copy-shop stock. Paper has no gloss except for one club issue in eight, printed on satin stock.

**Print.** Give each design a clear subject picture, a title, a short body, a date line, a place line and a contact. Titles have capitals 18 to 45 mm high, body capitals are at least 5 mm and date lines are 12 mm. Use at least eight layout families and at least six open-licence typefaces with their licences in the repository. Include hand-lettered marker notices for a quarter of the roommate ads and floor notices. Some sheets are plainly made in a word processor. All words are real, readable sentences. Ten of the 120 designs in each term are bilingual in English and French.

Use invented clubs, studies, people and labs. Use no real logo, crest, club name or research group. Phone numbers run from 519-555-0100 to 519-555-0199. Web addresses are printed as plain names with no working domain. A research call states the task, time, payment of 10 to 40 dollars, who can take part and an original sentence saying it has ethics clearance, with a fictional number such as "File 90417". Residence notices cover quiet hours, laundry, kitchen, floor dinner, lost items, recycling, fire drill and room check topics.

**Stamps.** Student boards have a blue 40 by 22 mm "POSTED · REMOVE" stamp. Faculty boards have black, colleges green and residences a purple "HOUSING APPROVED" stamp. Eighty-five percent of sheets are stamped. The rest are private ads without one. The colours and share are chosen.

**Print page.** One term is a single 4,096 by 4,096 page. A tile is 320 by 400 pixels, so 12 fit across (3,840) and 10 down (4,000), giving 120 tiles. Tabloids use 12 × 2 = 24 tiles, letters 92 and handbills 16 / 4 = 4, which is exactly 120. A letter's art is 288 by 368 pixels with a 16 pixel gutter of the paper colour on every side. That is 288 / 216 = 1.33 pixels per mm across and 368 / 279 = 1.32 down. A tabloid lies sideways in 640 by 400 with art of 608 by 368. A handbill has 128 by 168 pixels in a 160 by 200 quarter. Keep each design's outer 4 mm in its paper colour. Store the page as KTX2 with UASTC data and load it with the `KTX2Loader` and Basis transcoder in the installed three 0.180.0 package. Nothing in the game uses that loader today, so milestone 1 also copies the transcoder files into `public/assets`. The page becomes BC7 or ASTC 4×4 on the graphics card, 16 bytes per block. If the card supports neither, upload RGBA from the 2,048 mip down, which also takes 22.37 MB but is softer. Each page is at most 14 MB to download, a chosen limit.

**Dates.** Date, place and stamp are drawn at run time so they agree with the calendar. Use one 2,048 by 2,560 single-channel page. A cell is 304 by 120 pixels, holding two 288 by 36 lines and a 144 by 32 stamp. Six fit across (1,824) and 21 down (2,520), giving 126 cells. A full floor needs at most 18 issue runs × 3 visible weeks = 54 cells. Two full floors and 12 cells for outside sheets make 120. Draw each cell at four times its size and average it down. The ink takes its colour from the issue.

**Sharp sheets for reading.** Each design also ships as a 1,152 by 1,472 WebP, four times the tile, at most 160 KB. That gives 5.3 pixels per mm. One is loaded at a time. Its mip level 2, at 288 by 368, matches level 0 of the print page. A compressed page cannot be copied into an RGBA image, so ship a small lossless strip beside each WebP, decoded from the finished page, and fill levels 2 to 5 from it. Box-filter the rest. Both images then agree within transcoding loss when the sheet is small on screen. Swap only while the sheet is drawn at between 0.7 and 1.1 pixels per mm, normally at 0.9. A 900 pixel high view with a 56 degree lens shows 900 / (2 × d × tan 28° × 1,000) = 0.846 / d pixels per mm at d metres, so 0.9 falls at 0.94 m. Tabloids use 1,472 by 2,432 sideways art and handbills 512 by 672.

**Shapes.** Build ten sheet shapes: letters flat, curled left, curled right and cupped, letters with a torn corner, ripped edge and missing half, a letter with tabs, a handbill with tabs and a tabloid. A letter is a grid of 4 by 12 quads, or 96 triangles. No sheet exceeds 160. A handbill without tabs uses the letter shapes scaled to 108 by 140 mm. Taken tabs collapse in the shader by a bit mask. A staple has 8 triangles, a pin 24, a tape corner 2 and a corner scrap 6. Draw each shape as one instanced mesh per full floor. A flat floor is one instanced mesh of two-triangle sheets.

**Detail with distance.** Full and flat floors follow the 8 m and 9 m rule under Rooms. Within a full floor only texture filtering changes. Interiors are not drawn in the fast-travel flight.

**Budgets.** Several floors are live together. The counts come from running the rules for every week of 2026. The limits are chosen, and nothing here was timed or drawn. Nearby buildings add more flat floors, and a builder must measure how many.

| Measure | Worst case | Limit |
|---|---|---|
| Sheets on one floor | 451 on E2 level 1, week ending 23 September | buffer of 1,400 |
| Sheets live in one building | 1,135 on the four REN floors, week ending 15 January | none |
| Triangles, two full floors | E2 level 1: 411 × 130 + 616 × 18 = 64,518. REN level 1: 397 × 130 + 635 × 18 = 63,040. Together 127,558, week ending 11 February | 140,000 |
| Draw calls | full floor: 10 shapes + 1 external + 4 fastener and scrap. REN: 2 × 15 + 2 = 32 | 15 per full floor, 1 per flat floor |
| CPU | layout of REN level 1 | 8 ms once per visit, 0.05 ms per frame when idle |

The 130 is 96 for a sheet plus 34, the average fastener cost on college boards. The 18 is a remnant: two staples plus a quarter of a scrap, 2 × 8 + 0.25 × 6 = 17.5 rounded up. A flat sheet adds 2. The buffer exceeds REN level 1's 351 slots × 3 layers + 12 boards × 12 outside sheets = 1,197.

| Texture | Bytes with mips | MB |
|---|---|---|
| Print page, BC7 or ASTC | 22,369,648 | 22.37 |
| Date page, one byte per texel | 6,990,507 | 6.99 |
| One sharp sheet, RGBA8 1,152 by 1,472 | 9,043,652 | 9.04 |
| Its sharp date strip, one byte, 1,152 by 416 | 638,890 | 0.64 |
| Outside sheets, RGBA8 2,048 by 1,024, only when used | 11,184,812 | 11.18 |
| Total | 50,227,509 | 50.23 |

A sharp tabloid costs 1,472 × 2,432 × 4 × 4 / 3 = 19.09 MB in place of 9.04, so the ceiling is 60.28 MB. The outside page holds 6 × 2 = 12 tiles of 320 by 400. The limit is 64 MB, chosen. Release everything within 5 seconds after the last live floor with boards unloads.

**Reference asset.** Render the board beside the direction page's approved bench. When the corridor kit's cork board exists, render beside that too.

## Milestones

```json
[
  {
    "title": "Weekly board model and dated print catalogue",
    "goal": "Deliver the pure weekly rules, the host list, all three term catalogues, the print page and the date page, and show straight, single-layer dated sheets on the seven SLC boards in the running game. Ship the texture transcoder, survive failed loads, add the QA object, and delete the old SLC atlas and its loader."
  },
  {
    "title": "Layered, torn and stapled paper",
    "goal": "Add the ten sheet shapes, layers, fasteners, scraps, wear, tabs, term stripping, hidden changeover and the sharp reading sheet, proved on the SLC boards against the approved bench."
  },
  {
    "title": "Replace every existing board and open the hooks",
    "goal": "Move all 136 boards and 10 panels to the new paper, and deliver registerIssue, post, withdraw, tear, strike, saved changes and clean restarts."
  },
  {
    "title": "Complete the campus boards",
    "goal": "Add the 20 boards from the union run sheet and the UW Place board, then verify all 167 boards on 61 floors within the budgets."
  }
]
```

## Acceptance checks

**Shared setup.** Milestone 1 delivers `node tools/things/campus-bulletin-boards-posters/check.mjs --case N --out DIR`. Use a fresh local game with `?qa`, Chrome with Metal at 1,440 by 900, scale 1, empty storage, seed 37 for boards and a seeded `Math.random`. In the capture harness set the case's `when`, `seed` and `fixtures['game-clock']`. Elsewhere call `walk.clockQA.pin(t, sky)` with Clear. Replacing `Date` alone does not set the game's time, and a pinned clock sends no events. `walk.freeze()` stops the whole frame loop, so drive the game with `walk.update(dt)` and `walk.render()`. Hide residents within 3 m of the target board. Wait for the body class `ready`, `walk.things.ready`, the room in `walk.rooms.live`, and then this item's `ready` event for that floor. Never wait on frame counts. A capture adapter has no room for test controls, so milestone 1 adds `walk.boards` in `src/main.ts`, only under `?qa`, with `state(host)`, `forceWear(sheet, kind)`, `holdPage`, `releasePage`, `failPage`, `failSheet`, `retry`, `visible(flag)` and `cost`. Milestone 3 adds `registerIssue`, `post`, `tear` and `strike` to it.

Unless stated, the time is 6 October 2026, 13:00 Toronto (17:00 UTC, minute 780, day key 20,732). That Tuesday is in board week floor(20,732 / 7) = 2,961. Positions are metres east and south. The player camera is the normal following camera. The wide camera is separate, uses a 56 degree lens and does not move with the player.

| Pose | Player (east, south, yaw) | Floor height, m | Wide camera (east, height, south) | Looks at |
|---|---|---|---|---|
| S, SLC level 1, uw/SLC/1/2 | −285.79, −181.07, 1.28 | 3.165 | −283.54, 5.0, −183.01 | −288.09, 4.78, −181.76 |
| V, V1 level 1, uw/V1/1/2 | −662.56, −183.30, 2.05 | 9.895 | −662.28, 11.7, −186.26 | −664.69, 11.41, −182.20 |
| M, MC level 2, uw/MC/2/n1 | −147.20, −206.59, −2.68 | 3.973 | −150.15, 5.8, −206.90 | −146.12, 5.53, −204.44 |
| R, REN level 1, uw/REN/1/11 | −371.22, 135.03, 2.97 | 6.680 | −373.40, 8.4, 133.01 | −371.64, 8.20, 137.39 |

Player pitch is 0.09 radians. Each player place is 2.4 m in front of its board, on walkable floor in the current collision data.

The counts below come from running the rules in this spec in a script. "Live" sheets are inside their time, "late" ones lingered, and "covered" is the number of slots with at least one sheet. Counts include tabloid-suppressed sheets.

1. Milestone 1, rules without rendering. Call `at` for uw/SLC/1/2 (18 × 4 = 72 slots). Expect the two hash values given under Draws. At 6 October 13:00 expect 72 live, 8 late and 57 covered slots, with 36 club, 13 research, 7 tutoring, 16 service and 0 roommate among the live. At 24 September 13:00 expect 77 live and 2 late. At 31 December 12:00 expect 16 live and 4 late. At 21 May 13:00 expect 22 live and 0 late. Run the host list and expect 7 SLC boards in build order.

2. Milestone 1, normal view at S. Capture the player camera, then the wide camera. Expect printed sheets on the board beside the door, each with a readable title in the player view. Read the date line of every event sheet through `read`. Every date lies 3 to 13 days after Thursday of its posting week, inside classes, and none falls from 10 to 18 October. A sheet whose date would fall there prints "Dates at our next meeting".

3. Milestone 1, edge case at S. Hold the print page, enter the floor and capture. Expect cork and frame with no white sheets. Go to pose R, wait until SLC has left `walk.rooms.live`, release the page, and expect zero sheets created for the SLC floor. Reload, fail the page during start-up, and expect the game to start, one `failed` event and bare cork at S. Call `retry` and expect one complete set. Check that the 120 tiles do not overlap and that every tile lies inside 4,096 by 4,096.

4. Milestone 2, normal view and wide view at S. Expect 80 sheets in the state, from 72 + 8, with up to three in one slot. The wear draw gives 1 half torn, 5 ripped, 11 torn corners and 5 hanging among them. Slots 0, 18, 19, 20, 22, 40, 42, 49, 50, 53, 58, 62, 64, 68 and 69 hold no sheet of their own, which is 72 − 57 = 15. Neighbouring sheets may overlap their edges. In the player view, overlaps, staples and curled corners are visible. Move the wide camera to 0.5 m from the board and 80 degrees off its normal. No sheet passes through another, floats free of all fasteners or crosses the frame.

5. Milestone 2, the weekly change at S. The visit for week 2,962 is Thursday 8 October (day key 20,734) at minute 1,084, or 18:04. Pin 18:00. Expect 72 live and 8 late. Keep the board in the player view, pin 18:06 and call `walk.update(dt)`. Expect the state to be 2,962 and the drawn revision to stay 2,961. Turn the player 180 degrees, wait 1.1 simulated seconds and turn back. Expect 71 live, 9 late and 50 covered slots. Of the earlier 80 sheets, 45 are still there. Reset, turn away for 0.9 seconds instead and expect the old revision on return.

6. Milestone 2, skip and term edge at S. Start a game at 6 October 13:00 with no pin and skip to 13 October 13:00 with `walk.clockQA.live().skip({owner, id, reason, untilMs})`. The result must equal check 5's final state sheet for sheet, with one `visit` event for the board. Then pin 2 September 12:00 and expect 4 live, 1 late and 21 sheets that left only remnants. The Fall visit is Friday 4 September at minute 1,178. At 20:01 (minute 1,201) expect 4 live, 0 late and no remnants.

7. Milestone 2, sharp sheet at S. Fix a camera 0.94 m from an intact, uncovered letter sheet, square to it. This gives 0.846 / 0.94 = 0.90 pixels per mm. Capture with the ordinary sheet, then with `acquireReadable`, in the same frozen frame. Require the same covered pixels, a largest difference of 4 in 255 on any channel and a mean of at most 1. Both are chosen to allow for transcoding loss. Repeat on a handbill and a tabloid. Move to 0.35 m and expect 5 mm body text to be clearly legible in the sharp version. Hold an acquisition, release it before it loads and expect no texture to remain. Then render the board beside the approved bench and review paper, metal and wear against it.

8. Milestone 3, normal and wide view at V. Expect 41 live and 8 late sheets over 31 of 48 slots, with 11 floor notices among the live. Pins are the most common fastener. Pin Sunday 11 October 19:59, day key 20,737, and expect the same state. At 20:01, with the board off screen, expect 43 live, 7 late, 36 covered slots and 18 floor notices.

9. Milestone 3, replacement. Run a floor build over all venues and count hosts. Expect 136 boards and 10 panels, with families 82, 20, 18, 9 and 7 and panels 5, 3 and 2. Compare each floor's furniture positions and collision with a build made before this change. Expect zero differences. Run the code search under Replacing what exists and expect zero matches for all three names. Run `npm run check` and the test files named there. Visit RCH level 1, LIB level 2, E3 level 2, E2 level 1, HLTH level 1 and EIT level 1 and capture a normal view of one board on each. No board shows bars in place of text.

10. Milestone 3, hooks and reload at S. Register a QA issue at every start-up, so its sheet survives a reload. Post it at slot 0 and expect `posted` and one more sheet. Call `tear` for one tab on an uncovered tabbed sheet, and expect one tab fewer. Call `walk.things.flush()`, reload and pin the same time. Expect both changes and no other difference. Post to an unknown host, then an unknown issue, and expect `refused` each time. Strike an intact uncovered sheet with 4 points, then 5, then 20, and expect no change, a ripped edge and a half tear. Post until the host has 12 outside sheets, and expect `full` on the 13th. Set a cover closed on a test host and expect `covered`. Tear a sheet ID from week 2,955 and expect `stale`. Pin a time past the outside sheet's last minute and expect it to be gone. Run `walk.things.stop()` and `walk.things.restart()` twice, which restarts all features, and expect one set of groups and one room callback.

11. Milestone 4, normal and wide view at M. Expect uw/MC/2/n1 on the wall near the 2066 plate, with 17 live and 2 late sheets over 16 of its 18 slots. Repeat the player view for all 21 new boards from 2.4 m, or from the furthest clear point if that is less. In each view the frame touches the wall on all sides and covers no plate, window, switch or door swing. The 0.9 m in front is walkable. For uw/UWP/1/n1 expect 13 live and 2 late sheets with 6 floor notices.

12. Milestone 4, whole campus. Call `at` for all hosts. Expect 167 hosts, 5,518 slots, 61 floors and 35 buildings. At 6 October 13:00 expect 5,434 live, 728 late and 4,344 covered slots. At 24 September 13:00 expect 6,997 live and 187 late. At 13 October 13:00 expect 5,388 live and 607 late. Enter every one of the 61 floors in ID order. Expect `ready` on each and no growth in this item's own `cost` textures. Do not judge by `walk.info()`, because the room lights keep up to 24 maps.

13. Milestone 4, performance at R. Use 24 September 2026, 13:00, outside the harness, which replaces `performance.now`. The 12 boards on REN level 1 hold 422 live and 10 late sheets. Levels 0, 2 and 3 are also live, with 231 + 11, 364 + 7 and 62 + 0. In the player view and the wide view, call `walk.render()` and read calls and triangles from `walk.info()`. Hide this item's groups, render again and subtract. Expect at most two full floors, 140,000 triangles, and 15 calls per full floor plus 1 per flat floor. Texture memory from `cost` is at most 64 MB with one sharp sheet and the outside page loaded. Time 100 layouts of the floor with `performance.now()` after one warm-up and require a median of at most 8 ms. Time 1,000 idle updates as one batch and require at most 50 ms in total, which is 0.05 ms each.

## Out of scope

- Moving the camera in to read, E on a board and picking up paper belong to `inspect-and-read`.
- Poles, the three outdoor campus kiosks and outdoor community boards belong to `poster-surfaces-and-flyers`.
- Screens belong to `campus-digital-displays`. Don doors, and the small boards beside room doors that `residenceDoors` in `src/west-college.ts` draws, belong to `residence-common-spaces`. Room walls belong to `wall-decor-and-personal-items`.
- Boards in apartment lobbies and staff rooms belong to `apartment-lobbies-and-mailrooms` and `back-of-house-rooms`.
- The board and glass cover models belong to `academic-corridor-kit`. MathSoc's glass kiosks on MC level 3 stay with the MC building owner.
- Acting on a sheet belongs to `social-join-a-club`, `rental-market-and-leases`, `job-psych-study-participant` and `classifieds-and-marketplace`. This item only prints the paper.
- Writing by the player belongs to `writing-and-notes`. Campaign rules belong to `comp-student-elections`.
- Visible people putting posters up belong to the resident schedule items, which can use the `visit` event.
- Boards at Laurier and Conestoga belong to their own building items.
