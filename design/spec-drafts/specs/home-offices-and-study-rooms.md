# Home offices and study corners

## Summary

People in the game who work or study at home get a real place to do it. It may be a room with a door, a desk in a bedroom, a corner of the living room, or a laptop on the kitchen table that is put away before dinner. This item decides who needs a place, chooses the kind and size that fits, and arranges everything there. It also supplies the webcams, home printers, paper and printed pages. The player can print a page, clear a jam, cover a camera, take things and see who is still working at 2:00. Desks, chairs, computers, shelves, cabinets and lamps come from their own items, with plain stand-ins until those exist.

## References

All were opened or searched on 24 December 2026. "Search summary" means the page itself was not read, so treat its figures as weaker.

- [541 Ladyslipper Place, Waterloo](https://wrxpropertygroup.com/listing/541-ladyslipper-place-waterloo-40875623/), listing dated 3 November 2026. A new Waterloo house with an office of 8'0" × 11'0" and a bedroom of 10'0" × 12'0". Take the office, 2,438.4 × 3,352.8 mm, as the main test room and the bedroom as the student room.
- [Statistics Canada, Labour Force Survey, May 2026](https://www150.statcan.gc.ca/n1/daily-quotidien/260605/dq260605a-eng.htm), 5 June 2026. Of employed people, 9.8% worked both at home and outside it. Take that hybrid share.
- [Waterloo city census profile, 2021](https://www12.statcan.gc.ca/census-recensement/2021/dp-pd/prof/details/page.cfm?Lang=E&DGUIDlist=2021A00053530016), search summary. 40.3% of employed residents worked at home, against 24.3% for Canada, during the pandemic. Take only that Waterloo is well above the national level.
- [Buffer, State of Remote Work 2023](https://buffer.com/state-of-remote-work/2023), 3,000 remote workers asked in late 2022. 37% have a dedicated office, 21% work in a bedroom, 20% in a living room and 14% move from room to room. Take the mix of places.
- [Ipsos student study survey](https://www.ipsos.com/sites/default/files/publication/2005-04/mr050412-1.pdf), April 2005, search summary. 71% mostly study in their own room and 17% in a library. Take the bedroom desk as the normal student place.
- [CCOHS, monitor positioning](https://www.ccohs.ca/oshanswers/ergonomics/office/monitor_positioning.html), confirmed 21 July 2025. Screens belong 40 to 74 cm from the eyes with the centre about 15° below eye level. Two equally used monitors touch. Take the distances and layout.
- [Logitech C920 specifications](https://support.logi.com/hc/en-us/articles/360023307294-C920-Technical-Specifications), a common webcam: 94 × 29 × 24 mm, 162 g, 5 ft cable, activity light, 78° view. Take size, mass and light, never its look or name.
- [Brother HL-L2400D](https://www.brother-usa.com/products/hll2400d), a home laser printer: 14.0 × 14.2 × 7.2 in, 15.6 lb, 32 pages a minute, first page in 8.5 s, 250-sheet tray, 100-sheet output, 48 dB printing. Take every number.
- [HP DeskJet 2800e specifications](https://support.hp.com/us-en/product/product-specs/hp-deskjet-2800e-all-in-one-printer-series/model/2103019370), search summary, a cheap all-in-one: 425 × 304 × 154 mm closed, 425 × 546 × 250 mm with trays open, 3.42 kg, first black page in 15 s, about 7.5 pages a minute, 60 sheets in and 25 out. Take every number.
- [IKEA Canada MICKE desk](https://www.ikea.com/ca/en/p/micke-desk-white-80213074/), a cheap student desk: 1,050 × 500 × 750 mm. Take the height.
- [Personal printers article, withme.com](https://withme.com/personal-printers-are-disappearing-but-printing-demand-isnt-2/), search summary, weak: roughly two thirds of North American homes have a printer. No Canadian figure was found.
- Project data and specs: `public/assets/population.json`, [room-furnishing-generator](room-furnishing-generator.md), [home-electronics](home-electronics.md), [dining-rooms-generator](dining-rooms-generator.md), [office-furniture](office-furniture.md) and [storage-and-shelving-home](storage-and-shelving-home.md).

## Player experience

**Good.** The player walks into a suburban office on a Tuesday morning. A man is on a video call, and a small green light shows on the camera above his left screen. His files are in a cabinet, and the printer sits on a shelf with paper in it. The player presses the printer's button, hears it wake, waits, and picks up a page that matches what was on the screen. At 2:00 the street is dark except for one student's window. In a townhouse the laptop on the kitchen table is gone when the plates come out.

**Bad.** Every home has the same desk in the same place. A desk blocks a door, or a chair cannot be pulled out. A screen stands in front of a bright window. The printer does nothing. A webcam light glows on a sleeping computer. A laptop and a dinner plate share the same spot. An office is packed with props but nobody ever works there.

## Behaviour and numbers

Sizes are millimetres, width × depth × height for furniture and width × height × depth for screens, unless stated. A value marked "chosen" is a game rule. `hash` is the function in `src/things/material-library/catalog.ts`, and `draw(name, id)` means `hash(name, id) % 100`. The first match in a list wins.

### Who needs a place

| Need | Who | Place |
|---|---|---|
| `home` | `work` is `home` | Permanent |
| `hybrid` | duty `office` and `draw('hos-hybrid', person)` below 35 | Permanent |
| `student` | duty `student` | Permanent |
| `teen` | duty `school`, age 13 to 17 | Permanent |
| `child` | duty `school`, age 6 to 12 | Kitchen table only |

One person has one need, the first in this order. The hybrid cutoff comes from the survey: 9.8% of the 1,200 people with work is 117.6, and 117.6 ÷ 338 office workers is 34.8%, so 35. The age limits follow the furnishing spec; the table rule for younger children is chosen. Anyone else's computer goes where `home-electronics` puts it.

### Which kind of place

There are four kinds. `office` is a room whose main use is work: a declared office or den, or a bedroom with no assigned sleeper. `bedroom` is a desk in the person's own bedroom. `corner` is a desk in a living room, family room, finished basement or wide landing. `table` is a place at the kitchen or dining table that is set up and put away.

1. A declared office or den is always used first. Give it to `home`, then `hybrid`, `student` and `teen` people, in resident key order within each, up to the number of desks that fit, at most four (chosen). The living-room spec already gives such a room to study needs.
2. Everyone left draws `draw('hos-place', person)`:

| Need | `office` | `bedroom` | `corner` | `table` |
|---|---|---|---|---|
| `home`, `hybrid` | 0–39 | 40–62 | 63–84 | 85–99 |
| `student` | none | 0–84 | none | 85–99 |
| `teen` | none | 0–69 | none | 70–99 |

3. If that kind does not fit, try the next in the order office, bedroom, corner, table, and wrap round to the start. Students and teens skip `office`, because rule 1 already gave them any space there.
4. If nothing fits, record `no-study-place` with the reason. The person may still use a laptop on the bed or sofa through `home-electronics`.

The first row is Buffer's 37, 21, 20 and 14 scaled from 92 to 100: 40.2, 22.8, 21.7 and 15.2. The student and teen cutoffs are chosen, guided by Ipsos.

A person with a desktop computer who ends at `table` keeps the desktop there permanently only if the table still has a place for every member. Otherwise the desktop is recorded as `unplaced`, as `home-electronics` asks.

### Desk sizes and rooms

| Size | Width × depth | Height | Meant for |
|---|---|---|---|
| L | 1,500 × 750 | 750 | Two screens, desk with drawers |
| M | 1,200 × 600 | 750 | One large screen and a laptop |
| S | 900 × 550 | 750 | One small screen, or a laptop |

These are chosen envelopes. The S size is the furnishing spec's minimum. The real desk is any model of `desks-and-office-chairs-home` that fits inside the envelope, so a 1,050 × 500 student desk serves an M place. Rules for each desk:

- 20 mm clear at each end and behind it.
- 880 mm clear in front for the chair. This is the office furniture figure for a 660 mm chair base: the chair's centre is 550 mm from the edge when pulled out, and 550 + 330 = 880.
- A person may walk behind a tucked chair if 900 mm is left. The tucked chair ends at 100 + 330 = 430 mm, so a passage needs 430 + 900 = 1,330 mm from the desk edge.
- In a bedroom, only the desk's owner uses the bed side and the chair space at once, so the two may overlap.
- No desk covers a door swing, closet, heater, floor vent, outlet that something else uses, or stair.

One desk needs, along the wall × out from the wall:

| Size | Width | Depth |
|---|---:|---:|
| L | 1,500 + 40 = 1,540 | 20 + 750 + 880 = 1,650 |
| M | 1,240 | 1,500 |
| S | 940 | 1,450 |

For n desks in an office there are two layouts. In `row`, all stand on one wall: the wall must be at least n × width + (n + 1) × 20, with the depth above. In `facing`, desks stand on two opposite walls, ceil(n ÷ 2) on the fuller one. That wall must be at least ceil(n ÷ 2) × width + (ceil(n ÷ 2) + 1) × 20. The room between must hold one occupied chair and one pulled out: 2 × (20 + depth) + 630 + 880. That is 3,050 mm for L, 2,750 for M and 2,650 for S.

Try size L, then M, then S. Within a size, take the arrangement with the lowest window score, then `row` before `facing`, then the unturned room before the turned one, then the first free wall in the layout's own order. The window score of a desk is 0 when windows are to the side, 1 when a window is behind the screen, and 2 when a window is behind the chair. An arrangement takes the worst score of its desks. A desk stands against the wall end farthest from the door.

If fewer desks fit than people, place as many as fit and send the rest on through the list above. Corners and bedrooms use the same single-desk table, in the free rectangle that their own generator offers. A bedroom holds one desk for each sleeper with a need, as far as they fit.

### Screens, computers and what stands on the desk

`home-electronics` decides which devices a home owns. This item assigns them to desks. Give the desktop to the first person in need order. Give one monitor to each person in that order, then a second in the same order. One desk has at most two monitors, which is chosen; any further monitor is recorded as `unplaced`. A laptop stays with its owner.

Pack a row on the desk from the sitter's left to right: open laptop, 20 mm gap, monitors with 10 mm between them. Centre the row on the desk. If it is wider than the desk, close the laptop and stand it on its edge on the nearest shelf, or flat under the monitor base if there is no shelf. If two monitors still do not fit, move the second to the next person.

| Desk | Row | Width | Result |
|---|---|---:|---|
| S, 900 | 24-inch and 14-inch laptop | 538 + 20 + 320 = 878 | Fits |
| S, 900 | 24-inch and 15-inch laptop | 916 | Laptop closed |
| M, 1,200 | 27-inch and 15-inch laptop | 990 | Fits |
| M, 1,200 | Two 24-inch | 1,086 | Fits |
| M, 1,200 | Two 27-inch | 1,234 | Second monitor moves on |
| L, 1,500 | Two 24-inch and 15-inch laptop | 1,086 + 378 = 1,464 | Fits |
| L, 1,500 | Two 27-inch and 14-inch laptop | 1,234 + 340 = 1,574 | Laptop closed |

The seat, keyboard and mouse centre on one monitor, on the join between two, or on a lone laptop. Knee space is 744 mm wide, so keep the seat centre at least 372 mm from each desk end. If that moves it more than 100 mm from the screen centre, close the laptop and pack again. In the first row above, the monitor centre is 11 + 320 + 20 + 269 = 620 mm from the left and the seat may go no farther than 900 − 372 = 528, so the seat is 92 mm off and the row stays.

The seated eye is 200 mm in front of the desk edge and 1,180 mm above the floor (chosen). The screen face stands at `max(180, desk depth + 200 − 650)` from the desk's back edge. That gives viewing distances of 570 mm at S, 620 at M and 650 at L, all inside CCOHS's 400 to 740. At L the centre of a 27-inch screen is about 170 mm below the eye, which is atan(170 ÷ 650) = 14.7°, close to its 15°.

A tower stands on the floor under the desk on the side away from the seat if the desk is at least 744 + 170 = 914 mm wide, and beside the desk otherwise. Papers, cup and reading material follow tidiness: 3, 1 or 0 loose items as in the furnishing spec. A **letter tray** of 250 × 330 × 65 stands on L and M desks if a free rectangle remains. **Sticky notes** of 76 × 76 mm, 0 to 3 of them, go on the lower screen frame: `hash('hos-notes', person) % 4`. Each holds a short line in original handwriting, for example a call time from the person's real shift.

### Files, books and lamps

- **Files.** A person with need `home` or `hybrid` in an `office` gets `file-low` from office furniture, 381 wide, 673 deep and 737 high, if a wall place is left. Its drawers hold what `container-contents` puts there. On an L desk outside an office, use `mobile-pedestal` under it. Knee space and pedestal need 744 + 390 = 1,134 mm, and a tower as well needs 1,304, so an L desk holds all three and an M desk holds knee space and pedestal only. Students get no cabinet.
- **Books.** Each person with a permanent place gets the personal shelf that `storage-and-shelving-home` already assigns, within 1.5 m of the chair where possible (chosen). An `office` may add one `bookcase-tall`. A student adds the four textbooks from that item.
- **Lamp.** Ask `home-lighting-fixtures` for one `task` lamp per desk, on the side opposite the mouse.

The order in which an office fills is desk and chair, printer host, files, shelf, second bookcase. Each is dropped with a reason if it would break a passage.

### Webcams

A laptop has its own camera in the lid. A separate webcam goes only to a person whose desk has a monitor, when `draw('hos-webcam', person)` is below 80 for `home`, 50 for `hybrid`, 25 for `student` and 15 for `teen`. These are chosen.

The camera is 94 × 29 × 24 mm with a clip, 162 g, on a 1.5 m cable. It sits on the top edge of the monitor, or of the sitter's left one, with its base touching the edge. Its light is a 2 mm green dot, `#58C46B`. The light is on only while the computer it is plugged into is on, connected through `online(unit)`, and showing the video call page. Covering the lens does not turn it off.

The player presses E for "Close camera cover" or "Open camera cover". The finger touches the slider at 450 ms after the press from a normal stance, and the cover moves 12 mm in 120 ms. A resident covers the lens at the end of a call if `draw('hos-cover', person)` is below 20 (chosen). `camera(person)` reports both states to later call features. This item does not change the call picture itself.

### Printers

A home that has a desktop or laptop owns at most one printer. Use the first need present in the home:

| First need | Owns one, `draw('hos-printer', household)` below | Laser if `draw('hos-printer-kind', household)` below |
|---|---:|---:|
| `home` | 75 | 45 |
| `hybrid` | 65 | 45 |
| `student` | 35 | 25 |
| `teen`, `child` | 60 | 25 |
| None | 50 | 25 |

The shares are chosen. Over the whole population they give 54%.

| | `printer-inkjet` | `printer-laser` |
|---|---|---|
| Size, width × depth × height | 425 × 304 × 154, trays open 425 × 546 × 250 | 355.6 × 360.7 × 182.9 |
| Mass and grip | 3,420 g, one hand | 7,076 g, two hands |
| First page | 15.0 s | 8.5 s |
| Each later page | 60 ÷ 7.5 = 8.0 s | 60 ÷ 32 = 1.875 s |
| Paper in / out | 60 / 25 sheets | 250 / 100 sheets |
| Pages from full ink (chosen) | 120 | 700 |
| Jam chance per page (chosen) | 1 in 200 | 1 in 500 |

The grips follow the inventory limit of 5,000 g and 600 mm for one hand.

**Where it stands.** Use the first host with room, within 3.0 m of an outlet: a `cube-2x2` shelf unit in the same room as the main desk, the top of `file-low` (laser only, since 425 mm is wider than its 381), an L desk whose row leaves 445 mm, then a shelf unit in the living room or hall. Keep 250 mm clear in front for the open tray, because 546 − 304 = 242. The printer's back is 20 mm from the wall.

**Starting state.** Paper is between a quarter and full: `floor(capacity × (25 + draw('hos-paper', household) × 75 ÷ 99) ÷ 100)`. Ink uses the same formula with `hos-ink`. One opened packet of paper, 216 × 279 × 50 mm and 500 sheets when full, and one spare cartridge stand on the shelf below or beside it.

**States.** `asleep`, `waking`, `printing`, `ready`, `paper-out`, `output-full`, `ink-out`, `jammed`, `offline` and `broken`. The small screen shows the state as text. It sleeps after 300 s without use (chosen).

**A job.** A job of N pages takes `first + (N − 1) × each` seconds of active game time. Three pages take 15 + 16 = 31.0 s on the inkjet and 8.5 + 3.75 = 12.25 s on the laser. Each sheet slides out during the last `each` seconds before it is finished. One job holds at most 20 pages and the queue holds five jobs, counting the one being printed (chosen). A sixth is refused as `queue-full`.

- Before each page test, in this order: broken, no supply, jam, output full, no paper, no ink. The job waits in that state and continues by itself once the cause is gone and the tray or cover is closed, with that page starting again at `each` seconds.
- `online(unit)` is tested when a job is sent, not later. A job already in the printer finishes without the network.
- A page jams when `hash('hos-jam', printer, lifetime page number)` is divisible by 200 or 500. The jammed sheet is counted as used and prints again.

**The player's actions.** One press of E does what the printer needs now:

| State | Prompt | Effect |
|---|---|---|
| `asleep`, `ready` | "Print the open page" or, with none, "Print test page" | Sends one page |
| Pages in the tray | "Take pages" | Picks up the stack |
| `paper-out` | "Add paper" | Uses the packet, which must be in the hands or within 2.0 m |
| `ink-out` | "Change ink" | Uses the spare, by the same rule |
| `jammed` | "Clear the jam" | Pulls out the crumpled sheet |
| `output-full` | "Take pages" | As above |

If several apply, the lower row with a fault wins over the first row, and `Take pages` wins over printing. The open page is the page on the nearest lit computer in the same home that shows a document, spreadsheet or lesson. On a distance tie the lower object ID wins. The page is captured at the press. `home-electronics` draws text as bars, so this item supplies the printed words: one layout per page kind, filled from the owner's name, duty and shift. A match means the same page kind and owner. A computer on its lock page prints the test page.

Timeline from the press, at a stance reached in 300 ms:

| Time | Print | Add paper, change ink, clear jam |
|---:|---|---|
| 450 ms | Button contact, state `waking` | Hand on the tray or cover, which starts to open |
| 850 ms | Hand free | Open; before this W cancels and nothing changes |
| 1,450 ms | | Paper in, ink in or sheet out: the state changes here |
| 1,850 ms | | Closed; hands free |

This item times these steps itself: its `begin` returns `'pending'` to `interaction-arbitration` and it then reports `contact`, `commit`, `finish` or `cancel`. `player-activity-state` only permits movement during `cancel-on-move`, so this item must also notice W and cancel. If W is pressed between 850 and 1,450 ms, the cover closes in 400 ms and the state stays as it was. After 1,450 ms the closing always finishes. A hit, fall or theft of the printer cancels in the same way. Residents use the same actions and times.

**Pages.** All sheets of one job form one stack: a real Inventory object, 216 × 279 mm, 4.5 g a sheet. Inventory takes whole grams and millimetres, so round its mass and thickness up, with 1 as the least. This item's record stores the picture's content key, the person who sent it and the date. The paper's household owns it, so a player who takes it from another home has stolen it. Inventory records that theft and no resident reacts today. This item adds the reading view, where the text can be read. Up to eight stacks per home keep their picture in the world; the oldest beyond that becomes a plain written sheet until it is viewed again.

**Sound.** Printing is a 48 dB source in the reference; mix it on the `effects` bus so that it is audible through an open door at 5 m and not through a closed door at 5 m. The audio system gives a closed timber door 0.75 of a wall's effect, not silence, so tune gain and range by ear. It has a wake-up, a repeated feed for each page, and an end. A jam is a short grind that stops. All are original instruments registered through the audio system under the owner `home-offices-and-study-rooms`.

### Kitchen-table setups

A `table` person needs one 600 × 400 mm place, taken from `Dining.place(room, person)`. A worker, student or teen puts down a laptop, its charger, and an A4 notebook: 330 + 210 = 540 mm of the 600. A child puts down a **workbook**, 215 × 279 × 5 mm, and a pencil. Between sessions the things live on the person's shelf or, without one, on the bed-side table. In student houses `dining-rooms-generator` places laptops on the table. Use those and never add a second.

| Minute | Event |
|---|---|
| Start − 1 to start | Unpack: the person carries the things from their store and sets them down |
| Session | Lid open, page lit, person seated |
| Meal start − (eaters + 4) to − (eaters + 3) | Clear for the meal, only if the place is needed |
| Table reports bare | Unpack again within 1 minute if the session continues |
| End to end + 1 | Pack away |

The timings are chosen. They finish before dining begins to lay places, which its spec starts at eaters + 2 minutes before the meal. The place is needed when the eaters are more than the table's places minus the places in use for work. If it is not needed, the laptop stays with its lid closed and its owner eats at a free place.

### When people use their places

No resident has a body at home today. Until the routine items supply one, milestone 4 delivers fixture actors for the test rooms, and real homes only compute sessions. Fixture actors are not in `crowd.selected`, so the player cannot talk to them. Use these times, which are chosen except for real shifts:

- `home`: the person's own `shift` in the population file, Monday to Friday. The 29 people on the 22:00 to 6:00 shift work through the night.
- `hybrid`: two home days, `k = hash('hos-days', person) % 5` and `(k + 2) % 5`, with Monday as 0. `homeDay(person, date)` reports them. This item never moves a person who is at the office, so the desk stands empty until `office-workers-routines` uses it.
- `student`: Sunday to Friday evenings. If `hash('hos-late', person, date) % 10` is 0, 23:00 to 2:30. Otherwise start at `1110 + 30 × (hash('hos-study', person, date) % 8)` and stay `90 + 30 × (hash('hos-length', person, date) % 5)` minutes. The latest ordinary end is 1,320 + 210 = 1,530, which is 1:30.
- `teen`: 16:30 to 17:30, and `child`: 16:30 to 17:00, Sunday to Thursday.

At a session's start the person sits, turns on what they use, and the lamp comes on if it is dark. A remote support worker shows the spreadsheet or video call, an office worker the document and a student the lesson, as `home-electronics` defines. At the end, screens go to sleep, the lamp goes off and the chair is pushed in. A person who leaves the chair for less than 15 minutes (chosen) leaves the screen on.

Residents print through the same service. A `home` or `hybrid` worker prints 1 to 3 pages in a session if `hash('hos-prints', person, date) % 5` is 0, and a student if `% 4` is 0 (chosen). The pages stay in the output until someone takes them at the end of the session and puts them in the letter tray, which holds 40 sheets. A full tray moves its oldest 20 to the file cabinet, or to paper recycling where there is no cabinet.

## States and edge cases

**Work place.** A place is `planned`, `empty`, `setting-up`, `in-use`, `paused`, `packing` or `blocked`. It is worked out from the date, the person and the meal, so entering a room at any minute shows the right state at once, with no replay of the steps.

**Seat or desk taken.** If the player sits in the chair, the owner stands beside the desk and shows one line of text, "That's my chair.", which is not a conversation. The owner then uses the next free kind in the list for this session. If the player stands where the chair must move, the chair stops at contact. A resident waits 10 s and then tries the other side.

**Missing or stolen things.** Without a laptop the person uses the monitor and desktop, and without either they read or write on paper. Taking a laptop from a working person follows the theft rules in `home-electronics`. A stolen webcam leaves the call running without a light. A stolen printer keeps its paper, ink, sheets and queue, and its unfinished job is cancelled. Nothing is replaced for free. The household gets another only through an economy sale.

**Moved furniture.** When a committed furnishing change moves a desk, plan again and move its goods with it. If a person moves out, their goods leave with them and the place is offered to the next person. If someone new moves in, assign only that person. Existing places do not move.

**Power and network.** Power loss stops a printer in the same step. The sheet in progress stays half out. When power returns, the printer clears that sheet as used, waits `first` seconds and continues with the same page. With no network, new jobs are refused as `offline`. A test page needs no network.

**Exact limits.** The 60th sheet prints and the printer then reports `paper-out` only if another page waits. The 25th output sheet is delivered and the 26th waits. Adding paper to 59 of 60 takes one sheet from the packet. A packet with fewer sheets than fit gives all it has and is then gone. A job of 0 pages or more than 20 is refused as `pages`.

**Damage.** A printer registers one `body` part and a webcam one `body` part through `registerPart`, both `kind:'prop'`, `profile:'plastic'`, with 100 points and a `source` string that never changes. A punch of 20 leaves 80. Below 75 the printer's jam chance is ten times higher. Below 25 its first page of every job jams. At 0 it is `broken` and will not wake. A webcam below 25 has a cracked lens, and at 0 its light stays off. Printers have true mass and collide with walls, furniture and people, and both bodies react. A falling printer drops its sheets as one stack. A liquid does not harm it, because no item owns wetness for loose goods.

**Walls, doors, glass and floors.** An action needs a clear path from body to target, so nobody uses a printer through a wall, window, closed door or floor. A cable never crosses a door or a 900 mm passage. A printer's light is not a light source. Screens and lamps seen from the street belong to `home-electronics` and the lamps item, and this item only decides whether they are on.

**Loading.** If a model fails, retry once after 1 s. Then use a plain box of the same size in the same colours, keep it usable, and report the ID once. If the room closes while loading, cancel, and drop anything that arrives late by its generation number. A failed page picture prints as ruled lines and tries again when viewed.

**Leaving and returning.** Leaving releases meshes, textures and sounds. The job's start instant remains, so sheets due while the room was closed are in the tray on return, subject to the same paper, output, ink and jam tests. Nothing plays again.

**Save.** One world record, version 1, holds each changed printer's paper, ink, output, lifetime pages, jam, queue and job instant, each changed camera cover, the packet's sheets, and each stack's content key. Inventory saves place and owner, and the damage model saves condition. Places and sessions are not saved, because they are worked out. An unknown printer ID in a save is ignored and does not discard the record. A clock set backwards never removes a printed sheet.

**Repeated requests.** Each request carries an actor and a serial. A repeat returns the first result, so a double press never prints two pages.

## Interfaces

Code goes in `src/things/home-offices-and-study-rooms/` with a default `thing.ts`. Blender sources, the fixture and the check command go in `tools/things/home-offices-and-study-rooms/`, and exports in `public/assets/things/home-offices-and-study-rooms/`.

### Provided

The service is named `HomeOffices`.

```ts
type Need='home'|'hybrid'|'student'|'teen'|'child'
type Kind='office'|'bedroom'|'corner'|'table'
type WorkPlace={id:string;unit:string;room:string;person:string;need:Need;kind:Kind;size?:'L'|'M'|'S';
 desk?:string;seat:string;screens:string[];camera?:string;reasons:string[];revision:number}
type Session={person:string;place:string;start:number;end:number;page:string}
interface HomeOffices{
 need(person:string):Need|null
 plan(unit:string,rooms:RoomInput[]):{places:WorkPlace[];printer?:PrinterPlan;unplaced:Reason[]}
 places(unit:string):WorkPlace[]
 place(person:string):WorkPlace|undefined
 session(person:string,instant:number):Session|undefined
 homeDay(person:string,date:string):boolean
 setSessions(owner:string,provider:(person:string,date:string)=>Session[]):()=>void
 camera(person:string):{on:boolean;covered:boolean}|undefined
 printer(id:string):PrinterState
 print(id:string,job:{content:string;pages:number},actor:string,serial:number):{job:string}|{refused:string}
 service(id:string,action:'paper'|'ink'|'jam'|'take',actor:string,serial:number):{done:true}|{refused:string}
 definitions():Definition[]
 audit(city:string):Audit
 on(event:'placed'|'session'|'printed'|'printer'|'camera'|'failed',f:(id:string)=>void):()=>void
 stats():{rooms:number;draws:number;triangles:number;textureBytes:number}
}
```

`plan` has no side effects. Events are sent after the change is committed, each listener in its own `try`. An unknown ID or event throws. `definitions()` lets campus labs, libraries and shops use both printers and the webcam. They supply their own hosts and rules.

### Used, and what happens until each exists

Name only built features in `requires`: `material-library`, `inventory-and-ownership`, `damage-model`, `interaction-arbitration`, `audio-system`, `level-of-detail`, `localized-text-system`, `game-clock`, `save-state`, `resident-model`, `player-activity-state`, `physics-and-ragdoll` and `held-props-and-grips`. `ctx.get` throws for a missing ID, and an error in setup stops every feature and the map, so setup must catch its own errors and offer no prompts after one. An error in `update` later stops only this item and those that need it. The change that lands a provider below adds its ID and removes the stand-in.

| Provider, not built today | Used for | Stand-in |
|---|---|---|
| `room-furnishing-generator` | `registerProgramme` for places, `registerFamily` for whole desk groups, final placement test | This item's own fit rules, in the fixture only |
| `home-electronics` | `kit`, `definitions`, `read`, `online`, `uses`, pages | Dark boxes of the listed sizes with one still picture, always online |
| `desks-and-office-chairs-home` | Desk and chair models | Plain desk of each envelope with four legs, and a 660 mm chair |
| `office-furniture`, `container-contents` | File cabinets and their contents | Plain box, not openable |
| `storage-and-shelving-home`, `books-media-and-paper` | Shelves and books | Plain shelf of the same size |
| `home-lighting-fixtures` | Task lamp | None |
| `dining-rooms-generator` | `place`, `sittings`, `table` | Plain 1,200 × 800 × 760 table with four places, and meals from the fixture |
| `living-and-family-rooms-generator`, `bedrooms-generator`, `basements-generator`, `interior-layout-generator` | Rooms and free rectangles | Fixture rooms only |
| `furniture-interactions`, `study-and-desk-work-actions` | Sitting, typing | Fixture actors in a still seated pose. The existing `study` pose belongs to campus `Room.patron` people and cannot be called for a home |
| `daily-routine-planner`, `office-workers-routines`, `household-home-routines` | Real sessions through `setSessions` | The times above |
| `pick-up-and-hold` | Carrying a printer | `held-props-and-grips` already holds with two hands. The existing loose pickup takes only phones and matching food or packs, so this item adds grip profiles, pickup and put-down: pages in milestone 3, printers in milestone 5 |

Register Inventory goods under the source `home-offices-and-study-rooms`, with keys `<household>/<model>/<number>` from 1, raising the revision by one each time. Inventory has no way to read a source's current revision and throws on a gap or on changed contents, so save the last accepted revision in this item's record. Printed stacks are made with `issue`, sheet counts change mass with `update`, and used-up goods end with `retire` and a cause, all with this item as producer. Take `expected` from `preview`, and never register or commit inside an Inventory listener. Move goods for residents and other permitted people with `move`: `take` records a theft whenever the actor is not the owner, even a member of the owning household. Register furnished homes only. New prompts go in `src/things/localized-text-system/messages.ts` and `tools/things/localized-text-system/fr-CA-pending.json`.

### Hooks for later items

- `study-and-desk-work-actions` and `laptop-and-computer-use` read `place` and `session`, and call `print` from their own menus.
- `job-it-help-desk` breaks and fixes printers with `service` and the damage model. `public-computer-terminals` calls `print`.
- `window-life` and `window-light-at-night` read `session` to show people at desks. `student-house-life` replaces student times.
- `home-business-occupations` may claim an `office` as a client room through the furnishing programme, which then frees the place.
- `apartment-unit-types` declares dens. `crime-burglary` uses values and Inventory history.

### Existing code

**Keep** `laptop` in `src/furniture.ts`, `bookcase` in `src/field-guides.ts`, and the desks in `src/library.ts` and `src/west-grebel-library.ts`. They serve authored campus rooms. **Replace** and **delete** nothing. No save needs migration.

### Test controls

On localhost with `?qa`, expose `walk.homeOfficesQA`, attached by waiting for `window.walk`. Without `?qa` it is undefined. Register the fixture with `registerCapture('home-offices-and-study-rooms', …)`.

- **Milestone 1:** `mount(case|input)`, `settled()`, `stand(x,z,yaw,pitch)`, `view(eye,target)`, `plan(input)`, `force(kind,value)`, `fail(kind)`, `stats()`, `reset()`.
- **Milestone 2:** `need(person)`. **Milestone 3:** `printer(values)`, which sets paper, ink, output, page number and state, `computer(page)`, and `advance(ms)`, which moves active time.
- **Milestone 4:** `minute(date, minute)` and `meals(list)`. **Milestone 5:** `power(on)`, `network(on)` and `dose(part, points)`.
- **Milestone 6:** the `level` kind of `force`, `stress()` and `audit(city)`.

`force` sets any named draw. An unknown name or value throws. `minute` moves only this item's session clock, not the game's date or light. Feature updates do not run on `walk.update(0,true)`, so `mount`, `settled` and `advance` must do their own work. Provide `node tools/things/home-offices-and-study-rooms/check.mjs --case N --out DIR` and unit tests in `tests/home-offices-plan.test.mjs` and `tests/home-offices-printer.test.mjs`, because `npm test` runs only `tests/*.test.mjs`.

## Coverage

The rules apply to every home in both cities: houses, apartments, basement suites, student houses and towers. Campus rooms, workplaces and libraries are not homes and are left alone.

I applied the draws above to `public/assets/population.json`, 1,000 households and 2,493 people, with a throwaway Node script, before any test of rooms or devices:

| Result | Count |
|---|---:|
| Homes with at least one need | 518 |
| `home` / `hybrid` | 149 / 127 |
| `student` / `teen` / `child` | 168 / 230 / 235 |
| Permanent places wanted | 149 + 127 + 168 + 230 = 674 |
| Homes wanting 0, 1, 2, 3 and 4 permanent places | 537, 306, 109, 42 and 6 |
| Printers, if every home has a computer | 540: 353 inkjet, 187 laser |
| Webcams, if every place has a monitor | 235 |

First choices, before a declared office takes anyone:

| Need | Office | Bedroom | Corner | Table |
|---|---:|---:|---:|---:|
| `home` | 63 | 31 | 34 | 21 |
| `hybrid` | 41 | 38 | 34 | 14 |
| `student` | 0 | 144 | 0 | 24 |
| `teen` | 0 | 175 | 0 | 55 |

At 2:00 after the evening of Tuesday 6 October 2026, 29 home workers and 21 students are at their places.

No household wants more than four permanent places, so four desks are enough. The office rules were also calculated, not run in the game, for 961 rooms from 1,800 to 4,800 mm each way in 100 mm steps, ignoring windows and doors:

| Desks | L | M | S | Does not fit |
|---:|---:|---:|---:|---:|
| 1 | 961 | 0 | 0 | 0 |
| 2 | 792 | 120 | 48 | 1 |
| 3 | 402 | 333 | 143 | 83 |
| 4 | 324 | 243 | 293 | 101 |

| Fixture | Room W × D | People | Expected result |
|---|---|---|---|
| F1 | 2,438.4 × 3,352.8, window left, door right | One home worker, desktop, two 27-inch, laser | L `row`, webcam, shelf, file cabinet |
| F2 | 3,048 × 3,657.6 bedroom, single bed on the left wall | One student, 24-inch and 15-inch laptop, inkjet elsewhere | M desk right of the bed |
| F3 | As F1 | Two home workers | L `facing` |
| F4 | 2,743.2 × 2,743.2 kitchen, table for four | Two adults, a teen and a child of 8; one adult works at home 14:00 to 22:00. Force that adult and the teen to `table` | `table` setups |
| F5 | 3,048 × 3,657.6 | Four students in a declared den, inkjet | M `facing`, two and two |
| F6 | Living-room nook 940 × 1,450 | One hybrid worker, 24-inch and 14-inch laptop | S `corner` |

Only households h0001 and h0002 have a mapped home. In h0001, at block 219956329, Ivo (p0001) works at home from 9:00 to 17:00. He draws 32, an office if a room is free, and 2, a webcam. The home draws 3 and 22, a laser printer. In h0002, at block 565144326, Nora (p0003) is a student who draws 70, a bedroom desk, and 64, no webcam. Her home draws 22 and 3, a laser printer. On 6 October 2026 she draws the late session, 23:00 to 2:30.

The other 998 households wait for a home and the audit lists them as `awaiting-home`. Homes without a generated interior are `awaiting-interior`, and Kitchener homes without map pages are `awaiting-map`. Do not put study places in documented public rooms to raise the count.

## Art direction

Variation comes from desk size, wood or white surfaces, acquisition tier, tidiness and the owner's real things, never filler decoration. Reused goods have worn edges and mixed colours. Premium offices match wood across desk, shelf and cabinet.

The inkjet is a low, wide box with a lift-up scanner lid, rear paper support and short front tray, in warm white `#E9E8E3` or graphite `#3B3F45`. The laser is a taller graphite block with a near-black drawer, a curved output hollow on top and side vents. The webcam is a rounded bar with one round lens and a hinged clip, in near-black `#17191C`. All shapes are ours. No real maker's name, model number, outline or start-up sound appears. The printer screen text is part of the object and uses the city's text system.

Printed pages are white with real, readable words: a support schedule, a lesson sheet, a budget. Names and firms are invented. The crumpled sheet is its own shape.

Visible bevels are at least 1.5 mm. Vents, tray rails, lid hinge and lens are modelled, not painted. Compare finished models in the asset gallery with the approved interior shell kit `bay`, under the same light.

### Models

| Model | Full | Reduced | Far |
|---|---:|---:|---:|
| Webcam | 1,200 | 300 | 40 |
| Inkjet | 6,000 | 1,500 | 250 |
| Laser | 5,000 | 1,250 | 250 |
| Letter tray | 800 | 200 | 40 |
| Paper packet | 300 | 100 | 12 |
| Cartridge | 300 | 60 | 12 |
| Workbook and pencil | 200 | 50 | 12 |
| Stack of pages | 100 | 20 | 4 |
| One desk's sticky notes | 60 | 12 | 4 |

All counts are chosen limits in triangles. The fullest room is F5 with four webcams, an inkjet, four trays, a packet, a cartridge, four workbooks, eight stacks and four sets of notes: 4,800 + 6,000 + 3,200 + 300 + 300 + 800 + 800 + 240 = 16,440. A room like F1 at the reduced level has 300 + 1,250 + 200 + 100 + 60 + 40 + 12 = 1,962. At the far level it has 40 + 250 + 40 + 12 + 12 + 8 + 4 = 366.

The worst view is one full room, one reduced room and 24 far rooms: 16,440 + 1,962 + 24 × 366 = 27,186 triangles, with a limit of 27,500. A full room uses three draws: fixed bodies, moving printer parts and pages. A reduced room uses two. This item instances far rooms by model itself, nine draws in all. That is 14 draws, plus at most two shadow draws, since only printers cast shadows.

### Textures

One 2,048 × 2,048 page holds all models at 1.30 pixels per millimetre, and the webcam at 5.20. Cells have gutters of at least 8 pixels.

| Row height | Cells, width in pixels | Used width |
|---:|---|---:|
| 478 | Inkjet top 553, inkjet base 553, laser top 463 | 1,569 |
| 478 | Laser base 463, tray inside 430, tray underside 430, packet top 281 | 1,604 |
| 246 | Laser front 463, back 463, two sides 469 each | 1,864 |
| 208 | Inkjet front 553, back 553, one side 396 | 1,502 |
| 208 | Inkjet other side 396, three webcam strips 489 each | 1,863 |
| 290 | Packet base turned 363, packet edges 363, tray walls 430 and 325, notes and cartridge 256 | 1,737 |

The heights add to 1,908, and the widest row with five 8-pixel gutters is 1,904, so the page fits. The spare 140 rows hold the workbook cover, crumpled sheet and printer screen states.

Ship KTX2 that decodes to ASTC 4×4 at one byte per texel. Colour at 2,048 is 5.59 MB with mips. Normal, and combined roughness, metal and occlusion, are 1,024 each at 1.40 MB. That is 8.39 MB. Eight world pages share a 1,024 × 660 canvas, four across and two down at 256 × 330: 1,024 × 660 × 4 × 4/3 = 3.60 MB. One page held for reading uses 1,024 × 1,325 × 4 = 5.43 MB and is freed on closing. The total is 17.42 MB, with a limit of 18 MB. The download is at most 3 MB.

Use `registerPart` in `level-of-detail`, one part per room. Its `limit` is the largest projected side of `bounds` in pixels, so set `bounds` to the printer's box, or the largest model's where there is no printer. Give each room its own `batch`, because mixed levels in one batch all fall back to full. Today `select` is called only for the Arts court furniture, so milestone 6 must add the call for these rooms. Start with the reduced level for a printer under 120 pixels across and the far level under 24. The builder moves these until the switch cannot be seen.

## Milestones

```json
[
  {"title":"A dedicated office that fits its room","goal":"Plan and build one- to four-desk offices in the test rooms, with screens at a healthy distance, chair space, files, shelf and window rule. Deliver the fixture, cameras and check command."},
  {"title":"Bedroom desks and living-room corners for the right people","goal":"Work out who needs a place, choose the kind of place by the draws and fit rules, and furnish student and teen bedrooms and living-room corners."},
  {"title":"Working printers and webcams","goal":"Print real readable pages on both printers with paper, ink, jams and output limits, and give webcams a true call light and a cover the player can move."},
  {"title":"Work and study through the day","goal":"Seat fixture actors at places by each person's own hours, set up and clear kitchen-table work around meals, and keep night workers and late students at lit desks."},
  {"title":"Theft, damage, power cuts and saved state","goal":"Keep printers, pages and places correct through theft, breakage, power and network loss, failed loads, leaving, returning and reloading."},
  {"title":"Reduced detail and both cities","goal":"Qualify reduced levels, meet the frame and memory limits, and give every home in Waterloo and Kitchener its study places or a named reason."}
]
```

## Acceptance checks

These checks have not been run. The numbers were worked out from code, data and specs. Run them on Ralph in Chrome with Metal at 1,440 × 900, scale 1, on localhost with `?qa`.

- **Timed keys** (checks 8, 9 and 11) use a harness case: `when:"2026-10-06T13:00:00-04:00"`, `sky:"Clear"`, `seed:37`, a `pose` of `[x,z,yaw,pitch]` at the stance, the fixture in `fixtures`, and `game`, `fonts`, `terrain`, `pose` and `home-offices-and-study-rooms/settled` in `wait`. E goes down at tick 6, which is 100 ms, at 60 ticks a second.
- **All others** use an ordinary page: wait for `window.walk`, call `walk.freeze()` and `walk.waterloo.set({sky:'Clear',minute:780})`, mount, and await `settled()`. Capture after `walk.update(0,true)` and `walk.render()`.

Fixtures stand at the shell-kit test bay. The back wall is centred on (57.8, 55.1), in metres east and south. The floor is at 5.407 m and the ground at 5.207 m. W runs along x and D along z. The right wall, front wall and ceiling are left out for the cameras but still count in the plan. A mount wraps `physics.patioHeight` for its floor and `physics.closure` for its wall and furniture boxes, as `src/things/door-handling/qa.ts` does for the latter, and restores both on release. Positions are correct within 1 mm unless stated. Player views use the game's 55° outdoor lens, and I and V use 56°:

- **C, player camera:** `stand(57.8,58.1,0,0.15)`, with the camera near (57.8, 7.512, 62.896).
- **C3, player camera beside facing desks:** `stand(58.56,57.9,0,0.15)`, with the camera near (58.56, 7.512, 62.696).
- **C4, player camera for the shallow F4:** `stand(57.8,58.3,0,0.15)`, on the ground beyond its floor, with the camera near (57.8, 7.312, 63.096).
- **C5, player camera between F5's desks:** `stand(57.8,56.93,0,0.15)`, with the camera near (57.8, 7.512, 61.726). At C the body would overlap the front desks.
- **I, interior:** eye (57.8 + W/2 − 0.30, 7.007, 55.1 + D + 0.60), target (57.8 − W/4, 6.30, 55.40).
- **V, wide:** eye (63, 10.5, 62), target (57.8, 6.5, 55.7).

1. **Milestone 1, player view of one office.** Mount F1 and capture C and I. The room spans x 56.5808 to 59.0192. Expect an L desk from x 56.6008 to 58.1008, with its front edge at z = 55.1 + 0.020 + 0.750 = 55.870 and its top at 6.157 m. The tucked chair's centre is at (57.3508, 55.970). The two monitors are centred at x = 57.3508 ± 0.311, which is 57.0398 and 57.6618, with their faces at z = 55.1 + 0.020 + 0.300 = 55.420. A `cube-2x2` stands from x 58.1208 to 58.8858. The shelf and cabinet are on the left wall in front of the chair space.

2. **Milestone 1, wide view of two people.** Mount F3 and capture V and C3. Expect L desks on the back and front walls, both from x 56.6008 to 58.1008. A row along the left wall also fits, since 3,060 ≤ 3,352.8, but its window score is 1 against 0. The space between desks is 3,352.8 − 1,540 = 1,812.8 mm. With one chair occupied and one pulled out, 1,812.8 − 630 − 880 = 302.8 mm is left. The player's strip on the right is 59.0192 − 58.1008 = 0.918 m.

3. **Milestone 1, limits and sweep.** Call `plan` for one desk with no window. 1,540 × 1,650 gives L, 1,539.9 × 1,650 gives M, 1,240 × 1,500 gives M, 1,239.9 × 1,500 gives S, 940 × 1,450 gives S, and 939.9 × 1,450 gives none. Mount F5 and capture V. Expect M desks, because L needs 3,060 of the 3,048 width, and turned it needs 3,050 of 3,048. The sweep reproduces the Coverage table exactly.

4. **Milestone 1, failed and cancelled load.** Call `fail('desk')`, then mount F1. Expect one retry after 1 s, then a plain desk of the same size. Cancel another mount before it settles. Expect nothing in the room and the same geometry, texture and listener counts as before.

5. **Milestone 2, player view of a student bedroom.** Mount F2 and capture C and I. The room spans x 56.276 to 59.324. Expect an M desk from x 58.104 to 59.304 with its front edge at z 55.720. The row is 358 + 20 + 538 = 916 mm, so the monitor centre and seat are at x = 58.104 + 0.142 + 0.378 + 0.269 = 58.893. The tucked chair's centre is at z 55.820. The knee space ends at 59.265, inside the desk. Pull out the chair and expect no contact with the bed or wall.

6. **Milestone 2, wide view of a corner.** Mount F6 in a larger living room and capture V. Expect an S desk, a 24-inch monitor and an open 14-inch laptop in a row of 878 mm. The seat is 528 mm from the left end and 92 mm from the monitor centre. Change the laptop to the 15-inch and expect it closed, because 916 is more than 900. Make the nook 939.9 wide and expect the next kind in the list.

7. **Milestone 2, who gets a place.** Run `need` and the draws over the population file. Expect exactly the counts in the Coverage tables, in any visiting order. A person of 12 at school is `child` and one of 13 is `teen`. Force the place draw for a home worker with every kind available to 39, 40, 62, 63, 84 and 85, and expect office, bedroom, bedroom, corner, corner and table. Then declare an office and expect it for all six.

8. **Milestone 3, player prints a page.** In F1 with `computer('document')` and a sleeping laser with 10 sheets, stand 0.60 m in front of the printer and press E at 100 ms. Expect contact at 550 ms, `waking`, the sheet moving from 550 + 8,500 − 1,875 = 7,175 ms, and one finished page at 9,050 ms, each within one 60 Hz frame. Paper is 9. The page is this item's document layout for the owner of the lit screen. Repeat with a three-page job through `print`. Expect it 12,250 ms after it is accepted on the laser, and 31,000 ms on the inkjet. Take the pages, view them and read the first line.

9. **Milestone 3, faults at their limits.** Set the inkjet to 1 sheet and send two pages. Expect one page, then `paper-out`. Press E with the packet on the shelf. Expect the tray moving at contact + 0, open at + 400, 60 sheets at + 1,000 and closed at + 1,400 ms, and then the second page 8.0 s after it closes. Press W 300 ms after contact in a second run and expect no paper added. Set the output to 24 and send two pages: the first arrives and the second waits as `output-full`. Force a jam and clear it: one extra sheet is used. Send six jobs at once, with none started, and expect the sixth refused as `queue-full`.

10. **Milestone 3, wide and close views of a webcam.** Mount F1 with `computer('call')`. Capture V, and `view` from (57.0398, 6.75, 56.10) to the lens. The camera's centre is at x 57.0398 and y = 5.407 + 0.750 + 0.430 + 0.0145 = 6.6015 m, and its base touches the monitor. The light is on. Change to `document` and expect it off in the same step. Set the network off during a call and expect it off.

11. **Milestone 3, camera cover.** Stand at the desk and press E at 100 ms with the lens under the pointer. Expect contact at 550 ms and the cover shut at 670 ms, within one frame, with the call light still on. Press again and it opens. From behind the left wall no prompt appears.

12. **Milestone 4, player view of a kitchen-table day.** Mount F4 with its fixture actors and use `minute('2026-10-06', …)`, a Tuesday, for every time below. The game's own light stays at 13:00. The adult works 840 to 1,320 and `meals` has a dinner for four at 1,110 that is cleared at 1,149. Capture C4 at 838, 845, 1,100, 1,104, 1,110, 1,151 and 1,322. Expect bare, laptop open, laptop open, cleared, dinner only, laptop open and bare. Clearing runs from 1,110 − 8 = 1,102 to 1,103. No plate and laptop ever overlap. The laptop and notebook take 540 mm of the 600 mm place.

13. **Milestone 4, enough places.** Repeat with dinner for two. Four places less one in use leaves three, so expect the laptop to stay with its lid closed and its owner to eat at another place. With three eaters expect the same, and with four expect it cleared. At 16:45 expect the child's workbook and the teen's laptop on the table, and at 17:15 only the teen's things and the worker's.

14. **Milestone 4, wide view at night.** Mount F2 with a fixture actor as p0003. Call `walk.waterloo.set({sky:'Clear',minute:120})`, which darkens the scene but changes no date. Capture V at `minute('2026-10-06', …)` of 1,379, 1,380, 1,560, 1,589 and 1,590. Expect her at the desk with the lesson page lit at 1,380, 1,560 and 1,589 only. Run the count for 1,560 and expect 29 home workers and 21 students. Mount F1 as a 1,320 to 1,800 worker and expect the same at 1,560.

15. **Milestone 4, seat taken.** Seat the player in F1's chair at 538, using the seat action this milestone adds to the stand-in chair. Expect the fixture worker to stand by the desk at 540, show the one line once and leave, with no overlap, and `session` to name the next kind in the list. Leave the chair and expect him back at the desk in his next session.

16. **Milestone 5, player steals a printer.** In F1 send three pages, and at 9.0 s after acceptance pick up the laser with this milestone's pickup. Expect both hands used, the job cancelled, one stack of one page, and a theft recorded by Inventory's `take`. No resident reacts. Capture C while holding it. Put it down outside the fixture, wait for a durable save, and reload. The fixture room is gone, but expect this item to draw the stolen printer where it was left, from its Inventory place. Mount F1 again with the same IDs. Expect no printer on the shelf, and the stolen one with the same paper count.

17. **Milestone 5, power, network and return.** Start a five-page laser job, which needs 8.5 + 4 × 1.875 = 16.0 s. Cut power at 10.0 s, when one page is finished and the second is moving. Expect a stop in the same step. Restore it and expect page two after 8.5 s and the job done after 8.5 + 3 × 1.875 = 14.125 s, with six sheets used. Turn the network off during another job and expect it to finish and a new one to be refused. Release the room during a job, `advance(20000)`, mount again, and expect all pages with no sound.

18. **Milestone 5, wide view of damage.** Mount F1 and give the printer doses of 20, 6, 50 and 24, capturing V after each. Expect 80, 74, 24 and 0 points: working, ten times the jam chance, first page jams, and `broken`. Push the unbroken printer off its shelf in a new mount. Expect it to land on the floor, not pass through the chair or wall, and drop its sheets as one stack.

19. **Milestone 6, reduced detail.** Mount F1, F2 and F5 and force levels 0, 1 and 2 at the distance where this milestone's `select` call switches, moving back from C, or C5 for F5. Compare each with level 0 in the ordinary frame. Expect the outline to move less than 0.5 pixel and no channel to differ by more than 2 of 255. Walk across each threshold ten times and expect no flicker. The screens, pages and camera light agree at every level.

20. **Milestone 6, performance.** Use an ordinary page, because the harness replaces the clock. Mount F5 and call `stress()`, which adds one reduced room and 24 far rooms, all drawn. First measure the empty bay, since nothing here has been timed. Then time 600 renders at C5 and 600 at V, reading one pixel after each, and repeat C5 with `walk.waterloo.set({sky:'Rain',minute:1260})`. Repeat without this item's own models and subtract. These limits are chosen; if the empty bay already exceeds 16.7 ms, report that and judge the added time. Expect at most 27,500 added triangles, 14 main draws, two shadow draws, 18 MB of textures and a 95th percentile frame of at most 16.7 ms. Planning one home takes at most 2 ms. After 20 mounts and releases, geometry and texture counts return to their first values.

21. **Milestone 6, wide view of the city record.** Run `audit('waterloo')` and `audit('kitchener')`, and capture V of F1 to F6 side by side from `stress()` rooms. Every home has places or a reason, and planned, placed, unplaced and waiting are separate. Today expect 998 households as `awaiting-home`. No campus room is in the list.

22. **Milestone 6, real addresses.** When their interiors exist, visit blocks 219956329 and 565144326. When routines also give residents bodies at home, on Tuesday at 10:00 expect Ivo at his place with a laser printer in the home, and a webcam if his desk has a monitor. At 2:00 on 7 October expect Nora at a lit desk with no webcam. In each home capture a player camera and a wide view. Print a page, travel 1 km, return and reload, and expect the page still there. Neither interior exists today, so record this check as blocked and do not replace it with a fixture.

## Out of scope

- Desk, chair, gaming desk, standing desk and secretary desk models: `desks-and-office-chairs-home`.
- Computers, monitors, keyboards, routers and their pictures: `home-electronics`. Working programs: `laptop-desktop-shell` and `laptop-and-computer-use`.
- Typing, note-taking, dozing and pacing motions: `study-and-desk-work-actions`.
- Live video calls with other people, scanning, copying and faxing.
- Campus labs, libraries, workplaces and print shops, though they may use these models.
- Buying paper, ink and printers in shops: `economy` and the store items.
- Client rooms for home businesses: `home-business-occupations`. 3D printers: `3d-printing`.
