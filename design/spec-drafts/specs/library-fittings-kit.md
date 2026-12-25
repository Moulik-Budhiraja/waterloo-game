# Library stacks and service fittings

## Summary

This kit replaces the repeated painted book faces in the campus libraries with real shelving, call-number end panels and separate books. Every volume has its own size, binding, title and call number, and the player can take any of them, read it, borrow it, put it back or walk out with it. The kit also supplies service counters, self-check stations, security gates, printers, return chutes, a return bin and a reshelving cart. It covers seven campus libraries and gives the museum and Pharmacy owners a configuration to place.
## References

Read on 24 December 2026. "Search extract" means only text returned by a search was read. Dates are given where a page shows one. No footage was timed.

### The libraries

- [Is there a faster way to check out books?](https://libanswers.uwaterloo.ca/UsetheLibraryandServices/faq/40281), updated 2 October 2026. It puts the Porter self-check at the end of the circulation desk nearest the elevators and the Davis one across from the circulation desk. Take both positions.
- [Printing, copying and scanning](https://uwaterloo.ca/lib/services/printing-copying-scanning), copyright 2026. Davis printers are on the main floor across from Circulation. Porter has them on the main floor and in an alcove, and the Witer centre in Optometry has printing. Prices are $0.10 for one black and white side, $0.14 double-sided, $0.45 for one colour side, $0.70 double-sided, $0.10 per copied side and $0.02 per scanned page.
- [Book return bins on campus](https://uwaterloo.ca/lib/book-return-bins-campus). It lists a chute beside the Porter entrance, a bin in the Davis Great Hall beside the north east entrance, and bins at BMH, SCH and SLC 1122.
- [Returning library materials](https://uwaterloo.ca/lib/services/returning-library-materials). Items may go back to the front desk of any campus library or into the bins.
- [Borrowing privileges](https://uwaterloo.ca/lib/services/borrowing-privileges). Most items go out for 120 days, journals for 14 days, and students may hold 500 items.
- [Fines and overdues](https://uwaterloo.ca/lib/services/fines-and-overdue). An overdue item is declared lost after 30 days and costs $125. An account is blocked at $20 owing or by one overdue recalled item.
- [Our locations](https://uwaterloo.ca/lib/about/our-locations). It gives the subjects each library holds. Take them for the call-number table.
- [Books by floor in Dana Porter](https://lib.uwaterloo.ca/web/clickable-floor-plans/dana-porter-library-floor-8), search extract. Its spans agree with those already in [porter.ts](../../src/porter.ts).
- [Navigating the stacks](https://lib.uwaterloo.ca/online_learning/sites/default/files/2023-05/Navigating%20library%20stacks%20to%20find%20call%20numbers_0.pdf), May 2023, search extract because the file now returns 404. Each shelf end carries the range it holds, and Davis ranges can continue across a walkway.

### Fittings and labels

- [Estey 90 inch double-faced shelving](https://www.gaylord.com/Storage-&-Handling-Equipment/Shelving-&-Racks/Estey-90%22H-Double-Faced-Cantilever-Steel-Shelving/p/HYB09414), search extract. Units are 36 inches wide and 90 high with 14 steel shelves, 24 inch base depth and one-piece steel end panels. Take the bay, the shelf count and the plain folded panel.
- [Bibliotheca RFID gate](https://archive.bibliotheca.com/wp-content/uploads/G-LBDA1334UK_001_RFID_gate_datasheet_LR.pdf), undated search extract. A pedestal is 73 × 680 × 1,780 mm. Take the slim tall panel, with our own branding.
- [3M 3500 detection system](https://www.pnss.com.my/3M_DetectionSystems_3500_Insert.pdf), 2012, search extract. Its detection zone runs from 0.15 to 1.82 m above the floor with a 0.914 m corridor. Take the vertical zone.
- [Kingsley EasyRoller](https://www.demco.com/kingsley-reg-easyroller-trade-indoor-return), undated search extract. The bin is 45 × 19 × 19 inches with a 3.75 × 16 inch opening.
- [Kingsley KwikDrop](https://www.demco.com/kingsley-reg-kwikdrop-trade-thruwall-return-system), undated search extract. The through-wall opening is 3⅞ × 15⅛ inches. Take the slot size.
- [Yale call-number labels](https://web.library.yale.edu/book/export/html/1614), undated. The class number, each cutter and the date go on separate lines, such as DC611, .B848, H84, 1997. Take this layout.
- [CLIR space planning](https://www.clir.org/pubs/reports/pub115/part5/), search extract. The average academic book is 0.99 inches thick, and planners leave 25 to 30 percent of a shelf empty. Take both.

### Reading and existing code

- [held-item-use](held-item-use.md) keeps this game's reading clock. So does this spec.
- [reading.ts](../../src/reading.ts), [life.ts](../../src/life.ts), [learning.ts](../../src/learning.ts), [field-guides.ts](../../src/field-guides.ts), [room.ts](../../src/room.ts) and [furniture.ts](../../src/furniture.ts) supply the current behaviour and timing.

## Player experience

I step off the elevator on Porter's seventh floor and see long rows of steel shelves with a number card on every end. I am after HF, the card says HE9999, so I go up one floor. The spines are all different. Where someone has taken a book, the next one leans into the gap.

I look at a spine and the prompt gives its title and call number. I press E. My hand goes to that book, it leaves that slot, and the gap stays. I open it, read a title page and four short passages, and close it. At the self-check I hear a beep and see the due date. The gates stay quiet as I leave.

If I skip the desk, the gates sound and flash. Nothing grabs me and no menu appears.

In a bad version every bay looks the same, no spine moves when I take "a book", or the gate ignores my bag.

## Behaviour and numbers

Values with no source beside them are chosen, and the reason follows the value.

### Ranges and bays

A script loaded every current room from the map dated 13 December 2026 and grouped touching bays into ranges:

```text
floor   ranges  bays  faces  points
LIB-1        5    41    574      35
LIB-2       13    78    996      78
LIB-3       73   435   6090     528
LIB-6       38   250   3500     300
LIB-7       36   246   3444     294
LIB-8       36   246   3444     294
LIB-9       36   246   3444     294
LIB-10      36   256   3584     304
DC-0        53   571   7994     656
DC-1        50   400   5600     500
CGR-3       25   176   2464     184
REN-1        6    36    504      44
SJ1-2       11   118   1652     136
SJ1-3        3     9     54      12
OPT-2        3    24    336      30
EC3-2        2     9    126       6
total      426  3141  43806    3695
```

"Bays" are the new bays and "points" are the current book points. "Faces" are shelf faces on both sides of every range, an upper limit where a range stands against a wall.

- **Bay width.** For a range of length L metres use n = max(1, round(L / 0.9144)) bays, each L / n wide. The divisor is the 36 inch unit. The width runs from 0.800 to 1.000 m. Stretch the shelf plates and keep the uprights rigid. Books are never stretched.
- **Height.** Full bays are 2.286 m, the 90 inch unit. Low bays are 1.07 m, chosen to match a 42 inch unit and the current 1.03 m look.
- **Shelves.** Seven levels per side in a full bay and three in a low one. The lowest plate is at 0.10 m and the pitch is 0.31 m, chosen so the top plate sits at 0.10 + 6 × 0.31 = 1.96 m and stays reachable. Plates are 0.02 m thick, which leaves 0.29 m clear.
- **Depth.** Keep each record's recorded depth. Porter's ranges are 0.440 to 0.511 m deep and the others 0.603 m. Do not deepen Porter's ranges, because that would narrow its aisles.
- **Sides.** Keep the `sides` value of each record. A one-sided range has a closed steel back.
- **Collision.** Keep each current footprint. Set the top to the visible height, 2.286 or 1.07 m.

### End panels and hanging signs

Each exposed range end gets one steel panel, 0.038 m thick (the 1.5 inch folded edge), as deep as the range and as high as the bay. Omit a panel when its face is within 0.10 m of a wall, chosen because nobody can read it there. The maximum is 426 × 2 = 852 panels.

The card holder is 0.28 m wide and 0.20 m high with its centre at 1.55 m, chosen to sit at eye height. It shows two lines, the first and last call number of the side that starts at that end, with an arrow to the correct side. Capitals are 0.032 m high. At a 75° vertical field and 900 pixel height, one metre covers 900 / (2 × tan 37.5°) = 586 pixels at one metre away. The capitals are 586 × 0.032 / 2 = 9.4 pixels high at 2 m and reach 8 pixels at 2.35 m.

Keep all zone signs and Porter's hanging floor tags. Correct a tag only if it disagrees with that floor's first and last volume.

### Call numbers

Give every range a permanent ID of building, level and a two-digit or three-digit number, such as `LIB:7:R03`. Number ranges by reading block, then across the aisles in ascending local coordinate, then along the range. Within a range fill side A then side B. Each bay reads left to right and top to bottom, as libraries do.

| Library and floor | Span |
| --- | --- |
| Porter 1, archives and rare books | Z4 to Z8999, closed collection |
| Porter 2, low shelves and reference | AE5 to Z1035 |
| Porter 3, journals and government publications | AP1 to Z1007 |
| Porter 6 | AC1 to DS549 |
| Porter 7 | DS550 to HE9999 |
| Porter 8 | HF1 to NK3999 |
| Porter 9 | NK4000 to PR6067 |
| Porter 10 | PR6068 to ZZ |
| Davis 1, books | Q1 to TX1107 |
| Davis 0, bound journals | Q1 to TX1107, serial |
| Grebel, Milton Good Library | BR1 to BX9999, then M1 to MT960 |
| Renison, Lusi Wong Library | BL1 to BQ9800, HV1 to HV9960, PL1 to PL8844 |
| St. Jerome's, level 2 then level 3 | B1 to BX9999, D1 to DG999, HQ1 to HQ2044, PN1 to PR9680 |
| Optometry, Witer centre | QP474 to QP495, then RE1 to RE992 |
| East Campus 3, teaching library | LB1025 to LB2395 |

Porter 6 to 10 come from the current code. The others are chosen from each library's stated subjects. Mark them chosen in the data.

A floor's span is a list of subclasses with whole-number widths. Let W be the total width and N the number of volumes on the floor. Each class number has 26 cutter letters × 90 two-digit cutters = 2,340 places, so K = 2,340 × W. Volume i, counted from zero in reading order, gets key k = floor((i + 0.5) × K / N). The class number is floor(k / 2,340) steps into the span, and k mod 2,340 selects the letter and digits. When K ≥ N, no two keys match, the order never goes backwards and every key stays in the span. The narrowest case is East Campus 3 with W = 2,395 − 1,025 + 1 = 1,371, K = 3,208,140 and about 126 × 26 = 3,276 volumes. The build rejects a span with K < N.

The author's surname starts with the cutter letter. The year runs from 1955 to 2026. The label prints class number, cutter and year on separate lines.

### Books

Create each volume from the 32-bit FNV-1a hash of catalogue version, range ID, side, bay, shelf and slot. The same slot always gives the same book on every computer.

- **Thickness.** t = 12 + 48 × u^2.66 mm for u from 0 to 1. The ends are 12 and 60 mm and the mean is 12 + 48 / 3.66 = 25.1 mm, the 0.99 inch average. Bound journals on Porter 3 and Davis 0 use 30 + 30 × u mm, which averages 45 mm, the 1.77 inch average.
- **Height.** 180 to 280 mm. The upper limit clears the 290 mm opening by 10 mm.
- **Cover depth.** 120 to 210 mm, limited to the shelf depth less 10 mm.
- **Mass.** Volume × 700 kg/m³, chosen as a paper density with air between pages. The average 25.1 × 235 × 160 mm book is 0.66 kg. The extremes are 0.18 and 2.47 kg.
- **Fill.** Each shelf is filled to between 55 and 89 percent of its width, mean 72 percent, so it is 28 percent empty on average. A 0.9144 m shelf holds about 0.9144 × 0.72 / 0.0251 = 26 books. The gap is at the right end on 70 percent of shelves and beside a book support on the rest.
- **Lean.** A book beside a gap of at least 20 mm leans by the angle that closes the gap, up to 12°.
- **Binding.** Choose from 40 base colours, 32 binding layouts and 3 stamping colours, which gives 40 × 32 × 3 = 3,840 finishes. Colours are weighted 60 percent cloth, 25 percent paperback and 15 percent library buckram.
- **Titles.** Combine 48 topics and 40 title patterns in each of 19 subject groups, which gives 1,920 titles per group. The groups are A, B, BL–BX, C–D, E–F, G, H, J, K, L, M, N, P, Q, R, S, T, U–V and Z. All topics, names and publishers are invented and checked against the repository's list of real brands.
- **No repeats.** Compare each volume with the previous 364 on its side, which is two bays × 7 shelves × 26 books. If its finish or title matches any of them, step to the next one until neither matches. With 3,840 finishes and 1,920 titles, both above 364, a free one always exists.
- **Sets.** One volume in 40 starts a set of 3 to 8 matching volumes numbered on the spine. Sets are the only allowed exception to the repeat rule, and their call numbers still rise.

Spine labels are 25 × 38 mm, the Library of Congress 1 × 1.5 inch size, with the bottom edge 20 mm above the shelf. On a spine thinner than 27 mm, turn the label 90° so it still fits. Within 6 m draw the actual label and title characters. Past 6 m a 4 mm capital covers 586 × 0.004 / 6 = 0.39 pixels, so replace the characters with their average ink colour.

### Choosing and taking a book

Keep the current interaction points, their 1.13 m radius, the 0.79 m floor tolerance and the line-of-sight test. When a point wins, cast the centre of the view onto that shelf side and choose the volume in the slot it hits. If the view misses the side or hits a gap, choose the nearest volume to 1.35 m above the floor in front of the player. The prompt reads the title and call number, then "Take". [Interaction-arbitration](interaction-arbitration.md) still decides whether the point wins, with priority 130 and an aim height of 1.298 m. The ray only chooses the volume. The two short shelves behind the Grebel Circulation counter have no points today and stay for staff.

Today `openBook` opens a guide at once, the book grows in the hand between 0.08 and 0.418 s, and nothing leaves the shelf. The reach, reservation and commit below are new. Return `'pending'` from the offer's `begin` and report contact, commit, miss or cancel to the resolver.

| Time from E down | Take |
| ---: | --- |
| 0 | Check the point, slot, hand and revision again. Reserve the volume. Start the reach. |
| 0.08 s | Fingers start to move the top of the spine. |
| 0.25 s | Commit. The volume leaves the shelf and its slot empties. This is the midpoint of the current 0.08 to 0.418 s lift. |
| 0.418 s | The book is in the hand. |
| 0.45 s | The book is open at its title page. |
| 0.765 s | The first page input is accepted. `candidates` in [life.ts](../../src/life.ts) refuses input for 0.765 s after opening as well as after a turn. |

- **Hold and release.** Holding, releasing and key repeats do nothing.
- **Cancel.** Moving, being hit, a map opening or losing the point before 0.25 s returns the hand and leaves the book where it was. At 0.25 s and later the player has the book and movement closes it.
- **Buffered input.** Keep one E or click made from 0.60 s and use it at 0.765 s, chosen to forgive an early press. Drop earlier ones. This applies only after a take. Page turns buffer nothing, as today.
- **Miss.** If the volume went first, show "Not on the shelf" and keep the hand free.
- **Recovery.** Neighbours settle into their lean over 0.20 s after commit, chosen to be seen without waiting.

For shelves below 0.45 m or above 1.95 m keep the hand at that limit and move the book the remaining distance between 0.08 and 0.25 s. The lowest shelf needs 0.45 − 0.10 = 0.35 m of travel and the top shelf 0.01 m. The grips service has closed and open book holds but no crouch or stretch pose. Use one when it exists.

### Reading

Each volume has three spreads. The first has the title, author, invented publisher, year, call number, library stamp and due-date slip. The other two have four passages of 60 to 90 words. Write six original passages for each of the 19 groups, 114 in all. A volume uses an ordered choice of four of its group's six, so there are 6 × 5 × 4 × 3 = 360 arrangements, and its own title and author appear in the page headings.

Keep the current page turn of 0.756 s with input ignored for 0.765 s, the 113 Hz page cue, the seated view and the rule that movement closes the book. E advances one spread and then closes, as it does now. Left click does nothing with a book in hand today, because the equipment source in [main.ts](../../src/main.ts) offers nothing while `life.reading` is set. Add one `primary` offer that does the same as E. When [held-item-use](held-item-use.md) is built, give it this action and remove the offer. The nine field guides remain complete volumes with their own pages. Each legacy point's guide is placed in the slot nearest 1.35 m high in the first bay of that floor, with a normal call number.

### Borrowing, returning and leaving

At a self-check, holding one unborrowed volume from a circulating collection:

| Time from E down | Self-check |
| ---: | --- |
| 0 | Reserve the station. Move the book to the pad. |
| 0.35 s | The book touches the pad and the scan light comes on. |
| 0.80 s | The screen shows the title and the due date. |
| 1.20 s | Commit the loan. One 1,200 Hz beep of 0.12 s plays and the slip prints. |
| 1.60 s | The book is back in the hand and the station is free. |

These times are chosen so the title can be read before the beep. Cancelling before 1.20 s leaves the book unborrowed. After that the loan stands. A second E before 1.60 s is ignored.

The due date is the loan date plus 120 days, or 14 for a journal. A loan on 6 October 2026 is due on 3 February 2027. Refuse the loan with a reason on the screen at 500 items, at $20.00 or more owing, with one overdue recalled item, or for a closed collection. At $19.99 and 499 items the loan succeeds. A staffed desk commits the same loan at 1.20 s after the clerk receives the book. Until [business-hours-and-staffing](business-hours-and-staffing.md) is built and reports a clerk, the desk accepts returns and sends borrowers to the self-check. The current counter figures are painted patrons.

A volume can be returned in four ways:

- At any service desk or return slot, in any of these libraries. The hand reaches the slot at 0.35 s and the loan closes at 0.50 s, when the book passes the flap.
- At its own slot, within 1.13 m. It goes back at 0.25 s and the slot fills again. A loan is not closed by reshelving, because no one has scanned it.
- At any other library shelf, through the current "Return book" offer once the held book is closed. The book lies flat on that shelf's edge and staff collect it.
- By staff. A collected or returned volume rides the reshelving cart and is back in its slot after 60 game minutes, chosen so a player can notice it.

A volume is taken without permission when its holder crosses the library outline outward with no loan for it. Store one closed outline per floor in the data, marked chosen until surveyed. Porter's outline is the building wall, closed inside the entrance along the gate line z = 12.932 between the hall walls near x = ±4. At Davis the library is only part of the building: use the wall of the stack area, close it along the gate line z = −32.691, and mark every stair and lift as inside or outside. Rooms without a separate library door use their whole room.

Porter 2 and Davis 1 have gates. The other libraries have none in the current rooms, so leaving there changes the record and makes no sound. A person can walk round the row at Porter x = ±3.5 and on both sides at Davis. Keep those ways clear. Going round makes no sound but still counts as leaving.

The kit reports what happened and who had the book. It does not fine, arrest or stop anyone. After 30 days overdue, `library-services` declares a borrowed item lost at $125.

### Security gates

Keep the current pedestal centres. Porter has seven, 1.004 m apart, for six lanes. Davis has four, 2.091 m apart, for three lanes. A pedestal is 0.073 m wide, 0.680 m deep and 1.780 m high. The clear lane is 1.004 − 0.073 = 0.931 m at Porter, above the 0.914 m corridor, and 2.091 − 0.073 = 2.018 m at Davis.

Porter's current posts block 0.108 × 0.463 m up to 1.121 m. Davis's four have no collision at all, so add the new footprint to each.

On every feature update, sweep the previous and current centre of every displaced volume against the plane through each lane, from 0.15 to 1.82 m above the floor. Volumes on shelves are never tested. The sweep is needed because a live frame can last up to 0.084 s. Count a gate crossing when the path passes between two pedestals. Drop the previous position after a teleport, a map trip or a change of level, so those never cross a gate. Include volumes in the hand, pack, cart and in flight. A stowed volume uses its holder's chest height, 1.2 m. An unborrowed volume triggers the gate in both directions, because the tag has no direction. Only an outward crossing of the outline marks the book as taken out. Several volumes crossing in one update make one alarm and list every volume.

The alarm starts in the same update. It is six pulses of 0.25 s on and 0.17 s off, which is 6 × 0.42 = 2.52 s. The panel light goes from green to red for the same time. Another crossing by the same volume within 5 s does not restart it. All four values are chosen to be heard across the entrance.

[alarm-and-security-hardware](alarm-and-security-hardware.md), not built, also plans to replace these eleven posts, add Davis blockers and beep. If it comes first, keep its row IDs, supply the posts through its `provide` input `gate-posts`, and hold its `gates` scope at both libraries so that only this alarm sounds. Otherwise it adopts these posts.

### Printers

Place multifunction printers of 0.62 × 0.68 × 1.15 m, chosen as an ordinary floor-standing size. E at the panel offers a copy or a waiting job at the listed prices. [Economy](economy.md) is built but has no printing prices, so milestone 2 adds five rows in cents: 10, 14, 45, 70 and 2. Take a `quote`, then call `settle` once with this kit as producer at commit, 0.80 s after confirmation. A repeated serial returns `duplicate` and charges nothing. Show a shortfall on the panel and print nothing. One sheet lands every 2 s, chosen as 30 pages per minute, so three sheets finish 0.80 + 3 × 2 = 6.8 s after confirmation. Cancel before 0.80 s costs nothing. Keep the existing map prints in Optometry and St. Jerome's as a menu choice.

## States and edge cases

### One volume

| State | Shown | Next |
| --- | --- | --- |
| Shelved | In its slot | Reserved |
| Reserved | In its slot, hand moving | Held at 0.25 s, or shelved |
| Held, no loan | In the hand | Stowed, loose, loaned, shelved, returned |
| Held, on loan | In the hand with a due date | Stowed, loose, shelved, returned |
| Stowed | In a bag, still read by gates | Held |
| Loose | On the floor, table or a shelf edge | Held, collected |
| Collected | On the cart | Shelved after 60 game minutes |
| Lost | Slot stays empty | Shelved if the item comes back |

A loan flag, an outward-crossing flag and a holder stay with the volume in every state. One unit has one place. A volume is never both on the shelf and in a hand.

### Interruptions

- **Two actors.** The first reservation wins. If two arrive in one update, the lower permanent actor ID wins. Collect requests during the update and settle them at its end. Only the player takes books today, so residents are a later caller of `take`.
- **Holding food or another item.** Show the shelf prompt with the reason "Hands full" and refuse. This is new: today the shelf offers nothing while food is held.
- **Leaving the room.** A reservation is dropped. A committed volume travels with its holder. Today `walk.go` and map travel call `life.reset()`, which drops the held guide, so keep a volume's record and put the volume back in the hand after travel.
- **Fall or knockdown.** After commit the book drops as one rigid body from the hand.
- **Save and reload.** Save only volumes that are out of place. The held book is not saved at all today. Reopen with it in the hand and closed. A reload during a self-check before 1.20 s has no loan, and one after it has exactly one.
- **Clock moved back.** Do not lengthen or cancel a loan.
- **Record limit.** Save up to 700 records, 500 loans plus 200 others. At the limit return the oldest loose volume that nobody holds to its shelf.
- **No power.** The self-check, printers and gate lights go dark, and the gates make no sound. Outward crossings are still recorded. Shelves, desks and chutes work. No service reports power yet, so power is always on outside the test control.
- **Closed library.** [building-access-hours](building-access-hours.md) will decide entry. Until it is built the libraries never close. Return chutes keep working.
- **Late or failed load.** Keep the old stacks, their collision and their "Take a book" points until the complete floor is ready. Swap in one frame: hide the old instanced meshes, show the new ones and change the top of each matching barrier in place, because the collision grid has no removal. A failure keeps the old floor and retries once when the player next enters that level. Entering is a change of `rooms.active`, because Porter and Davis build every storey at once and do not load again between floors. A download that finishes after the building unloads is discarded.
- **Failure at startup.** An error thrown or rejected from `setup` stops every feature and the game does not start. So `setup` never awaits a model. It starts the downloads, catches each failure per floor and logs it. An error thrown from `update` removes this kit and everything that requires it until reload, so catch errors per floor there too and return that floor to its old stacks.
- **Late load with a book in hand.** Convert a legacy guide to its volume without opening, closing or duplicating it.

### Contact with walls, glass, doors and floors

Shelves block sight and movement through their full footprint, even with books taken. The pick ray stops at the first wall, pane or panel, so a book cannot be taken through glass or from the far side of a range. Books use the room's floor height, never the outside ground.

No end panel may cover a door, call button, exit sign, accessible route or outlet. Leave at least the current aisle clear. In a 1 m aisle use the existing indoor camera shortening and never hide a range.

### Collisions

- **Person and shelf.** The person stops at the footprint. The range is bolted down.
- **Person and gate.** The person stops at the 0.073 × 0.680 m footprint and can slide along it.
- **Thrown object and shelf.** The object bounces by its own material. If the impulse on a shelf face is 6 N·s or more, chosen as a hard throw of a 0.66 kg book at 9 m/s, the two nearest volumes to the hit fall forward as loose bodies. At 5.9 N·s nothing falls. Read the impulse from the physics service's `impact` event. Limit this to two volumes per hit and 12 loose per room. Only food and drink can be thrown today, at 5 m/s ahead for heavy items and 9 m/s for light ones. Milestone 2 registers a volume as a body with its own mass and box, and adds a book throw at 9 m/s.
- **Falling book and person.** The book glances off and lands. The person receives the impulse through [physics-and-ragdoll](physics-and-ragdoll.md), with no damage below that owner's threshold.
- **Cart and shelf or person.** `push-wheeled-things` will own the cart's motion. Until it is built the cart is a fixed, solid fitting. When it moves, books on it stay in place below 3 m/s², chosen as a firm stop.
- **Broken parts.** Gate panels, scan glass, screens, card holders and paper trays are separate parts. [breakage-and-debris](breakage-and-debris.md) will decide when they break. Until it is built only the `setPart` test control breaks one. A broken gate detects nothing in its two lanes.

## Interfaces

Put runtime code in `src/things/library-fittings-kit/`, recipes and checks in `tools/things/library-fittings-kit/` and exports in `public/assets/things/library-fittings-kit/`. Under the [feature-modules](feature-modules.md) contract, `thing.ts` exports a default `Thing` with `id`, `requires`, `version` 1, `accepts` and `setup`, which returns `service`, `update`, `save` and `teardown`.

### Service

Version 1:

| Call | Result |
| --- | --- |
| `catalogue(library, level)` | Ranges, spans and volume count for one floor |
| `volume(id)` | Title, author, call number, size, mass, state, holder and due date |
| `find(query)` | Volume IDs by call number, title or subject, in call-number order |
| `pick(actor, ray)` | The volume or gap that the ray reaches, or the reason it reached none |
| `take`, `shelve`, `loan`, `giveBack`, `collect`, `cancel` | Accepted record or a refusal reason |
| `attachLibrary(room, records, signal)` | Fits one level and resolves when the whole level is ready |
| `aisles(room)` and `stations(room)` | Clear aisle outlines, and desk, printer, slot and self-check approaches |
| `subscribe(filter, listener)` | Later events and an unsubscribe function |

Every changing call carries a request ID and the expected record revision. Repeating a request ID returns the first result and changes nothing. A stale revision is refused. An unknown volume, library, level, event kind or action throws an error that names it.

The events are reserved, taken, shelved, loaned, returned, collected, fell, crossed, alarm and unavailable. Queue them and deliver them after the commit. A listener that throws is removed and logged, and the others still run. Each has the volume, actor, room, position, time and revision. A theft at a powered gate sends them in the order reserved, taken, crossed, alarm. A crossing at an unpowered gate or in a library with no gate sends no alarm.

### Dependencies and fallbacks

These services are built, so list the ones used in `requires`. A missing ID there stops the whole game, so never list an unbuilt one.

- [asset-pipeline](asset-pipeline.md) builds and loads the models. Every recipe needs three levels. The bay and the shelf book repeat L1 as L2.
- [material-library](material-library.md) has the families metals, wood, fabric and plastics, but no steel, laminate or paper, and `describe` throws for those names. Register painted steel from metals, laminate and paper from plastics, and book binding from fabric with `registerFinish`. Then use `describe` and `bind`.
- [inventory-and-ownership](inventory-and-ownership.md) holds displaced volumes and keeps the library as owner. It rebuilds its whole graph and saves its whole journal on every commit, so never register the shelved catalogue. Create a unit with an `issue` change when a volume leaves its slot, and `retire` it when the volume is shelved again. A retired ID cannot return, so each take uses the next issue number. The take is never the `take` change, because that records a theft. The player's worn pack already exists and holds 12 items or 10 kg, so an average 0.66 kg book fits. Measure journal growth over 100 takes before milestone 2.
- [held-props-and-grips](held-props-and-grips.md) supplies the closed and open `books` grips.
- [localized-text-system](localized-text-system.md) supplies prompts and screens in English and Canadian French. Book text is in English.
- [audio-system](audio-system.md) plays the beep and, until `alarms-and-security-sounds` is built, a 2,000 Hz gate tone, chosen to differ from the 1,200 Hz self-check beep.
- [perception](perception.md) does not listen to other features. This kit must call its `emit` for the crossing and the alarm. For sight send the holder's torso and face and the book as points. For sound send a numeric range `R` of 32 m, chosen to match a shout, because an unknown kind without a range is invalid. Sight reaches 40 m within 55° to each side and needs light and a clear line. Hearing an alarm tells a resident neither who holds a book nor which book. Nobody reacts yet, and gossip cannot carry this story.
- [economy](economy.md) charges for prints.

These are not built:

- [study-space-kit](study-space-kit.md) will read aisles, quiet boundaries and power points from this kit. Both kits need the room records before `Room.render` empties them. The existing `rendered` callbacks in [interiors.ts](../../src/interiors.ts) run too late. Milestone 1 adds one `built` callback list to `Interiors.load`, between `buildInterior` and `render`, which both kits use. It must not consume a random draw, so the rest of the room stays the same.
- `library-services` will own accounts, fees and recalls. Until then this kit saves the loan and its due date, treats every account as clear and charges nothing.
- `shoplifting-and-loss-prevention` and `campus-special-constables` will subscribe to crossed and alarm, and decide who acts.

### Existing game

Replace these after adoption:

- In [porter.ts](../../src/porter.ts), the shelves drawn through `shelving`, `stacks`, `main`, `lower`, `readingFloor` and `service`.
- The shelf calls in the Davis, Grebel, Renison, St. Jerome's, Optometry and East Campus 3 rooms.
- The gates in Porter and the Davis atrium.
- The body of `desk` in [library.ts](../../src/library.ts), Porter's curved counter and the college `staffCounter` bodies. Keep their signs, chairs, displays and patrons.
- The `copier` body in Optometry and St. Jerome's only.

Keep these:

- The `stack` and `lowStack` builders. Forty-eight full and 21 low bays outside these libraries still use them, in Grebel 1 and 2, MC, Village 1, the Perimeter Institute, LK Apartments, E3 and United College.
- The `market` racks and every shop shelf.
- The `bookcase` points and `book` field from [field-guides.ts](../../src/field-guides.ts). Add an optional volume ID to `Reading`, and replace the direct `guides[id]` lookups with a function that accepts a guide or a volume. They are in `paper` and `PocketBook.draw` in [reading.ts](../../src/reading.ts) and in `collect` and `execute` in [life.ts](../../src/life.ts).
- [life.ts](../../src/life.ts) as the owner of E. Send only its shelf offer through `pick`.
- [learning.ts](../../src/learning.ts) as the owner of the Davis copy of guide 5. Its loan lasts 1,440 game minutes, one day, and stays that way. `circulate(term)` is a switch: called again while the player has the copy, it returns it. So `loan` calls it only when the player does not have the copy, and creates no second due date. With a term under way, the course offer replaces every shelf offer in Davis today, and every shelf anywhere offers the return while the player has the copy. Limit both to the slot that holds the course copy and to service desks, or no Davis volume could be taken.
- The Porter self-check model, its three states, `installSelfCheck` and `clearPorterDesk`. Reuse the model at Davis.

Milestones 1 and 2 delete no old shelf code. Milestone 3 removes it once every floor has passed. Change existing tests only where they name a replaced instance. In `tests/` these are `porter`, `porter-hand`, `self-check`, `davis`, `davis-contact`, `west-grebel` with its 184 points, `west-jerome`, `west-renison`, `optometry`, `ec-three`, `rooms`, `interaction-arbitration`, `feature-modules` and `learning`, each ending in `.test.mjs`.

### Tools and saving

Also use [campus-room-registry](campus-room-registry.md), [sign-face-generator](sign-face-generator.md) and [world-streaming](world-streaming.md), all built.

[save-state](save-state.md) stores the slice under `waterloo.thing.1.library-fittings-kit` as `{"version":1,"data":…}`. Allow 80 bytes a record, a chosen limit, so 700 records take 700 × 80 = 56,000 bytes, plus at most 200 for the wrapper. The catalogue is never saved, because the hash rebuilds it. Leave `waterloo.city.1` unchanged.

Nothing is saved until this kit calls `ctx.checkpoint()`, the page hides or the game flushes. Call it after every commit. Inventory saves separately, so a crash can leave one saved without the other. On load inventory decides where a volume is and this kit decides its loan. Create a missing record from the unit, and return a volume with a record but no unit to its slot, keeping its loan. `accepts` must check every field, because a rejected row is protected and never overwritten.

### Users

- `dana-porter-library`, `davis-centre`, `conrad-grebel`, `renison`, `st-jeromes-academic`, `optometry-building` and `east-campus-3` call `attachLibrary`.
- `earth-sciences-chemistry` places the museum case.
- `school-of-pharmacy` configures its library in room PHR 0013 with the span RM1 to RS441.
- `job-library-assistant` uses find, collect and shelve.
- `library-catalogue-site` and `public-computer-terminals` use find and volume.
- `push-wheeled-things` moves the cart.
- `mailboxes-and-parcel-lockers` places return bins at BMH, SCH and SLC.
- `books-media-and-paper` and `little-free-libraries` reuse the book models.

## Coverage

The kit covers all 16 floors in the table above: 426 ranges, 3,141 bays and 43,806 shelf faces. At 26 volumes a shelf that is 43,806 × 26 = 1,138,956 volumes. The build reports the exact count.

Positions below are local to their building and level, as (right, back) in metres. A script tested 49 points of each new footprint against the current room collision. None was blocked, and the smallest clearance was 0.49 m at the Porter chute. Chosen positions are not surveyed.

| Fitting | Placement |
| --- | --- |
| Service desks | Seven existing desks: Porter Help Desk, Porter Special Collections, Davis Library Services, Grebel Circulation, Renison Library, St. Jerome's Welcome and Optometry Reference |
| Porter self-check | Existing position |
| Davis self-checks | Two on Davis 1 at (24.0, −20.5) and (25.3, −20.5), chosen to stand across from the desk at (25.721, −15.182) |
| Gates | Seven pedestals on Porter 2 and four on Davis 1, at the existing positions |
| Davis printers | Davis 1 at (27.1, −20.5) and (28.6, −20.5), chosen to stand across from Circulation |
| Porter printer | Porter 2 at (6.4, 11.0), chosen as clear floor on the main level. The alcove printer waits for a surveyed position |
| Other printers | One each in Optometry and St. Jerome's, at the existing copiers |
| Porter return chute | Porter 2 at (3.3, 17.4), chosen to stand beside the doors at (±1.5, 18.05) |
| Davis return bin | Davis 1 at (63.0, −57.5), chosen to stand beside the door at (65.31, −59.58) |
| Desk slots | One in every service desk |
| Carts | One beside each service desk, seven in all |
| Museum | One locked, glazed one-bay reference case. The current museum rooms have no bookshelves, so `earth-sciences-chemistry` places it |

Leave the three unnamed box machines on Porter 3, near (4.6 to 6.5, 2.5), as they are.

The build lists every current stack, gate, desk and copier in these libraries as adopted, kept or missing. One missing record fails the build.

## Art direction

The shelves are institutional steel used for decades, and the books supply the colour. Keep the shelf steel at the current warm grey-brown `#887158` with a satin finish. By the material library's wear shares, 20 percent is nearly new, 65 percent has light rubs on the front edges and 15 percent has chips and scratches near the floor.

Book colours are mostly dark green, navy, maroon, brown, black and grey. Keep strong colours below 10 percent of volumes, chosen so no spine dominates an aisle. Do not copy a real cover, publisher mark or equipment brand. Follow [direction.md](../direction.md) for materials, and pass the asset pipeline's bench review before adoption. Also use the `referenceReady` comparison in [art-reference-set](art-reference-set.md) if it is built by then.

### Models

| Model | Size in metres |
| --- | --- |
| Bay | 0.914 wide, recorded depth, 2.286 or 1.07 high |
| End panel | Range depth × 2.286 or 1.07 high × 0.038 thick |
| Shelf book | One model scaled to each volume, with a curved or flat spine |
| Hand book | Opens, with separate covers, page block and three spreads |
| Counter modules | 1.20 wide and 1.10 high. Porter keeps its curve and 1.121 top |
| Davis self-check stand | 0.90 × 0.60 × 0.76 high |
| Gate pedestal | 0.073 × 0.680 × 1.780 high |
| Printer | 0.62 × 0.68 × 1.15 high |
| Return bin | 0.483 × 0.483 × 1.143 high, slot 0.095 × 0.384 |
| Reshelving cart | 0.91 × 0.46 × 1.07 high, two sloped shelves a side |
| Museum case | 0.914 × 0.40 × 2.00 high |

### Detail and memory

A shelf book has 60 triangles at full detail (L0), used within 3 m, and 10 at reduced detail (L1). Both sides of a bay hold 14 shelves of 26 books.

```text
bay L0  14 × 26 × 60 = 21,840 books + 2,000 steel = 23,840   limit 32,000
bay L1  14 × 26 × 10 =  3,640 books +   300 steel =  3,940   limit  8,000
```

L2 repeats L1, because a painted flat bay is the fault this kit removes. These triangle counts, switch distances and limits are calculated or chosen, and nothing has been timed. Submit only the side of a range that faces the camera. The worst view found is on Davis 0, where 368 current bays fall in the field before anything is hidden. They become 368 × 1.2 / 0.9144 = 483 new bays, with 16 of them within 3 m:

```text
books at L1       483 × 7 × 26 × 10            =   879,060
extra at L0        16 × 7 × 26 × (60 − 10)     =   145,600
steel             483 × 300 + 16 × (2,000 − 300) = 172,100
total                                             1,196,760   ceiling 1,200,000
```

If L1 fails the comparison at 3 m, move the switch to 6 m, where 61 bays are near. That gives 879,060 + 61 × 7 × 26 × 50 + 144,900 + 61 × 1,700 = 1,682,760, with a ceiling of 1,700,000.

Porter and Davis build every storey at once, and Davis 0 and 1 are drawn together. The ceilings cover every level drawn, so submit a bay on another level only when a floor opening can show it.

[performance-budget](performance-budget.md) gives a new item only 100,000 triangles, 32 calls, 32 MiB and 1 ms on the laptop until a larger share is recorded. This kit needs more triangles. Before adoption, measure the old shelves at E with `registerCost` and record a versioned ledger entry whose combined case stays within the whole-frame limit of 5,000,000 triangles. The phone limit is 4,000,000 triangles for the frame, and its share must be measured the same way. If it does not fit there, skip bays that nearer ranges hide completely. Never use painted bays.

- **Draw calls.** At most 14 in the colour pass: 2 for books, 4 for steel and panels and 8 for the fittings.
- **Volume data.** 48 bytes a volume, built only for the player's level and any other level being drawn. The largest pair is Davis 0 and 1, with (7,994 + 5,600) × 26 = 353,444 volumes, which take 353,444 × 48 = 16.97 MB. Label characters for 61 near bays on the player's level take 61 × 14 × 26 × 64 = 1.42 MB.
- **Textures.** 6.82 MB, including one 1,024 pixel binding atlas of 4 × 8 cells, each 256 × 128. The total is 16.97 + 1.42 + 6.82 = 25.21 MB, with a ceiling of 32 MB.
- **Fittings.** Each has at most 8,000 triangles at L0, 2,000 at L1 and 500 at L2. The hand book has 2,000.
- **Download.** All kit GLB files together are at most 3 MB.
- **Shadows.** A bay casts one simple shadow. Separate books cast none.

L1 is allowed at a distance only when it covers exactly the same pixels as L0 there and no colour channel differs by more than 2 out of 255. Otherwise keep L0.

## Milestones

```json
[
  {
    "title": "Fill Porter's seventh floor with real books",
    "goal": "Build the bay, end panel, book models and catalogue, and adopt all 36 ranges on Porter 7. Add the capture before rooms render, the inventory units, the saving and the test adapter. The player can take any volume, read it, put it back and save, and the old floor stays until the new one is ready. Every other library keeps its field guides."
  },
  {
    "title": "Borrow, return and walk out at Porter and Davis",
    "goal": "Add desks, self-checks, gates, printers, return slots and carts on Porter 2 and Davis 1, and adopt the ranges on those two floors. Add library outlines, loans, refusals, print prices, theft alarms, power loss, thrown and falling books and their events."
  },
  {
    "title": "Finish every library and prove the cost",
    "goal": "Adopt the other 13 floors, supply the museum case and the Pharmacy configuration, remove the replaced shelf code, and pass the existing library tests and the detail, memory and frame-time checks."
  }
]
```

## Acceptance checks

These poses and numbers come from the code, the current room data and scripts. None of these checks has been run. Nothing this kit supplies exists before its milestone.

**Setup.** Milestone 1 supplies `tools/things/library-fittings-kit/check.mjs` with `--case N --out DIR`, writing outside the source. It drives the [capture harness](capture-harness.md) on the local game with `?qa`, in headless Chrome with a new profile, muted, at 1440 by 900 pixels and scale 1. Set the case's `when` to `2026-10-06T13:00:00-04:00`, a Tuesday, its `seed` to 37 and its `sky` to Clear. The harness reads the minute, 13 × 60 = 780, from the local time in that string.
Milestone 1 registers the adapter with `registerCapture('library-fittings-kit', …)`, and a case names it in `fixtures` with `{"case": N}`. Beside the harness's prepare, ready, target, observe and dispose, a `?qa` object offers `inspect`, `act`, `forceLevel`, `failLoad`, `retry`, `setPart`, `setPower`, `setAccount`, `setHand`, `setMinute`, `snapshot` and `restore`. `setMinute` moves the game minute that the kit reads, because `walk.clockQA` runs a separate clock. An unknown case or part throws. It hides unrelated people, turns power on, and starts with zero loans, zero dollars owing and an empty hand.

Run in this order, because `walk.go` resets the hand and the room:

1. Wait for `body.ready` and `walk.things.ready`. Call `walk.freeze()` and await `walk.streaming.drain()`.
2. Await `walk.go` to the first door of the layout in `walk.plan.layouts` whose `b.ref` is `LIB` or `DC`. Call `walk.rooms.load(layout, level)` and `walk.rooms.enter(room)`, and await `room.ready` and the kit's ready event.
3. Teleport to the start, call `walk.chase.place(yaw, pitch)`, then `walk.update(0, true)`. That call never runs feature updates, so advance one step of 1/60 s, then place the hand and account state.
4. Render. Test time starts at 0 here. Advance only through the harness, at 60 steps a second. Allow one step, 0.017 s, on every time.

World positions are (east, height, south) in metres and angles are radians. Normal views use the player's own camera at pitch 0.22 unless a check says otherwise. Its field indoors is about 68° and reaches 75° when the arm is 1.7 m or shorter. Wide and edge views use an independent camera with a 75° vertical field, set after the last update and before render. The harness's own fixed cameras use 56°, so do not use them here.

| Pose | Player start | Yaw | Wide camera and target |
| --- | --- | ---: | --- |
| A, Porter 7 aisle | (−19.164, 25.659, 18.322) | 0.46342 | (−21.401, 27.859, 19.439) to (−16.213, 26.859, 16.847) |
| B, Porter 2 gates | (−15.433, 6.788, 41.890) | 3.60501 | (−14.987, 9.188, 37.195) to (−15.913, 7.688, 43.170) |
| C, Davis 1 self-check | (−5.502, 3.965, −286.552) | 0.46342 | (−0.583, 6.365, −286.998) to (−5.099, 4.865, −287.983) |
| D, Davis 1 gates | (−8.301, 3.965, −298.110) | 0.46342 | (−12.030, 6.365, −291.786) to (−9.480, 4.865, −299.433) |
| E, Davis 0 stacks | (−24.195, 0.040, −270.281) | 4.65221 | the player's own camera |

A is 0.50 m from the face of the range in front, with five book points in reach. In B the player is at local (0.502, 12), in the middle of a lane, 0.93 m before the gate line. In D the player is at (26.65, −31), 1.69 m before it. D stands to one side of its lane because a fixed table 0.92 m high fills x 24.36 to 26.09 in front of the lane's middle. Both face outward. The edge camera for A stands at (−22.406, 27.259, 16.979) and looks at (−20.931, 27.209, 18.366), the end of a range.

1. **Milestone 1, normal and wide views.** At A save the player view and the wide view. Every visible spine is a separate book, with gaps and leaning books, and no bay repeats. Run the inventory and expect 36 ranges, 246 bays and 246 × 14 = 3,444 shelf faces. The volume count must be within 5 percent of 3,444 × 26 = 89,544, and equal in two clean builds. No finish or title may match any of the previous 364 volumes on its side unless both belong to one set. Call numbers must never go backwards, must be unique, and must stay from DS550 to HE9999.

2. **Milestone 1, edge view.** From the edge camera the end card shows two lines and an arrow, and its first and last call numbers equal those of the volumes on that side. Move the camera to 2 m from the card, square to it. Its capitals measure 9.4 pixels high, within 1 pixel. No panel is within 0.10 m of a wall or covers a door, sign or outlet.

3. **Milestone 1, take and read.** At A record the volume that `pick` names. Press E at 1.00 s and release at 1.05 s. The volume is on the shelf at 1.22 s and gone from its slot at 1.25 s (1.00 + 0.25). It is in the hand at 1.418 s and open at 1.45 s. Press E at 1.50 s and expect no page turn, because input starts at 1.00 + 0.765 = 1.765 s and buffering at 1.60 s. Press E at 2.50 s for spread two and again at 3.20 s. The second press is ignored because 3.20 − 2.50 = 0.70 s is less than 0.765 s, and turns buffer nothing. The page headings carry the title from the prompt. Close the book, press E at its slot, and expect the same volume back 0.25 s later. Repeat the take, and move backward from 1.10 s to 1.30 s. It is cancelled and the slot stays full. Repeat with food in the hand and expect "Hands full" and no change.

4. **Milestone 1, two actors, failure and saving.** At A use the adapter's `act` to send `take` for one volume from the player and from actor ID 2 in the same step. The lower actor ID gets it and the other gets "Not on the shelf". Take another volume as the player and wait for the save. Load the page again in the same browser profile, without a fixture that clears saved data. Exactly one copy exists, the slot is empty and the book is in the hand, closed. On a new page use `failLoad` on Porter 7 before entering. The game still starts, `walk.things.ready` is true, and the old stacks, their collision and all 294 points remain. Enter Porter 6 and then Porter 7 again, and the new floor appears in one frame with no frame showing both or neither. In another new page hold the old field guide while the kit loads. It becomes one volume with the same text and stays open at the same page.

5. **Milestone 2, borrow.** At C hold one circulating volume and save the player and wide views. Press E at 1.00 s. The scan light comes on at 1.35 s, the title shows at 1.80 s and the loan commits at 2.20 s with one beep. The book returns to the hand at 2.60 s. The due date is 3 February 2027, which is 6 October 2026 plus 120 days. Cancel at 2.15 s in a repeat and expect no loan. Use `setAccount` for the rest, because no account service exists. Repeat with 499 items and $19.99 owing and expect a loan. Repeat with 500 items, then with $20.00 owing, then with a closed-collection book, and expect three refusals with three different reasons.

6. **Milestone 2, gates.** At B use `act` to take a volume for the player, so its events are recorded, and walk forward until `crossed` arrives. The alarm event is in the same step. Six pulses end 6 × 0.42 = 2.52 s later, and the light is red for that time. The events arrive as reserved, taken, crossed, alarm. Cross back and out within 5 s and expect no new alarm. Repeat with the volume on loan and expect a crossing with no alarm. Repeat with power off through `setPower` and expect a crossing marked as taken out, with no sound or light. Walk past the row from (3.5, 12) to (3.5, 14) local and expect the same crossing with no alarm. Repeat the unborrowed walk at D. Save the player and wide views at both. As the edge case, launch an unborrowed book through a lane from the adapter so that it meets the gate plane 1.0 m above the floor, and expect one alarm. Launch it to meet the plane at 2.0 m, above the 1.82 m limit, and expect a crossing with no alarm. Record the sound calls, because the check is muted.

7. **Milestone 2, returns and prints.** Put a borrowed volume in the Porter chute. The loan closes 0.50 s after E, once. Use `setMinute` to go forward 59 game minutes and the slot is still empty. At 60 it is full. Return a second Porter volume at the Davis desk and expect the same result. Shelve a third at its own slot and expect the loan to stay open. At a Davis printer confirm a three-page black and white job. Expect one charge of 3 × $0.10 = $0.30 at 0.80 s and the third sheet by 6.8 s. Cancel another at 0.75 s and expect no charge. Settle the first job's serial again and expect `duplicate` and an unchanged wallet.

8. **Milestone 2, contact.** At A use the adapter to send the kit an `impact` of 5.9 N·s on a shelf face and expect no fallen books. Send 6.0 and expect exactly two. Repeat six more times and expect no more than 12 loose volumes. Walk into a range, a gate pedestal and a counter for 2 s each. The player never enters a footprint by more than 0.01 m and the fitting does not move. Throw one real 0.66 kg volume at a shelf at 9 m/s and record its `impact` impulse. Break one middle pedestal with `setPart`. Its two lanes stop detecting and the others still work.

9. **Milestone 3, coverage.** Load all 16 floors. The ranges and bays match the table line by line, with totals of 426 and 3,141 on the December 2026 map. Recount them if the map has changed. Every old stack, gate, desk and copier is adopted or kept, with zero missing and zero overlapping. The 48 full and 21 low bays elsewhere are unchanged. On each floor save a player view, a wide view and a view of the tightest aisle. With a Davis course under way, a shelf away from the course copy still offers its own volume, and `loan` on the held course copy does not return it. On the bench, the museum case opens only for its owner and the Pharmacy configuration holds RM1 to RS441, because their building owners place them later. The tests named in Interfaces pass.

10. **Milestone 3, reduced and full detail.** At A and E freeze the scene and force every bay and book to L0, then allow the normal levels, from the same camera. The covered pixels must be identical and no channel may differ by more than 2 out of 255. Change one channel by 3 in a test image and flip one covered pixel in another. The comparison must reject both. If a level fails at 3 m, use the 6 m switch and repeat. Do the same for each fitting at its switch distance.

11. **Milestone 3, cost.** At E read `walk.info()` straight after `walk.render()`, with the kit drawn and with it hidden, both with kit shadows off, because those totals include the shadow passes. The kit adds at most 14 draws and 1,200,000 triangles, or 1,700,000 with the 6 m switch. Report the added shadow draws separately. With Davis 0 and 1 drawn together, its buffers and textures take at most 32 MB, summed from the kit's own array and texture sizes because `walk.info()` gives only counts. All kit GLB files take at most 3 MB. Then, outside the harness, which replaces the clock, turn through a full circle at E over 12 s on Ralph, the project's Mac mini, three times with the kit and three times with the old shelves. The whole frame stays within 20 ms at the 95th percentile, the laptop limit in [performance-budget](performance-budget.md). If the old shelves already exceed it, report that as a failure. The median of the three kit runs is at most 2 ms above the old shelves, the margin in that budget. Enter and leave the floor 20 times and expect no kit buffers, textures or listeners left behind.

12. **Milestone 3, saved limit.** Create 500 loans and 200 other displaced volumes, save, and reload. All 700 records return, and the row under `waterloo.thing.1.library-fittings-kit` is at most 56,000 + 200 = 56,200 bytes. Displace one more volume. The oldest loose one that nobody holds returns to its shelf, and no loan is lost. Record the size of the inventory row and the time of its last commit.

## Out of scope

- `library-services` owns accounts, holds, recalls, fees and lost items. `library-catalogue-site` owns the search page.
- `hobby-reading-and-libraries` owns any effect of reading on skills or mood.
- `job-library-assistant` owns the shelving job, and `campus-service-desks` owns staff conversations.
- `public-computer-terminals` owns computers. [study-space-kit](study-space-kit.md) owns tables, carrels, seats and study rooms.
- `shoplifting-and-loss-prevention` and `campus-special-constables` own suspicion, pursuit and penalties.
- City library branches belong to their own wishlist items and may reuse these models.
- Each building's owner keeps walls, doors, room numbers and any furniture not listed here.
- Nobody owns compact moving shelves, real titles or real covers.

