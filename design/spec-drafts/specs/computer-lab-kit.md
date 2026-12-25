# Computer lab parts

## Summary

The computer labs of the University of Waterloo have complete, correctly proportioned workstations with a monitor, a computer, a keyboard, a mouse and tidy cables. CPH 1346 has its 120 stations on ten tiers, E2 1792 has 140, and the mathematics labs in MC and M3 have the numbers their operators publish. Screens show original code, terminals, drawings, spreadsheets, plots and sign-in pictures that agree with whether someone is sitting there. Printers produce pages, projectors show a lamp state, and lab doors have a card reader beside them. Screens crack, monitors fall over and broken stations go dark through the shared damage model. In the last milestone every `display` and `workstation` prop on campus uses the same parts, without stretching.

## References

All pages were read on 24 December 2026 unless an entry says otherwise. "Undated" means that the page shows no revision date. "Search extract" means that the figures came from a search result and the document itself was not opened, so a builder should treat them as inferred.

- [Engineering Computing, computer labs](https://uwaterloo.ca/engineering-computing/computer-labs), undated. It lists CPH 1346 with 120 workstations, E2 1792 with 140, RCH 108 (Helix) with 7 workstations and 7 laptop places, E2 1762 (Lever) with 42, CPH 1325 (Wedge) with 48, E2 1779 (Wheel) with 16, E2 1783 (Fulcrum) with 12 and the PSE 1302 quiet study with 11. The list totals 396. Take the counts.
- [Multi-media lab, CPH 1346](https://uwaterloo.ca/engineering-computing/computer-labs/rooms/multi-media-carl-pollock-hall-1346), undated. It gives 120 workstations and two projectors, and says classes, tutorials and exams come before individual use. Take the count and the projectors.
- [WEEF Lab, E2 1792](https://uwaterloo.ca/engineering-computing/computer-labs/rooms/weef-lab-engineering-2-1792), undated. It gives 140 workstations, one black and white printer, four projectors and a night lock. Take the equipment list.
- [Engineering print queues](https://www.eng.uwaterloo.ca/printers/), a live page. It lists queues for CPH 1346, E2 1792 and RCH 108, with states such as OK and STOPPED. Take the printer locations by room.
- [MFCF computer labs](https://uwaterloo.ca/math-faculty-computing-facility/services/mfcf-computer-labs), undated. It gives MC 3004 with 20 and 6 stations, MC 3008 with 32 thin clients, MC 3010 with 15, MC 3011 as a collaboration room, M3 2102 with 22 and M3 2119 with 16. Take the counts and the thin clients.
- [CSCF teaching labs](https://cs.uwaterloo.ca/cscf/teaching/labs), undated. It gives MC 3007 with 20 stations and MC 3018 with 17. A search extract of CSCF material also gave MC 3003 with 67 small Intel computers and 27 inch monitors, and MC 3005 and MC 3027 with 32 Mac mini computers each. The opened page did not confirm those three, so their counts are inferred.
- [CSCF teaching lab policies](https://uwaterloo.ca/computer-science-computing-facility/about/policies/cscf-teaching-lab-policies), undated. A user may lock a station for at most 15 minutes, and labs may be locked from 19:00 to 08:00. Take the 15 minute limit.
- [Dell P2723QE data sheet](https://www.delltechnologies.com/asset/en-us/products/electronics-and-accessories/technical-support/dell-27-4k-usb-c-hub-monitor-p2723qe-datasheet.pdf), search extract. The monitor is 611.6 mm wide with a 596.74 × 335.66 mm picture. Take the size only.
- [HP LaserJet M612dn data sheet](https://h20195.www2.hp.com/v2/GetPDF.aspx/c07360081.pdf), search extract. It gives 431 × 466 × 380 mm, 21.6 kg, 71 pages a minute and a first page in 5.1 s. The model in the labs is unknown. Take the size and speed of a typical office printer.
- [HID Signo 20](https://www.hidglobal.com/products/20), search extract. It gives 45 × 121.5 × 19.5 mm. The campus model is unknown. Take the size of a typical narrow reader.
- Game sources read on 24 December 2026: `src/eng-pollock-lab.ts`, `src/eng-weef.ts`, `src/coutts.ts`, `src/lab.ts`, `src/math.ts`, `src/academic-space.ts`, `src/m3-spaces.ts`, `src/lecture.ts`, `src/office-print.ts` and `src/furniture.ts`. Counts marked "script" came from building those rooms in Node.

## Player experience

The two public doors of CPH 1346 are at the teaching end, so the player first sees the backs of the monitors on ten tiers, with their vents, stands and cables. The pictures come into view as the player climbs a side aisle and turns round at the top. Most show a blue-green sign-in picture. Some are black with a small amber light, a few are fully off, and ten show work in front of a seated student. Two more students sit at laptop places. From an aisle the player can tell code from a drawing or a spreadsheet by its layout. At a desk the text is legible and makes sense. Under the desk a tower has a small power light, and two cables run neatly from the monitor to the back edge.

When the player sits at a free station, its screen wakes 1.5 s later and shows the sign-in picture. Signing in and using programs belong to `public-computer-terminals`. When the player starts the existing presentation, the projector lamps come on. The WEEF print action makes a page come out of the printer and stay in its tray. A card reader beside each lab door has a small steady light.

At night most screens are black. The ceiling lights stay on, because the game has no switch or schedule for room lights and this kit does not add one. The same residents also remain in their seats, because room residents do not follow the hour today. Sleeping screens give no light, and the few sign-in screens add a faint glow to the desks. A punch cracks a screen and leaves it black. A monitor with a broken body tips forward and lies on its desk.

A bad version repeats one glowing picture on every desk, shows random letters as code, lights every station at midnight, stretches monitors, blocks the back row's view of the front screen, or floats a label over a printer or reader.

## Behaviour and numbers

### Parts

Dimensions are width × height × depth. Monitor, tower, keyboard and mouse dimensions agree with `home-electronics`.

| ID | Size, mm | Mass, kg | Source and form |
| --- | --- | --- | --- |
| `lab-monitor-24` | 538 × 375 × 180 | 6.08 | `home-electronics`; picture 531 × 299 mm, its centre 217.5 mm above the base |
| `lab-monitor-27` | 612 × 430 × 200 | 7.20 | `home-electronics`; picture 597 × 336 mm from the Dell sheet, its centre 255 mm above the base (chosen so that the top bezel is 7 mm) |
| `lab-tower` | 170 × 367 × 300 | 7.00 | `home-electronics` |
| `lab-mini-pc` | 117 × 112 × 54 | 0.70 | Chosen as a common small computer size; it stands upright behind the monitor stand |
| `lab-thin-client` | 35 × 185 × 185 | 0.90 | Chosen as a common thin client size; it stands behind the monitor stand |
| `lab-keyboard` | 440 × 30 × 130 | 0.60 | `home-electronics` |
| `lab-mouse` | 62 × 38 × 110 | 0.09 | `home-electronics` |
| `lab-printer` | 431 × 466 × 380 | 21.6 | HP sheet for size; it stands on a cabinet 720 mm high (chosen so the panel is at standing reach) |
| `lab-projector` | 536 × 144 × 364 | 6.00 | Existing game body; mass chosen for an installed projector |
| `lab-screen-case` | screen width + 160 × 130 × 130 | fixed | Chosen to enclose the existing roller |
| `lab-card-reader` | 45 × 121.5 × 19.5 | fixed | HID sheet for size |

`lab-desk` is a parametric module with a 28 mm top, a rear cable tray and a rear panel. The room supplies its length, depth and height. CPH 1346 keeps a depth of 622 mm and a top at 755 mm above its tier. E2 1792 keeps a top at 751 mm and its timber enclosures, but each enclosure becomes narrower.

The present E2 enclosure is 612 mm wide, and its two monitors stand 424 mm either side of its centre. A 538 mm monitor there would have 151 mm of its width inside the timber. Narrow the enclosure and its lid to 230 mm (chosen: a 170 mm tower with 30 mm each side), and move its slats and handles to match. The inner edge of a monitor is then 424 − 269 = 155 mm from the centre, which is 40 mm clear of the timber. Each station is 1.443 / 2 = 0.7215 m wide.

The keyboard centre is 230 mm from the monitor centre toward the seat. The mouse centre is 290 mm to the side of the keyboard centre and at the same depth. It is on the right at 90% of stations and on the left at 10%, using `hash('computer-lab-kit', room, index, 'mouse') % 100 < 90` for the right. These placements are chosen. If a station is less than 0.80 m wide, move the mouse inward to 265 mm. The keyboard's half-width of 220 mm and the mouse's half-width of 31 mm total 251 mm, so 14 mm remains between them. In E2 the inner edge of the mouse is then 424 − 265 − 31 = 128 mm from the enclosure centre, which clears the 115 mm half-width.

Keyboard and mouse yaw varies by at most 3 degrees and position by at most 8 mm. Monitor yaw varies by at most 1.5 degrees. These limits are chosen. Never scale a model to fit a pitch.

### Station identity and random draws

A station ID is `room/index`, with the index padded to three digits. CPH 1346 indexes by row, then bank, then seat, in the existing prop order. Other rooms use their existing prop order. Entries are stored per floor, not per room, so first keep only those inside the room's bounds and then count from 0. The CPH floor has 125 `display` entries for 120 stations, and the E2 floor has 144 for 140, with two of the extra ones before station 000. Every draw uses the material library's FNV-1a `hash(...ids)` over strings, so a station looks the same on every visit.

The wear draw is `hash('computer-lab-kit', room, index, 'wear') % 100`. The material library maps values below 20 to clean, 20 to 84 to used and 85 or more to worn. The script gives 23 clean, 76 used and 21 worn in CPH 1346.

### Screen states

Let `v = hash('computer-lab-kit', room, index) % 100`. Apply these rules in order.

1. A broken body or screen shows `broken`.
2. A forced fault shows `fault`, which is the no-signal picture.
3. `v` of 95 or more is `off`, with no lamp.
4. An occupied station is `use` and shows a program.
5. Between 08:00 and 22:00, `v` below 70 is `login` and 70 to 94 is `asleep`.
6. Between 22:00 and 08:00, `v` below 10 is `login` and 10 to 94 is `asleep`.

These shares are chosen. Each station makes its 08:00 or 22:00 change at an offset of `hash(..., 'minute') % 31 - 15` minutes, which ranges from −15 to +15. This prevents a whole room from changing in one frame.

An asleep station has a black screen and an amber lamp of 3 mm. A login or used station has a white lamp. When a person sits at an asleep station, it changes to `use` for a resident or to `login` for the player after 1.5 s, which is chosen as a typical monitor wake. When a resident leaves, the lock picture shows for 15 game minutes, following the CSCF limit, and then the station returns to rule 5 or 6. The game clock runs at real speed unless the player pins or skips it, so measure this wait between clock instants, and measure the waits in seconds by adding up update time. If the player leaves before 1.5 s, the wake is cancelled and the screen never lights. Sitting at an off station does nothing, because its computer is unavailable.

Occupancy comes from two places. The room's `patrons` list gives fixed seated residents, and nothing links them to a desk. When the room loads, match each patron of type `study` or `seated` to the nearest station on the same tier within 0.80 m in plan. The limit is chosen, because the present distances are 0.62 m in MC 3008, 0.69 m in E2 and 0.70 m in CPH. Do not use `crowd.selected`, which holds only the nearest residents and would change the count as the player walks. The player's place comes from `life.seat`. A patron leaves only when an encounter takes them, so read `crowd.encounters.active` each tick.

At 10:00 the script gives these results with the game's present seated residents.

| Room | Login | Asleep | Off | In use | Total |
| --- | --- | --- | --- | --- | --- |
| CPH 1346 | 75 | 29 | 6 | 10 | 120 |
| E2 1792 | 92 | 31 | 5 | 12 | 140 |
| MC 3008 | 19 | 7 | 3 | 3 | 32 |

At 23:00 with no occupants the results are 10, 104 and 6 for CPH 1346, 15, 120 and 5 for E2 1792, and 4, 25 and 3 for MC 3008, in the order login, asleep and off. The off indices are 10, 38, 45, 65, 84 and 100 in CPH 1346, 16, 20, 51, 107 and 121 in E2 1792, and 3, 18 and 30 in MC 3008. MC 3008 has four seated residents, but station 003 is off, so three stations are in use. CPH 1346 has twelve, but two of them sit at laptop places. The occupied E2 stations are 001, 004, 014, 053, 063, 066, 095, 105, 108, 115, 118 and 128. An empty room at 23:00 needs the capture fixture, because the residents do not go home.

### Pictures and programs

There are 28 pictures. Eight programs have three frames each: `code-a`, `code-b`, `terminal`, `cad`, `sheet`, `plot`, `document` and `market`. The other four are `login`, `lock`, `wallpaper` and `no-signal`. Eight times three plus four is 28.

- `code-a` is a short original program that simulates a queue. `code-b` is an original graph search. Each has a file list, line numbers, five or fewer syntax colours and a cursor. Both must parse in their stated language. The three frames add 0, 2 and 5 lines.
- `terminal` shows a build of the `code-a` program, one failing test and then a passing run. The file names and line numbers must match the `code-a` picture. The host name is `lab-station`, which is fictional.
- `cad` shows an original bracket with four holes in one shaded view and three line views. The printed dimensions must agree with the drawn geometry. The frames show the sketch, the solid and the dimensioned drawing.
- `sheet` shows measured beam deflections with row sums that add up. `plot` graphs the same numbers. The three frames add rows and points together.
- `document` shows an original lab report about that beam. `market` shows an invented instrument's price chart and an order table, for MC 3004 only.

Room weights are chosen to fit each faculty. Engineering rooms use cad 30, sheet 20, code-a 10, code-b 10, plot 15, document 10 and terminal 5. Mathematics rooms use code-a 23, code-b 22, terminal 30, plot 10 and document 15. MC 3004 uses market 70 and sheet 30. Each set totals 100. The draw is `hash('computer-lab-kit', room, index, 'program') % 100` against cumulative weights in the listed order.

For the present residents of CPH 1346 the script gives terminal at 027, cad at 043, 075 and 107, document at 059, sheet at 072, 087 and 119, plot at 091 and code-a at 104.

While a station is in use, its frame advances after `20 + hash(..., 'frame', n) % 41` s, which ranges from 20 to 60 s. The change is a cut, as when a file is saved. Empty stations do not animate. A game pause stops these timers.

### Printers

The first page starts to appear at once and is fully out 5.1 s after the job begins. Each later page takes 60 / 71 = 0.845 s. A ten-page job therefore takes 5.1 + 9 × 0.845 = 12.705 s. The paper tray holds 500 sheets, which is chosen as one ream. The output tray displays up to 50 sheets at 0.1 mm each, so the visible stack is at most 5 mm high. More pages add to the job count but not to the stack.

Lamp and panel states are `ready` (steady green), `printing` (green, one 0.5 s blink each second), `jammed` (amber, with a drawn paper-path symbol), `empty` (amber, with a tray symbol) and `offline` (dark). At zero sheets the printer changes to `empty` and keeps the unfinished pages. Refilling or clearing it resumes the job with the next unfinished page. The initial supply is 500 sheets.

The WEEF action `Print an E2 map` remains. It calls `print` with one page instead of using the old animation. The action's timeline is as follows.

- Press E at 0 s. The printer accepts the job and emits `print:accepted`. Holding E does nothing more.
- A second press before the page is out is rejected and starts no second job. This matches the single sheet of the existing action.
- At 5.1 s the page rests in the output tray and `print:page` and `print:done` fire. The job cannot be cancelled by walking away.
- If the printer is broken, jammed, empty or offline at the press, `print:refused` fires with the reason and no page moves.

In the existing action the page moves from 0.314 to 1.622 s, disappears at 3.33 s, and a new press is ignored until then. The published first-page time replaces it. A page that stays in the tray and a stated refusal are new. The WEEF call must also stop drawing the floating "PRINT" label at 1.789 m, which `copier` adds for all its callers.

### Projectors and screens

The existing `presentation` function continues to own slides, its canvas and its E actions. It already takes a last argument, `options?: {retract?}`, so add optional `gate` and `changed` fields to that object. CPH 1346 and E2 1792 call it through `roll` in `eng-instruction.ts`, which passes only `{retract}`, so `roll` must accept and forward the two fields. All other callers stay unchanged. `changed(true)` runs when a presentation starts and `changed(false)` when it ends. `gate()` returns false while every projector for that screen is broken or in fault.

The projector lamp is dark in `off`, blinks blue at 1 Hz in `warming`, is steady blue in `on` and steady red in `fault`. Warming lasts 3.0 s, chosen as short enough for play. The slide keeps its existing time, and the lamp only reports it. CPH 1346 has two projectors for one image, and it stays visible if one still works. When a gate closes during a presentation, the screen turns blank within one frame and the slide index is kept.

`roll` already draws each projector body, a white light at its lens that never goes out, and a case bar 253 mm wider than the picture, 143 mm high and 197 mm deep. When the kit supplies a part, `roll` must leave out its own version, or the two will overlap. The kit's case replaces that bar.

The screens in these two labs are fixed today. `lecture-screen.ts` has a roller for callers that pass `retract`, but CPH and E2 do not. `lecture-hall-kit` is not built and may add rollers later. This kit supplies only the case and never moves the fabric.

### Card readers

Mount a reader on the hall side of each door listed under Coverage. It goes on the latch side with its centre 1.05 m above the floor and 0.15 m from the frame. Both distances are chosen for reach from standing and from a wheelchair. For a double door use the side with the wider clear wall. If less than 0.10 m of wall is clear, use the opposite side. The front walls of most MC and M3 labs are glazed above 0.831 m, so there is no solid wall at 1.05 m. There, put the reader on the 62 mm steel post at the door opening. The 45 mm reader fits on it, and the 0.15 m distance does not apply.

States are `idle` (dim white), `granted` (green for 1.0 s), `denied` (red, two 0.15 s flashes with a 0.10 s gap) and `dark`. All these durations are chosen to be readable without delay. The reader shows no prompt and never locks a door by itself. `building-access-and-locks` will decide access. It is only a spec today, and it plans the card contact 0.35 s after the press. A decision changes the lamp in the same frame as that contact. Until that service binds a reader, it remains idle and the door works as it does now.

### Sound and light

Use sounds made for this item through the sound asset pipeline. Room computers share one fan loop of 34 dB at 1 m, with at most four placed voices per room. A printing printer plays a 52 dB loop at 1 m. A wake click is 30 dB at 1 m. These levels are chosen.

Lit screens give 120 cd/m², chosen as an office setting. `home-electronics` plans 250 cd/m² multiplied by the picture's brightness, so 120 matches a picture of 48% mean brightness. One 24 inch screen has an area of 0.531 × 0.299 = 0.1588 m² and 19.05 cd. Submit one rectangle record for each continuous bank of lit monitors that face the same way, with the sum of their candela. The two sides of an E2 desk need separate records, because a rectangle lights only the side its axis points to.

Each record needs `id`, `key`, `world: 'waterloo'`, an integer `level`, `position`, `axis`, `up`, `width`, `height`, `rangeM`, `candela`, a colour, `gate: 'owner'` and a non-empty `evidence` object. Use `linearRGB` of [0.75, 0.9, 1] and a range of 3 m, both chosen. The light tracer knows outer walls and floors but not the partitions between rooms, so a longer range would light the next room through its wall. Each `replace` or `patch` needs a higher revision, and it repacks the whole light field. That cost has not been timed, so send at most one update per second per floor (chosen) and measure it first. The kit registers one owner. All 120 screens would total 2,286 cd, and the ten login screens at 23:00 total 190.5 cd.

## States and edge cases

**Loading.** `openLab` starts when a room is loaded, not when the player enters it. `Interiors` loads rooms ahead of the player, at 42 m or 74 m for glazed buildings on a desktop, and CPH, E2 and MC load all their floors together. Add one callback to `Interiors.rendered`, which runs after each room is built. Until the models are ready, the old prop builders remain visible. The swap takes place in one frame, after both models and pictures are ready. If a model or picture fails to load, that room keeps the old props for the visit, reports one warning and does not show a mixture. A later visit tries again. This catch must be inside the kit, for each room. An error thrown from the feature's `setup` stops every feature and leaves the player at the retry screen without a map, and an error from its `update` removes this feature and those that depend on it. So `setup` must not load files.

**Late results.** Each opening has a revision number and an abort signal. A result from an earlier revision is disposed of and never attached. Leaving the room releases instances, lights, sounds, timers and its reference to the picture array. The array is freed when the last lab closes. Opening and closing the same lab ten times must return the kit's own counters to their starting values.

**Occupancy.** Only one person can occupy a station. `setOccupied` rejects a second person and returns the first person's ID. A resident removed by an encounter must be released within one simulation tick. The kit finds this by comparing `crowd.encounters.active` with its matched residents, because no event reports it.

**Damage.** Register `screen` with profile `glass`, `body`, `keyboard`, `mouse`, `printer`, `projector` and `reader` with `plastic`, `tower` with `metal`, and screen fabric with `upholstery`. An unknown profile name is not refused. It gives a warning and becomes `masonry`, so a test must read back every profile. Parts begin at 100 condition points. Keys are stable, for example `computer-lab-kit/cph-1346/046/screen`, with kind `prop` for loose parts and `fixture` for fixed ones. A repeated key, or a saved part whose terms have changed, throws, so catch it for each room.

A player's punch already reaches a registered part, but only through a physics body. When a swing hits no person, `solidStrike` in `connections.ts` sweeps a 0.055 m sphere from 1.3 m above the player's feet to the hand, finds the first solid body, asks the damage model for its part with `surface`, and calls `contact` with `fist`. A plain room barrier is not enough to find a monitor. Milestone 5 must therefore give each breakable part a fixed physics body and pass its `handle` and `part` in the `registerPart` binding. Remove and restore these bodies with the room, and measure their cost first. No tool swing exists today. Tool hits in the checks come from the kit's adapter, which binds a producer with `bindOwner('computer-lab-kit')`, takes the serial from `next` and sends the part's current revision.

- A fist of 20 DP does floor(20 / 0.2) = 100 points of loss to a sound monitor screen, so one hit breaks it. If the glass breaks, the bare hand receives 5 DP through the damage model.
- The same fist takes 20 points from a plastic body, so five hits break it. A 50 DP tool needs two. A fist takes floor(20 / 2) = 10 points from a tower, so ten hits break it.
- A screen at 75 to 99 points has scuffs. At 25 to 74 it has cracks. At 1 to 24 a black band covers 30% of its width. At 0 it is black and gives no light.
- A broken tower, thin client or mini PC gives its monitor `no-signal` for 10 s and then a black screen. A broken monitor does not change its computer. A broken keyboard or mouse changes nothing else.
- A broken printer, projector or reader becomes dark, and refuses its function.

**A falling monitor.** At 0 body points the monitor turns 78 degrees toward the seat about the front edge of its base in 0.45 s, with progress t². Its top then lies 0.375 × sin 78° = 0.367 m from the pivot. In CPH 1346 the pivot is 0.333 m from the desk edge, so the top overhangs by 0.034 m. In E2 the pivot is 0.340 m from the edge, so the overhang is 0.027 m. The remaining 12 degrees let it rest over the 30 mm keyboard.

The final turning speed is 2 × 1.361 / 0.45 = 6.05 rad/s. The centre, 0.2175 m from the pivot, moves at 1.32 m/s. Impact DP is floor(1.32 × √(6.08 / 60)) = 0, so neither the desk, the keyboard nor a seated person takes damage. If a person's body is in the path, the monitor stops at contact and rests there until the path is clear, and the person is not pushed. The cable holds it on the desk. Its damaged pose has no walking collision, because it stays above the desk's existing block apart from the 34 mm overhang.

**Repair.** A repaired or replaced monitor returns upright once `finishRepair` succeeds and the damage model publishes `partChanged`. The phases are `beginRepair`, `advanceRepair` and then `finishRepair` or `cancelRepair`, and `authorizedBy` must equal the part's owner. A part at 0 points needs `replacement: true` and `clear: true`. If the kit's `clear` callback returns false because a person is in the path, the model answers `occupied`. A cancelled repair changes nothing. When a saved broken part is registered again, its `project` callback runs, so use that to restore the fallen pose without the animation. No job orders a repair today.

**Walls, glass, doors and floors.** A printer, reader or screen cannot be used through a wall, closed door, window or floor. Lit screens can be seen through clear glass, and their light passes clear glass at 0.8, which `night-light-rendering` sets.

**Saving.** The damage model saves condition. This kit saves only printer sheet counts and unfinished jobs, keyed by printer ID. Read them from `ctx.saved`, return them from the feature's `save()`, give the feature a `version` and an `accepts` check, and call `ctx.checkpoint()` when a job ends. A job that was running continues from its next unfinished page when its room loads. Output pages, projector states and program frames do not persist. A saved ID that no longer exists is ignored and removed at the next save.

**Time, weather and power.** Weather and season have no effect inside. No power service exists, so only a test or a later item calls `setPower`. A power-loss call sets every station, printer, projector and reader dark in one tick. When power returns, stations start at `login`, and after 60 s (chosen) follow their normal rule.

**Theft.** Items are fixed by security cables and cannot be picked up in this version. When `home-electronics` is available it decides price, mass and theft, while this kit continues to decide shape and placement.

## Interfaces

### Provided

The feature registers as `computer-lab-kit` and its handle has these functions.

| Function or event | Result |
| --- | --- |
| `layoutFor(record)` | Station, printer and reader transforms for a room, with no scene objects. It accepts bounds, floor, facing, rows, pitch, desk and hardware. |
| `openLab(roomId, revision, signal)` | A handle with `ready` and `dispose()`. |
| `stations(roomId)` | IDs, transforms, seat links, state and occupant. |
| `setOccupied(stationId, personId or null)` | Success, or the current occupant's ID. |
| `setStation(id, state, program, frame)` | A forced state. Passing null returns it to the normal rules. |
| `screenSurface(stationId)` | A lease on one monitor's picture for an interactive program. Only one lease may exist per station. Release restores the normal picture. |
| `print(id, job)` | Accepted or refused with a reason. A job has an ID, a page count from 1 to 500 and an owner. |
| `setPrinterState(id, state)`, `setProjector(id, state)`, `setReader(id, state)` | Controls for jobs, quests and tests. An unknown ID or state throws a `RangeError`, as it does in `setStation` and `print`. |
| `setPower(roomId, on)` | Used by a later power service. |
| `lab:ready`, `station:changed`, `print:accepted`, `print:page`, `print:done`, `print:refused` | Events sent after the state is final. |

If a screen lease and a station rule disagree, broken, power loss and off decide first, then the lease, then the normal picture. If a lab job and a forced state disagree, the forced state wins and the job waits.

### Used

`ctx.get(id)` throws unless the feature names that ID in `requires` and it returned a service. List `material-library`, `damage-model`, `level-of-detail`, `night-light-rendering`, `game-clock`, `save-state`, `audio-system` and `sound-asset-pipeline` there. A required feature that fails at startup stops the whole game, so plan no fallback for it.

- `asset-pipeline`: `tools/things/asset-pipeline/asset.mjs build`, `check` and `review`, then the imported functions `readAsset`, `loadLevel`, `partsFor`, `shapesFor` and `socketsFor`. Give the reader a `card` socket, the printer an `output` socket and each monitor a `picture` part.
- `material-library`: `openMaterials`, `describe`, `bind`, `hash` and the clean, used and worn buckets.
- `damage-model`: `registerBody`, `registerPart`, `bindOwner`, `readPart`, `subscribe` and the repair functions, from `ctx.get<DamageModel>('damage-model')`. Until milestone 5 connects it, parts stay sound.
- `level-of-detail`: `registerPart`. Level 0 is required and `proof` is a function. If a proof fails, use level 0. Parts that share a `batch` key and choose different levels all return to level 0, so use one key per station.
- `night-light-rendering`: one `register` call and `replace` or `patch`. It returns no service when there is no lighting scene or renderer, so catch that one `ctx.get`. Screens then glow without lighting the room.
- `performance-budget` and `capture-harness` return no service. Import `registerCost` and `registerCapture('computer-lab-kit', adapter)` directly, and do not call `ctx.get` for them.

### Dependents

None of these is built today. `public-computer-terminals` does not have a spec yet, so its use of this kit is a plan.

- `mathematics-and-computer` and `carl-pollock-hall` use `layoutFor` and `openLab`. They may move a room but must keep station IDs.
- `public-computer-terminals` uses `screenSurface`, `setOccupied` and `print`. It owns sign-in, session limits and print accounts.
- `building-access-and-locks` binds the readers. `building-access-panels` and `watcard` own the card and the player's action.
- `job-it-help-desk` uses the printer, projector and station faults. `ambience-campus-interiors` reads station and printer events.
- `engineering-2`, `pearl-sullivan-engineering`, `rch-coutts-lecture-hall`, `mathematics-3`, `davis-centre` and `library-fittings-kit` use the same layout function.

### Existing code

Keep `eng-pollock-lab.ts`, `eng-weef.ts`, `coutts.ts`, `lab.ts`, `math.ts`, `academic-space.ts` and `m3-spaces.ts` as the owners of their walls, desks, tiers, seats and paths. Keep adding `display` and `workstation` entries to `r.items`. `Furnishings.populate(g, mat)` makes one `InstancedMesh` for each prop name on a floor and receives no room. Give it a way to offer each entry to the kit and to hide single instances, because milestone 1 replaces only station 046. Take the matrices there: `r.items`, `r.m` and `r.glass` are emptied after `render()`. The matrices are local to the building. Each is the anchor for position and yaw, and its scale is ignored. `populate` is also called by `tools/lightmaps.mjs`, `tools/survey/desk-clearance.mjs` and `tests/biology.test.mjs`, which have no kit, so it must work unchanged without one.

A `workstation` prop also contains a 1.33 × 0.78 m table and a chair. Split its builder in `furniture.ts`, so that the kit replaces only the electronics.

In `math.ts`, one line in `computing` multiplies the X axis of a whole workstation by (pitch − 0.019) / 1.33. It reduces monitors in MC 3008 to about 0.765 of their width, but it also stops the 1.33 m tables from overlapping. Keep it for the table and chair, and draw the kit's electronics without scale. MC 3004's extra displays are scaled by 0.678, CPH displays by 0.807 and E2 displays by 0.956, and the kit ignores all three. In CPH 1346, widen each sight box from 0.481 m to 0.538 m. Its top stays at 1.136 m, while a new monitor reaches 0.755 + 0.375 = 1.130 m.

Keep `copier` and `office-print.ts` for offices. Replace only the WEEF call. Keep the coin-toss display in `m3-lab.ts`, because it is a separate wall monitor. The old `display` and `workstation` geometry stays as the loading fallback, so nothing else loses its import.

These existing tests cover touched code and must still pass: `eng-south`, `eng-two`, `m3`, `math`, `engineering`, `eng-panoramas`, `health`, `lecture-rows`, `biology` and `porter`, all in `tests/` with the suffix `.test.mjs`. They include 120 display entries and 160 clear sightlines in CPH 1346, 140 displays and four groups of 35 clear sightlines in E2 1792, and the `Print an E2 map` action. `tools/survey/sight.mjs` reads `items.entries` and chair owners, so both must remain. It traces room geometry and building shells, but not props or sight boxes, so its "0 obscured" cannot detect a monitor. Milestone 3 adds a trace against each kit monitor's box. `computerRow` in `lab.ts` also serves `porter.ts`.

Two stored things depend on the old rooms.

- Baked light maps are in `public/assets/lights/<building>_<level>.webp`. `tools/lightmaps.mjs` makes them, and the game loads them without checking that they are current. Bake every floor whose furniture changes again, and keep furniture visible to that tool.
- The damage model registers each room barrier under a saved key that contains its number in the list, `room:<id>/<level>/fixture/<n>`. A layout that adds or removes a barrier moves later keys. Add new barriers last where possible, and test an old save with a damaged barrier.

## Coverage

`campus-room-registry` has no production release, so its records cannot place labs. Use the existing room code. The current counts come from the script of 24 December 2026.

| Room | Now | Final | Hardware and basis |
| --- | --- | --- | --- |
| CPH 1346 | 120 | 120 | 24 inch, tower under desk; published count |
| E2 1792 | 140 | 140 | 24 inch, tower inside the enclosure; published count |
| RCH 108 | 7 | 7 | 24 inch, tower; published count, laptop places unchanged |
| MC 3003 | 42 | 67 | 27 inch, mini PC; inferred |
| MC 3004 | 26 | 26 | 24 inch, tower; keep the 12 extra displays at six trading places |
| MC 3005 | 21 | 32 | 24 inch, mini PC; inferred |
| MC 3007 | 18 | 20 | 24 inch, tower; published count |
| MC 3008 | 32 | 32 | 24 inch, thin client; published count |
| MC 3010 | 15 | 15 | 24 inch, thin client; published count |
| MC 3018 | 18 | 17 | 24 inch, tower; published count |
| MC 3027 | 21 | 32 | 24 inch, mini PC; inferred |
| M3 2102 | 8 | 22 | 24 inch, thin client; published count |
| M3 2119 | 8 | 16 | 24 inch, thin client; published count |

The hardware types are chosen where the pages do not name them. In MC, pass the final count to `computing`. MC 3003 becomes seven rows of 10, 9, 10, 9, 10, 9 and 10, which total 67. MC 3005 and MC 3027 become four rows of eight. MC 3007 becomes two rows of ten, and MC 3018 becomes rows of nine and eight. MC gains 48 in total.

In M3 2102, join three four-person islands end to end into a bench 3 × 2.524 = 7.572 m long. Place two such benches with their centres at local x 1.45 and z 2.90 and 5.90, for 24 places, and leave out the two places nearest the door. Each bench and its chairs block a depth of 1.784 m, so the aisle between them is 3.00 − 1.784 = 1.216 m. The aisle on the door side is 1.33 m and the east end stands against the wall. The north aisle is 0.98 m. In M3 2119, place four islands at x 8.112 and 11.278 and z 2.95 and 6.45, for 16 places. The aisle between those rows is 1.716 m, and the 0.64 m gap between island ends is not a route. Every place in these two rooms has one monitor. The third existing island group near z −4.494 keeps its eight places and their two monitors each.

A layout must keep every side aisle and cross aisle at least 0.90 m wide and every existing route clear. The gap between two rows of seats is seat access, not an aisle, and some are narrow today: about 0.36 m in MC 3008, 0.26 m in MC 3010 and 0.86 m in MC 3004. Where the count does not change, that gap must not shrink. The larger layouts give about 1.21 m in MC 3003, 0.78 m in MC 3005 and 0.75 m in MC 3027. If the published or inferred count does not fit, the builder keeps the largest count that passes, and lists the shortfall in the coverage report. CPH 1346, E2 1792 and MC 3008 may not have a shortfall.

E2 1762, CPH 1325, E2 1779, E2 1783 and PSE 1302 have no lab room in the present game. Test `layoutFor` with 42, 48, 16, 12 and 11 stations, and leave the rooms to `engineering-2`, `carl-pollock-hall` and `pearl-sullivan-engineering`.

Place these printers.

- CPH 1346: local (134.55, 252.60), with its back to the front wall. The print queue confirms the room, and the position is chosen between a whiteboard and a door. Its back is 20 mm clear of the door jamb at x 134.76, and the door edge is 0.35 m from its side.
- E2 1792: local (96.47, 183.538), at the existing copier but moved so that its back meets the wall at x 96.27.
- RCH 108: test wall positions every 0.25 m clockwise from the entrance and take the first that `r.fits` accepts and that leaves every route clear. The queue confirms the room only.
- MC 3003 and MC 3008: local (−12.88, 7.62) and (−23.70, −16.73). Both printers are inferred.

Place readers at the hall doors of CPH 1346, E2 1792, RCH 108 and every MC and M3 room in the table. A reader at each door is inferred from the published access rules. Snap it to the first solid wall face on the hall side, because room bounds do not state the exact outer face.

In the last milestone, every other `display` and `workstation` entry on campus uses this kit. A script built all 346 floors of the game's 211 enterable layouts and found 2,441 workstations and 558 displays. After the changes the expected totals are 2,441 + 48 = 2,489 workstations and 558 − 32 + 38 = 564 displays. The 16 present places in M3 2102 and M3 2119 have two displays each, or 32, and the 38 new places have one each.
Ordinary offices and libraries use the 24 inch monitor. For computer type, a draw below 60 gives a tower, 60 to 84 a mini PC and 85 to 99 a thin client. This split is chosen. A `display` entry with no desk within 1.0 m keeps only the monitor.

## Art direction

The silhouette is a thin rectangular monitor on a narrow neck and a flat base. The rear has a stepped housing, vents, a port recess and two cables. The tower has a plain front with one button, two ports and side vents. The printer has a separate paper tray, a recessed output tray and a small tilted panel. Use no real maker, operating system, editor or university service mark.

Use `plastics`, `metals`, `glass`, `wood` and `fabric`. Monitor and tower plastic is near-black at `#202326`, keyboards are `#282b2e`, and printers are off-white `#d9dad5` over `#4a4d50`. These colours are chosen to agree with the existing rooms. Used pieces have fingerprints around buttons and polished home-row keys. Worn pieces add a scuffed base and dust in rear vents. Do not add stickers, broken cables or litter.

Text is part of a screen, a key, a printer panel or a room plate. Screen text has a cap height of at least 14 px in the 1,024 × 576 picture. At 0.65 m, the check camera shows the 531 mm picture about 830 px wide on a 1,920 × 1,080 view, so that text is about 11 px high.

### Budgets

| Part | L0 triangles | L1 | L2 |
| --- | --- | --- | --- |
| Monitor | 760 | 250 | 48 |
| Computer | 500 | 150 | 24 |
| Keyboard | 1,300 | 400 | 48 |
| Mouse | 240 | 80 | 20 |
| Station total | 2,800 | 880 | 140 |
| Printer with cabinet | 6,000 | 1,800 | 400 |
| Projector | 1,800 | 500 | 100 |
| Reader | 400 | 120 | 24 |

All values are chosen starting points and fall within the asset pipeline ceilings. The lab limits are also chosen. Milestone 1 must first record the old props' triangles, draws and frame time, which are not measured. In the asset files, part mass must be 0 unless the part's anchor is `free` or `breakaway`. With no reduction, 140 stations use 140 × 2,800 = 392,000 triangles. The target for a wide lab view is at most 160,000. For example, 30 L0, 60 L1 and 50 L2 stations use 143,800. Use at most 32 draws per lab, through instancing by part, material and level.

Start L1 when the station's larger projected side is below 220 px, and L2 below 70 px, both chosen. Lower these limits until the comparison check passes. If it cannot pass, keep the finer level and report the triangle overrun as a failed performance check. Never fade between levels.

The 28 pictures are layers of one 1,024 × 576 BC7 texture array. Each layer uses 589,824 bytes at one byte per pixel, or 786,432 with mipmaps. The total is 22.02 MB. The material library already makes BC7 arrays, but it has no ASTC path and falls back to plain RGBA, which takes four times the memory (88.1 MB). A device without BC7 therefore needs a new ASTC 4×4 path, which has the same size as BC7.

Textures inside a model file belong to that model alone. To share a set, the kit must load it once and bind it to each model's material slots. Hard parts share one 1,024 px three-map set at 4.194 MB. The reader and mouse share a 512 px set at 1.049 MB. The total is 22.02 + 4.19 + 1.05 = 27.26 MB, and the ceiling is 30 MB.

Review each model beside the `campus-bench` reference asset. It is not approved yet, so use the calibration bench and label the picture "Calibration only", which cannot satisfy final art approval.

## Milestones

```json
[
  {"title":"Workstation parts and one finished station","goal":"Build the monitors, computers, keyboard, mouse and desk module, register the capture controls, and replace station 046 in CPH 1346 with the old props as fallback."},
  {"title":"Screens, programs and station states","goal":"Add all 28 original pictures, the deterministic states, wake and sleep timing, occupancy, screen leases and screen light, and replace the other 119 monitors in CPH 1346 so that every one shows them."},
  {"title":"CPH 1346 complete with 120 workstations","goal":"Add the computers, keyboards, mice and cables of the other 119 stations, and prove the fit, sightlines and routes on all ten tiers, without changing the laptop places."},
  {"title":"Printers, projectors and card readers","goal":"Add working printer jobs, projector lamp and fault states, screen cases and card readers in CPH 1346 and E2 1792."},
  {"title":"Damage and the remaining computer labs","goal":"Connect every part to the damage model through fixed physics bodies that a punch can hit, add falling monitors, and finish E2 1792, RCH 108 and the listed MC and M3 labs."},
  {"title":"Campus coverage, detail levels and performance","goal":"Replace every remaining display and workstation prop on campus, prove the reduced levels are indistinguishable, and meet the triangle, draw, memory and frame-time budgets."}
]
```

## Acceptance checks

Unless a check says otherwise, use the capture harness on a 1,920 × 1,080 view, `seed` 1346, `sky` `Clear` and `when` `2026-10-20T10:00:00-04:00`, a Tuesday. Put `game`, `fonts`, `terrain`, `pose` and `computer-lab-kit/ready` in `wait`. Coordinates are world x east, height y and z south, in metres. Camera angles are yaw and pitch in radians. Yaw 0 faces north and positive pitch looks down. Player poses are x, z, yaw and pitch. The harness runs 60 ticks per second and its cameras have a 56 degree field of view.

The harness exists today, but this kit's adapter does not. Milestone 1 delivers it with controls for the detail level and for a fault in the kit's own file loader. Milestone 2 adds occupants, station state, program and frame. Milestones 4 and 5 add printer, projector, reader, power and damage controls. The harness calls only `prepare` before a take and `observe(tick)` during it, and it holds the game clock. So events at a tick are a script in `fixtures['computer-lab-kit']` that the kit's own update carries out, and each clock time needs a separate case. The harness has already moved the player and may have loaded the room when `prepare` runs, so repeated openings happen inside `prepare`, which may be asynchronous. A missing file stops the whole take, so a load fault must be made inside the kit. The occupant fixture replaces the kit's reading of `patrons` and does not move any resident. "Listed occupants" means the ten used stations of CPH 1346.

1. **Milestone 1, player view.** On level `1`, use player pose [207.959, −103.978, 2.334, 0]. This view shows the backs of the monitors. Station 046 has the new parts and the other 119 keep the old ones. The new monitor is upright, faces its seat, which is away from the player, and stands on the desk with a gap of no more than 2 mm.
2. **Milestone 1, close view and size.** Place a fixed camera at [200.261, 4.498, −96.295] with angles [−1.108, 0.291]. The adapter reports a monitor of 538 × 375 × 180 mm, within 2 mm, and a scale of 1 on all axes. Stand, base, keyboard, mouse and two cables are visible, and nothing intersects by more than 1 mm.
3. **Milestone 1, wide view.** Place a fixed camera at [210.932, 4.667, −100.038] with angles [2.034, 0.077]. Station 046 does not float, and its top is 1.130 m above its tier, within 3 mm. This is 0.755 + 0.375.
4. **Milestone 1, failed load.** Use two cases with the pose of check 1. In the first, `prepare` turns on the monitor fault in the kit's loader, disposes of the lab and opens it again. All 120 old displays remain, exactly one warning is reported, and no new keyboard or computer appears alone. `computer-lab-kit/ready` must also resolve after a fallback, or the take never starts. In the second, `prepare` does the same, clears the fault, and opens the lab once more. Station 046 then uses the new parts.
5. **Milestone 2, state counts.** Use the camera of check 10, which looks at the fronts of the monitors, with the ten listed occupants. `stations('CPH 1346')` reports 75 login, 29 asleep, 6 off and 10 in use, which total 120. The off indices and the ten programs match those listed in this spec.6. **Milestone 2, plausible content.** Use the camera of check 2 and force station 046 through all 28 pictures, one every 60 ticks. Text of 14 px cap height is legible in each still. The code files parse, the terminal names files in the code picture, sheet sums are correct, and drawing dimensions match their geometry. No real product or person is named.
7. **Milestone 2, wake and cancel.** In the fixture script, force station 046 asleep and set the player as its occupant at tick 60. It is still black at tick 149 and shows login at tick 150, because 1.5 × 60 = 90 ticks. In a second case, clear the occupant at tick 120. It stays black through tick 300.
8. **Milestone 2, player view at night.** On level `1`, use player pose [192.705, −96.922, −1.353, 0.2], on the side aisle at the rear, which sees the fronts. Set no occupants and use three cases on the same day, at 23:00, 21:44 and 22:16. At 23:00 the room reports 10 login, 104 asleep and 6 off, and light records total 10 × 19.05 = 190.5 cd, within 1 cd. At 21:44 every station still follows the day rule, and at 22:16 every station follows the night rule.
9. **Milestone 3, player view and count.** Use the pose of check 1. The adapter reports 120 stations, all with unit scale and a tower, and 40 laptop places. The existing test reports 160 seats with 0 obscured sightlines, but it does not see monitors. The trace that this milestone adds uses the same seats and nine points on the screen, with a box 0.538 m wide for each new monitor, and also reports 0. A trial of that trace in Node, with plain boxes 60 mm deep, gave 0 blocked of 160 × 9 = 1,440 rays.
10. **Milestone 3, wide view.** Place a fixed camera at [191.856, 6.367, −98.622] with angles [−1.721, 0.198]. Ten tiers are visible, with rows 0 to 3 holding 6 stations each and rows 4 to 9 holding 16. This is 4 × 6 + 6 × 16 = 120. No monitor crosses the tier behind or in front of it.
11. **Milestone 3, routes and reopening.** Run `eng-south.test.mjs`. Its aisle and door routes pass. Then, in a harness case, `prepare` opens and closes the lab ten times through `openLab`, and aborts the third and seventh openings before ready. Instance, light, timer and texture reference counts return to their values before the first opening, and no aborted model appears.
12. **Milestone 4, printer.** Place a fixed camera at [212.962, 3.667, −94.181] with angles [−1.639, 0.318]. It looks at the printer's position at [214.706, 2.067, −93.934]. The fixture script submits ten pages to it at tick 60. The first `print:page` is at 5.1 s and `print:done` at 12.705 s after the job starts, each within one tick. Ten pages remain in the tray and the supply reads 490.
13. **Milestone 4, WEEF player view.** Use player pose [156.543, −128.018, −0.645, 0.044] on level `1`. This view shows the room but not the printer, which is 12.6 m away and outside the picture. A fixed camera at [151.989, 3.667, −138.628] with angles [1.468, 0.317] shows the printer. The room has one printer and the action `Print an E2 map`. The fixture script runs that action's function at tick 60 and again at tick 120, because the player is too far away to press E. One job is accepted and the second is refused. One page is out 5.1 s after tick 60 and stays, and no floating label appears.
14. **Milestone 4, projector faults.** Place a fixed camera at [206.189, 4.900, −97.665] with angles [−1.108, −0.138], 6.3 m in front of the CPH 1346 screen. The fixture script starts the presentation at tick 60, and both CPH projectors report `on` 3.0 s later, at tick 240. Fault one, and the slide stays visible. Fault the other, and the screen is blank on the next frame. Clear one, and the same slide index returns.
15. **Milestone 4, reader.** Use a follow camera on the target `computer-lab-kit/cph-1346-reader-0`, which the adapter provides, because target names allow only lower-case letters, digits and hyphens. Give it offset [0.805, 0, −0.402] and angles [2.034, 0]. The reader is on the hall side of a solid wall, its centre is 1.05 m above the floor within 10 mm, and it does not overlap the frame. Force idle, granted, denied and dark. The lamps follow the stated colours and times, and the door still opens because no access service is bound.
16. **Milestone 4, refused job.** Force each of jammed, empty and offline and submit one page. Each submission is refused with that reason and no page moves. Set the supply to 3 and submit five pages. Three come out, the state becomes `empty` and two remain. Refill, and exactly two more come out.
17. **Milestone 5, broken screen.** With the camera of check 2, the fixture script finds screen 046 from its physics body with `surface`, then calls the damage model's `contact` with `fist`, as `solidStrike` does. This is one 20 DP hit. A Node test must also sweep the same 0.055 m sphere at the screen's body and find that part. Loss is floor(20 / 0.2) = 100, so its condition is 0, the picture is black on the next frame, and the hand receives 5 DP. The monitor stays upright because its body is sound.
18. **Milestone 5, falling monitor.** The adapter's producer sends two 50 DP tool hits to the body of station 046, each with the part's current revision. It begins to fall on the second hit and comes to rest 0.45 s, or 27 ticks, later at 78 degrees within 1 degree. It overhangs the desk by 34 mm within 5 mm. The desk and keyboard lose 0 points. Repeat with a seated body at the station. The monitor stops at contact and the body's condition and position do not change.
19. **Milestone 5, WEEF wide view.** Place a fixed camera at [156.633, 5.067, −126.863] with angles [−0.457, 0.113]. The room reports 140 stations with 92 login, 31 asleep, 5 off and 12 in use. `eng-two.test.mjs` passes with 35 clear seats at each of four screens. The monitor trace of check 9 also reports 0 blocked rays. A trial in Node gave 0 of 4 × 35 × 9 = 1,260.
20. **Milestone 5, MC player view.** Use player pose [−170.881, −227.226, 1.047, 0.136] on level `3`, in the open end of the room beside the rows, and a fixed camera at [−169.763, 10.473, −227.451] with angles [1.028, 0.196]. MC 3008 reports 32 thin clients and monitors of 538 mm width within 2 mm. With residents at 003, 009, 021 and 026 it reports 19 login, 7 asleep, 3 off and 3 in use.
21. **Milestone 5, lab coverage.** Run the coverage command. It lists all 13 rooms in the Coverage table with final counts, side and cross aisle widths, row gaps and route results. Every side and cross aisle is at least 0.90 m, and no row gap is smaller than today where the count is unchanged. CPH 1346, E2 1792 and MC 3008 match exactly. Any other shortfall names the aisle or route that caused it. The final counts add up to 546 when there is no shortfall, which is 120 + 140 + 7 + 67 + 26 + 32 + 20 + 32 + 15 + 17 + 32 + 22 + 16.
22. **Milestone 6, campus coverage.** Enumerate every building in the game's own list. Every `display` and `workstation` entry is drawn once, by the kit or by a named fallback, with no fallback in a normal load. Every kit part has a scale of 1, while the tables and chairs keep theirs. The report prints the total beside the expected 2,489 workstations and 564 displays, and explains each difference by building.
23. **Milestone 6, reduced detail.** From the cameras of checks 3, 10 and 19, and the player pose of check 1, capture forced L0 and the automatic levels at the same tick. Object coverage is identical, and no pixel differs by more than 2 of 255 in any colour channel. Repeat at one pixel either side of each level limit. No station falls back to level 0 because of a mixed batch.
24. **Milestone 6, performance on Ralph.** Outside the capture harness, use the views of checks 3 and 19 at 1,920 × 1,080. Stop the normal loop with `walk.freeze()`, then call `walk.step(1/60)` for 120 warm-up frames and 600 measured frames. Do this with the kit, with the kit hidden through the `control` of its `registerCost` entry, and with the old props. `walk.info()` directly after a frame gives triangles and calls for the whole view, and a count of textures but not their bytes. So the kit's triangles and draws are the difference between shown and hidden, and its texture bytes come from the kit's own counter. The kit uses at most 160,000 triangles and 32 draws, at most 30 MB of textures, and adds at most 1.0 ms to the 95th percentile frame time of the old props. The 1.0 ms limit is chosen as 6% of a 16.7 ms frame.
25. **Milestone 6, edge case.** Cut power to E2 1792 at tick 60. All 140 screens, the printer, four projectors and the readers are dark at tick 61, and the kit's light total is 0 cd. Restore power at tick 180. Every station whose parts work shows login, and at tick 3,780, which is 60 s later, the room again reports the counts of check 19.

## Out of scope

- Sign-in, sessions, print accounts and programs that the player controls belong to `public-computer-terminals` and `laptop-desktop-shell`.
- Access decisions, locks and the player's card action belong to `building-access-and-locks`, `building-access-panels` and `watcard`.
- Home and office electronics, their prices and theft belong to `home-electronics`. Chairs belong to the office furniture item.
- Slides, lecture screens and moving rollers belong to the existing presentation code and `lecture-hall-kit`.
- Repair work as a job belongs to `job-it-help-desk`. Room tones belong to `ambience-campus-interiors`.
- New rooms for E2 1762, CPH 1325, E2 1779, E2 1783 and PSE 1302 belong to their building items.
