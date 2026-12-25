# Waiting room seating, check-in windows, number tickets and health notices

## Summary

Clinics, garages, service counters and offices get waiting rooms that look used and work as places to wait. The item supplies beam seats, armless chairs, side tables with magazines, glazed check-in windows, take-a-number dispensers with a number display, and printed health notices. A player can sit, pick up a magazine, take a paper number, hear it called and hand it in at the window. In the 7 existing rooms with rows of separate chairs, 77 waiting places change from coloured boxes to modelled seats. The item also gives the layout generator a furnishing list for clinics, dentists, vets, garages, service counters and offices. Reception counters themselves belong to office-furniture, and this item supplies the window that stands on them.

## References

Researched on 24 December 2026. I opened six pages: the beam, armless chair, ticket window, sign, floor stand and Toronto contractor. The others rest on search results and say so. I watched no video and timed no footage.

- [Upholstered three-seat beam](https://instockchairs.com/3-seater-c10948.html), undated product page. It gives 70.25 × 27 × 31.5 to 32 in, a seat height of 17 to 17.5 in and a shipping weight of 83 lb. Take 1.784 m wide, 0.686 m deep, 0.80 to 0.81 m high, 0.432 to 0.445 m to the seat and 37.6 kg. Take chrome arms and legs on one heavy steel beam.
- [Armless healthcare guest chair](https://www.officechairsusa.com/lesro-chat-armless-healthcare-guest-chair/), undated product page. It gives 21 × 23 × 32 in, an 18 in seat, a welded steel tube frame and rear legs that hold the back off the wall. Take 0.533 × 0.584 × 0.813 m, a 0.457 m seat and the splayed rear legs.
- [Ticket window](https://covenantsecurityequipment.com/products/ready-access-503-ticket-teller-transaction-window), undated product page. It gives frames 24 to 80 in wide, 33.75 in high and 4 in deep, 1/4 in clear tempered glass, a steel speaking port and a deal tray. Take 0.610 to 2.032 m wide, 0.857 m high, 0.102 m deep and 6 mm glass.
- [Drop-in deal tray](https://www.ready-access.com/503-ticket-teller-cashier-window-deal-tray/), undated. I read its figures in a search summary, not on the page: a 12 × 10 in transfer area, 1.875 in deep. Take 0.305 × 0.254 × 0.048 m.
- [Take-a-number sign](https://www.webstaurantstore.com/turn-o-matic-106000100-please-take-a-number-sign/730SIGNENG.html) and [dispenser floor stand](https://www.webstaurantstore.com/turn-o-matic-100005010-53-floor-stand-for-d80-and-d900-ticket-dispensers/730STANDFLOR.html), undated product pages. The sign is 14 1/8 × 8 1/4 in and the stand is 53 in high. Take 0.359 × 0.210 m and 1.346 m. Take no brand name, drum shape or artwork.
- [Ticket roll listing](https://www.amazon.co.uk/Microframe-Corporation-3-Digit-Tickets-Dispenser/dp/B004GEYYYY), undated. Its title in search results says 3,000 tickets to a roll. Take that count.
- [Ontario walk-in clinic waiting rooms](https://renoethics.com/designing-patient-friendly-waiting-areas-in-walk-in-clinics/), a Toronto contractor, 18 May 2023. It recommends 2.3 to 2.8 m² of clear floor for each seated patient, seats 450 to 480 mm high, a 900 × 1,200 mm wheelchair space, an 820 mm accessible counter and signs centred at 1,500 mm. Take those numbers for generated rooms.
- [Ontario Regulation 191/11](https://www.ontario.ca/laws/regulation/110191), sections 80.41 and 80.43. I used a search summary, because the page refused my request. New waiting areas with seats fixed to the floor need accessible spaces for 3 percent of the seating and at least one. Take that count.
- [Public Health Ontario, clinical office practice](https://www.publichealthontario.ca/-/media/documents/B/2013/bp-clinical-office-practice.pdf), 2013. From a search summary, because I could not extract the text: reception staff should be behind a barrier, coughing patients should wait 2 m from others and signs should ask them to say so. Take the subjects of the notices, never the wording or art.
- [An inaccessible hospital in GTA V](https://sportskeeda.com/gta/gta-5-s-inaccessible-hospital-shows-glimpse-details-rockstar-put-mission), undated. The page refused my request, but a search summary says most hospitals in the game are shut to players. Aim higher, with a waiting room that works.

I found no dated photo of a local clinic or garage waiting room, so the mix of models in each room is chosen. A later photo should overrule it.

## Player experience

I walk into the clinic and see padded seats joined on one steel beam, with scuffed white arms and thin dark gaps between the pads. Two rows of black chairs stand back to back. The staff member sits behind real glass with a steel speaking port and a dished tray. A small dispenser on the counter has the next paper ticket sticking out. I press E, my hand takes the paper, it tears, and the next one feeds out. My ticket says 47 and the display over the counter says 46.

I sit down. The beam does not move under me and nobody can take my place. I stand, pick up a magazine from the table, turn a page and put it back a little crooked. A chime sounds, the display blinks 47 and the clerk says my number. I walk to the window and slide the ticket into the tray. If I wander off, the clerk calls once more and then moves on, and my ticket is worthless.

The bad version is a row of boxes that overlap at the knees, a poster of blank coloured rectangles, a screen that counts up when I press a button, and glass that a thrown chair passes through.

Judge these from the player camera at 1 to 6 m: the gaps and bevels of the seats, the thickness of the glass edge, whether a notice heading can be read up close, and whether the ticket in the hand matches the machine.

## Behaviour and numbers

All lengths are metres and all times are simulation milliseconds unless stated. "Chosen" marks a design decision.

### Models

| Model | Width × depth × height | Seat or top | Mass | Notes |
|---|---|---:|---:|---|
| `beam-2` | 1.238 × 0.64 × 0.81 | 0.445 | 28,000 g | two places |
| `beam-3` | 1.827 × 0.64 × 0.81 | 0.445 | 38,000 g | three places |
| `beam-4` | 2.416 × 0.64 × 0.81 | 0.445 | 48,000 g | four places |
| `chair-pad` | 0.53 × 0.58 × 0.813 | 0.457 | 7,500 g | padded, armless, steel tube |
| `chair-poly` | 0.50 × 0.50 × 0.81 | 0.457 | 4,500 g | moulded plastic, armless |
| `table-round` | 0.50 across × 0.47 | 0.47 | 9,000 g | wood top on one post |
| `table-square` | 0.50 × 0.50 × 0.45 | 0.45 | 8,000 g | laminate |
| `table-glass` | 0.753 × 0.462 × 0.403 | 0.403 | 12,000 g | glass top, four legs |
| `table-low` | 1.553 × 0.783 × 0.549 | 0.549 | 32,000 g | oak box |
| `magazine` | 0.213 × 0.276 × 0.004 | none | 150 g | 12 covers |
| `window-bay` | 0.610 to 1.300 × 0.102 × 0.857 | none | 22,000 g | one glazed bay |
| `dispenser-counter` | 0.23 × 0.28 × 0.40 | none | 2,500 g | stands on a counter |
| `dispenser-stand` | 0.36 × 0.36 × 1.75 | none | 9,000 g | 1.346 stand, dispenser and sign |
| `dispenser-kiosk` | 0.521 × 0.465 × 1.813 | none | 45,000 g | the Health Services machine |
| `number-display` | 0.42 × 0.09 × 0.24 | none | 2,000 g | two digits, each 0.13 high |
| `notice-letter` | 0.216 × 0.279 | none | 5 g | printed sheet |
| `notice-tabloid` | 0.279 × 0.432 | none | 9 g | printed sheet |

Beam places are 0.589 apart, the pitch of the padded rows now in the walk-in clinic. Width is 0.589n + 0.06, so three places give 0.589 × 3 + 0.06 = 1.827, close to the 1.784 of the reference. The seated body in the furniture contract is 0.5 wide, which leaves 0.589 − 0.5 = 0.089 between neighbours. A row longer than four places joins modules. Five is 3 + 2 and six is 3 + 3. Joined modules share one end arm and foot, so the second module is built without its first 0.06 and the pitch stays 0.589 across the joint. The whole row is still 0.589n + 0.06, which is 3.005 for five places and 3.594 for six. The model never builds a one-place beam. Masses are chosen from the 37.6 kg reference as 8,000 + 10,000n grams.

The other sizes come from the references or the present rooms' solids. Magazine size (a common trimmed page) and dispenser body size (the only listing's height seems to include its bracket) are chosen. `chair-poly` is 0.50 deep because two banks in the eye clinic stand back to back with centres 2.0 − 1.476 = 0.524 apart, which leaves 0.024 between them.

Every solid is the model's own footprint except in the converted rows, which keep their present width and depth, and one solid for each row, so routes stay the same. The solid height drops from 0.963 to 0.82 for a beam, because the old value left air above the back.

### Sitting

Each place is its own sit point with its own space ID, using [furniture-interactions](furniture-interactions.md). With E pressed at 0 and an approach of A, contact is at A + 250 and the player is settled at A + 450. Standing takes 350. The shortest approach is 300, so the shortest sit is 300 + 450 = 750. The stance is 0.64 in front of the place's centre, chosen as half the 0.66 solid, the 0.30 body radius and 0.01 spare. Today `Life.act` in `src/life.ts` sits and stands in the same call with no approach, and only the 328 shift takes time. Milestone 1 adds the timed approach, contact and stand in its adapter and leaves direct `Life.act` calls instant, because the unit tests use them.

Places on one row are linked left and right, including across joined modules, so A or D shifts one place in 328. `Room.row` makes those links from the seats created inside its callback. Of the clinic rows only the one at (−3.136, 4.643) is inside `r.row` today, so shifting on the others is new. Do not wrap them in `r.row`: it sorts the seats the other way round, which renumbers saved seat damage, and it moves the patron of a three-place row from the end to the middle. Inside `waitingRow`, keep the point that `r.seat` returns and, for each free neighbour at j − 1, set `previous.left = seat` and `seat.right = previous`, the same rule as `Room.row`. A patron breaks the chain. The separate `waitingChair` chairs, 0.818 or more apart, stay unlinked as they are now. Shifting stops at a taken place and at the end of a row.

A beam is fixed to the floor. Sitting on one place moves the padding down by 0.015, chosen for thin foam on steel, and moves nothing else. `chair-poly` has no sag. A seat with an occupant offers nothing to anybody else. When the occupant stands, the place frees at the end of the 350 stand, and only then can the queue grant it to the next resident.

Beams cannot be picked up. The chairs weigh under 20,000 g and are under 1.2 long, so they get a two-hand grip set. Lifting starts only when pick-up-and-hold exists, and no chair can be lifted today. A chair in a converted row shares its solid with its row, so it stays fixed. A chair with a person on it cannot be lifted.

### Tables and magazines

A table holds up to four magazines. Fill it with `1 + hash(tableId, 'mags') % 4`, which gives 1 at the smallest remainder and 4 at the largest. Cover index is `hash(tableId, slot) % 12`, moved on by one while it repeats a cover already on that table. Each lies at a yaw of `(hash % 41) − 20` degrees, from −20 to 20. Tables under 0.47 across hold at most two.

- **Pick up.** E on a magazine puts it in one hand through pick-up-and-hold. The hand meets it at A + 150 and it leaves the table at that moment.
- **Read.** Left click with a magazine in hand opens it at the middle in 400, chosen. Left click again turns one page in 300. There are three spreads. After the third, the next click closes it. The spreads hold pictures and headlines that can be read at arm's length. No text panel opens.
- **Put down.** The ordinary place action lays it on any clear support. It keeps the yaw of the hand, so a tidied table slowly becomes untidy.
- **Take away.** Leaving the premises with it moves a business's property. This item then commits a `take` change to inventory-and-ownership, which needs a case and a location and records the theft. Read the magazine's revision with `preview` just before the commit, because an old revision is refused. Inventory stores no price, so this item's catalogue holds the value of 200 cents, chosen as an old copy. Inventory sizes are whole millimetres and grams, so paper is recorded as 1 mm thick.

A person sitting may do all of this from the seat if the table is within the 1.77 reach.

### Check-in window

A window stands on a counter top between 0.72 and 1.16 above the floor. The lowest value fits a lowered desk and the highest fits the walk-in clinic's top at 1.129 + 0.051 ÷ 2 = 1.1545. A counter run is divided into `n = ceil(run ÷ 1.300)` equal bays. Runs of 0.610 and 1.300 give one bay, and 1.301 gives two of 0.6505. A run under 0.610 gets no window.

Each bay has a painted steel frame, one 6 mm sheet of clear tempered glass, a speaking port 0.15 across and a deal tray. The port is centred 0.32 above the counter. On a 1.1545 counter that is 1.4745, near the mouth of a standing adult. On a 0.82 counter it is 1.14, near the mouth of a seated one. Both are chosen. The tray opening is 0.305 wide and 0.048 deep and lies below the glass, so the sheet itself has no gap that a hand can pass through.

- **Body contact.** The glass and frame are solid. A walking or running player stops at the counter and the glass does not move. Today one solid 1.487 high covers the counter and its low screen. Lower that solid to the counter top at 1.1545 and give each bay its own solid from there to 2.0115, added after every existing `block` so saved furniture numbers do not change.
- **Things thrown.** Each sheet is one DamageModel part with the profile `tempered` and 100 condition points. That profile loses 5 points for each point of dose, so a dose of 20 breaks a whole sheet and 19 leaves 5. Register the part once. Glass drawn through `r.glass` is registered automatically as a room pane with the profile `glass`, so draw these sheets from this item's own buffer instead. At 0 the whole sheet breaks into small blunt pieces, as tempered glass does, through breakage-and-debris. The thrown object loses the speed that breakage-and-debris assigns. That feature has a spec but no code. Until it exists, hide the sheet, remove its solid, draw 24 small pieces that fall for 600 and vanish, both chosen, and leave the thrown object's speed unchanged. The frame and tray stay.
- **After breaking.** The opening is 0.857 high above a counter. It accepts thrown objects and shots. Climbing through it is left to the traversal owner, and with no such rule it stays closed to bodies.
- **Sight and sound.** Residents must see through clean and cracked glass, and today they would not. `src/things/perception/scene.ts` turns every barrier or sight box that a ray crosses into a `wall` layer that blocks it, and only car windows give a `clear` layer. In Milestone 2 add an optional `clear` flag to `Barrier` in `src/physics.ts` and let that loop give the layer kind `clear` for it. Set the flag on the four sheets only. The frame stays opaque. In a shop every `r.m.box` also adds an opaque sight box, so never draw a sheet that way. `Life` tests reach against the same barriers, so the tray point lies on the public side of the glass. Speech passes at full level within 1.5 of the port, chosen, by registering the port with the audio system's `surface` call as an `opening`. Register the sheet there as `glass` with a `replacement` shape, which has a strength of 0.5. Without it the sheet's own solid counts as a wall with a strength of 1.
- **Repair.** DamageModel's own repair sequence returns the sheet: booked, working, finished, authorized by the part's owner, with `replacement` and `clear` set because the sheet is at 0. It is refused while a body stands in the opening, and is tried again 60,000 later, chosen. The premises' maintenance record will own the booking. Until one exists, this item books it at the next opening time after 24 game hours, chosen. business-hours-and-staffing has no code, so until it exists every station here opens at 09:00 and closes at 17:00 each day, chosen.

### Number tickets

One queue belongs to one service station. Numbers run from 1 to 99 and then return to 1, the rule the Health Services machine already follows with `value % 99 + 1`. So 98 gives 99 and 99 gives 1. A new station starts with the last issued number at `1 + hash(stationId, date) % 99`, and the display shows the same number, meaning nobody waits. At most 98 tickets may be outstanding, so no two live tickets share a number. A 99th request finds the machine out of paper.

`dispenser-counter` and `dispenser-stand` have a paper tongue that is always showing 25 mm of the next ticket. Times below start when the hand starts to move, after any approach.

| Time | Pull dispenser | Kiosk at Health Services |
|---:|---|---|
| 0 | E accepted | E accepted |
| 127 | fingers take the tongue and it starts to slide | button starts to go in |
| 249 | paper tears, number is issued, contact sound | number is issued, display changes |
| 323 to 813 | hand draws the ticket away | ticket slides out |
| 749 | next tongue fully out, machine free | |
| 2,789 | | ticket hidden, machine free |

The kiosk column copies the present code in `src/west-health-lobby.ts`.

- **Holding E** does nothing extra. One press gives one ticket.
- **Releasing E** early changes nothing, because the press has been accepted.
- **Pressing again** before the machine is free is ignored and not buffered.
- **Cancel or a hit before 249** issues nothing. The tongue slides back in 100.
- **Cancel or a hit from 249 onward** keeps the number. The ticket falls to the floor and can be picked up.
- **Contact lost.** If the hand cannot reach at 249 the action ends as a miss with no number.

One actor may hold one live ticket for a station. A second pull hands out a new number and voids the first, so nobody can fill the queue. A pull with a full hand is allowed, and the ticket goes to the pocket. If inventory refuses because both pocket slots are full, the ticket falls at the player's feet and can be picked up. The number is still issued.

A ticket is an inventory object of 1 g, 45 × 75 × 1 mm, with no value. Its number is printed on it. A voided ticket keeps its print and is litter.

### Being called

The clerk calls only while the station is open, a worker is behind the window and no customer is being served.

1. The first call comes 20,000 after the later of the pull and the last customer leaving. This is chosen so that a player has time to sit down.
2. The display changes and blinks three times, 250 off and 250 on, so it is steady after 1,500. A two-tone chime sounds at 880 and 660 Hz, 180 each. The clerk says the number through voice-pipeline, with a subtitle. `connect` in `src/things/voice-pipeline/consumers.ts` throws for any consumer outside its fixed list, and this item is not on it. Milestone 3 adds `waiting-room-furniture` to that list. No recorded numbers exist, so until they do the caption and chime carry the call alone.
3. The caller waits 60,000. At 30,000 it repeats the chime and the line once.
4. The holder answers by standing within 1.2 of the port and pressing E. The hand puts the ticket in the tray at A + 150. At that moment the ticket is accepted and leaves the inventory. While a called ticket is held, this action ranks above Talk to the clerk, which also uses E and reaches 2.95.
5. At 60,000 with no answer the number is missed. An answer at 59,999 counts and one at 60,000 does not. The missed holder may take a new number.
6. The station's own service begins. Until a service owner registers one, the clerk looks at the ticket, says the visitor can take a seat, and is free after 30,000, chosen.

The display always shows the number last called. It never moves because somebody took a ticket.

This item's own station decides whose turn it is, strictly in order of pull, for the player and residents alike. Do not use the FIFO queue in furniture-interactions for turns. The player never joins that queue, and it sorts simultaneous requests by actor ID. Residents use it only to share a seat. Residents who can walk wait in a free seat and stand when called. No resident walks into these rooms today, so only a test control or a later routine brings one. The fixed seated figures, including the clerk, cannot stand, so they never hold tickets. They stand for people with an appointment. In a room with only fixed figures the player's number is always the next one.

Health Services is separate. `src/recovery.ts` decides whether its machine may print and when the booking is seen. This item changes that machine's look and nothing in its rule, and it adds no calling display there.

### Health notices

There are 12 original faces: cough and sneeze cover, wash hands, tell the desk about fever, masks at the desk, flu shot season, bring your health card, missed appointments, be kind to staff, ask about medicines, tick checks, quit smoking help and hours and holidays. Garages and offices use the last one and four plain ones: customers past this point, payment methods, winter tire bookings and Wi-Fi. That makes 12 + 4 = 16 faces.

Each is a printed sheet drawn 0.2 mm thick with a slight curl of 3 mm at one lower corner, held by tape, pins or a frame. On a bare wall, centre a single sheet 1.50 above the floor. On an existing board, keep the board and centre the sheets on its own height, because the clinic boards span 1.1465 to 1.7655 and the Akkila boards 1.305 to 2.347. Two letter sheets hang side by side with centres 0.15 left and right of the board's centre. They cover 0.30 + 0.216 = 0.516 of the 0.657 clinic board and leave 0.084 between them. Two rows, where a board is tall enough, are 0.15 above and below its centre and leave 0.30 − 0.279 = 0.021 between letter sheets.

The body text is at least 6 mm high and the heading at least 24 mm. On screen, text needs about 10 pixels of height, chosen. A 540-pixel view at 56 degrees shows 540 ÷ (2 × d × tan 28°) = 508 ÷ d pixels a metre. The heading therefore reads up to 508 × 0.024 ÷ 10 = 1.22 m and the body up to 0.30 m. A screen 1,080 pixels high doubles both distances.

Choose faces by station type, then by `hash(boardId, slot)`, with no repeat within 6 m. If more slots than faces lie within 6 m, leave slots empty. Dates follow the game date: flu shots from October to January and tick checks from April to October.

A notice is not a prompt. The player reads it by looking. It can be torn off with E, leaving two tape marks, and becomes litter of 5 or 9 g. Staff put back a missing notice at the next opening. No resident is told or reacts: gossip in the game carries only the station shove story.

### Rooms made by the generator

Seats follow floor area. `n = clamp(floor(area ÷ 2.5), min, max)`, where area is the waiting area in m² and 2.5 lies inside the 2.3 to 2.8 range.

| Place | Min | Max | Seats | Table | Window | Tickets | Notices |
|---|---:|---:|---|---:|---|---|---:|
| Walk-in clinic or doctor | 4 | 29 | beams, padded chairs | 1 for 8 seats | yes | yes | 6 |
| Dentist | 3 | 12 | padded chairs | 1 | no | no | 3 |
| Vet | 3 | 10 | plastic chairs | 1 | no | no | 3 |
| Garage or tire shop | 2 | 8 | beams or plastic chairs | 1 | no | no | 3 |
| Service counter | 3 | 24 | beams | none | yes | yes | 3 |
| Office or bank | 2 | 8 | padded chairs | 1 | no | no | 1 |

All of these limits are chosen, with 29 taken from the size of the walk-in clinic. At 0 m² a clinic asks for 4 and the layout then refuses what does not fit. At 10 m² it asks for 4, at 72.4 for 28 and at 72.5 or more for 29. "1 for 8 seats" means `ceil(n ÷ 8)`, so 4 seats give 1 and 29 give 4.

Keep `max(1, ceil(0.03n))` clear wheelchair spaces of 0.90 × 1.20 beside the seats. For 2 to 29 seats this is 1. Keep 0.90 clear in front of every seat and 1.20 on the main route, which are the values in [shop-layout-generator](shop-layout-generator.md). In a clinic, put one seat or space 2.0 from all others for a coughing patient if the room is at least 25 m². If fewer than the minimum fit, place what fits, report the shortage and never overlap.

## States and edge cases

- **Loading.** A room first shows the present drawn furniture with working seats. When every model for that room is ready, all pieces change in one frame. A failed file leaves the old shapes, logs one warning and tries once more at the next entry. If one model fails, only its kind keeps the old shape. Today `Room.render` merges everything drawn through `r.m`, walls included, into one mesh, and `Furnishings` instances each prop, so an old chair cannot be hidden alone. Milestone 1 draws the old shapes of each kind into a separate fallback batch for each room and hides it in the frame the models appear.
- **Startup.** An error thrown from `setup`, or an ID in `requires` that does not exist, stops every feature and the map. Start each model load without awaiting it and catch its error. List only features present in `src/things` in `requires`. `get` works only for those, so choose the adapter for a missing feature without calling `get`.
- **Late result.** A file that arrives after the room was left is released and draws nothing.
- **Stop and restart.** The host cannot restart one feature alone: `restart` stops and starts them all. An exception in this item's `update` releases only this item and the features that require it. In both cases teardown seats nobody anew, leaves a seated player seated on the old shape, shows the fallback batch, drops queued calls and removes every listener. Starting again reads the saved queue.
- **Two people for one seat.** The first accepted reservation wins. The other gets a refusal and the prompt moves to the next free place.
- **Seat broken while used.** Each place already has its own damage part. At 0 points that place is withdrawn and the occupant stands up. The other places on the beam keep working. The row's one shared solid is a separate part, and the damage model ties every seat within 0.48 of it to it. If that solid reaches 0, every place in the row is withdrawn. Keep both rules.
- **Closing time.** At closing, the station voids open tickets and the display goes dark. A customer already at the window finishes.
- **Clerk absent.** Pulling still gives a number. No call is made until a worker returns, and the 20,000 wait starts then.
- **Player arrested, knocked down or driven away.** The ticket stays live until its call runs out.
- **Clock jump.** Sleeping past the call or closing voids the ticket. No missed calls play on waking.
- **Power cut.** No feature reports a power cut today. `power(id, on)` is the hook for home-utilities-and-hvac or a later owner, and power stays on until one calls it. When it is off, the display goes dark. The pull dispenser is mechanical and works. The clerk speaks the number without a chime.
- **Roll.** A roll has 3,000 tickets. Staff change it at opening if fewer than 100 remain. At 0 the tongue is gone and the dispenser offers nothing.
- **Save.** Save the station's last issued and last called number, live tickets with holder and pull time, the roll count and missing notices. Inventory saves moved chairs, magazines and tickets, and DamageModel saves broken glass, so this item stores neither a second time. It keeps only the hour the glass broke. Do not save gestures or sounds. `accepts` judges the whole save, so it only checks that the value is an object. `setup` then checks each row, ignores a bad one, keeps it unread, and that station starts fresh.
- **Walls, doors and floors.** Notices and displays need an opaque wall and are refused on glass. No piece may stand in a door's sweep. Beams need a level floor within 0.005 across their feet. A seat or ticket cannot be used through a wall or closed window, but a tray can be used through its own window.
- **Reduced motion.** The display changes without blinking.

## Interfaces

### This feature

Code lives in `src/things/waiting-room-furniture/`, Blender scripts and check tools in `tools/things/waiting-room-furniture/`, and models in `public/assets/things/waiting-room-furniture/`. The service is `WaitingRooms`.

- `furnish(room, plan)` places pieces and returns a disposer.
- `programme(type, area, frontage)` returns the table row above as counts, for shop-layout-generator.
- `window(counter)` returns the bays for a counter, with the port, tray and public side.
- `station(id, hours, clerk)` creates a queue. `pull(id, actor)`, `answer(id, actor)`, `call(id)`, `power(id, on)`, `read(id)` and `subscribe(id, listener)` work on it. `read()` without an ID returns adapters and total bytes. Events are `issued`, `called`, `recalled`, `answered`, `missed`, `voided` and `closed`.
- Any call with an unknown station, room type or model throws a `RangeError` that names it. Listeners run after the change is stored, each in its own `try`, so a failing one stops no other. A listener must not wait or do long work.
- `serve(id, handler)` lets a service owner replace the default 30,000 service. The handler returns when the customer is done.

### What it needs

| Need | Used for | If it is missing |
|---|---|---|
| furniture-asset-contract | definitions, fit, seats, grips, damage parts | local adapter with the same calls. I found no code for it in `src/things` |
| furniture-interactions | sit, stand, shift, FIFO queue | local adapter over `Room.seat` and `Room.row`. No code found |
| shop-layout-generator | generated rooms | fixture rooms built by this item's check tool |
| office-furniture | counters | windows stand on the counters already drawn |
| pick-up-and-hold | magazines, chairs, tickets | local adapter with the same E, left click and place actions, for tickets in Milestone 3 and for magazines and notices in Milestone 4. Chairs stay fixed. No code found |
| breakage-and-debris | falling pieces, speed lost | the simple pieces described under Check-in window. No code found |
| business-hours-and-staffing | opening, closing, clerk on duty | 09:00 to 17:00 daily, with the clerk present when the room has its seated clerk. No code found |
| perception, audio-system | the `clear` barrier flag, the port `surface` | both present in `src/things`. The flag is new and Milestone 2 adds it |
| inventory-and-ownership, damage-model, voice-pipeline, localized-text-system, sign-face-generator, material-library, asset-pipeline, capture-harness, game-clock, interaction-arbitration | present in `src/things` | not applicable |

Every adapter reports its name in `WaitingRooms.read()`, so a check can say which one ran.

### Existing code

- `src/shopgoods.ts`: `waitingRow` keeps its signature, its patron index and its order of seats. `clinic` changes four things. The two black rows are now at z 4.412 facing −z and z 3.798 facing +z, so by the code they face each other with solids that overlap by 3.798 + 0.33 − (4.412 − 0.33) = 0.046. Move the first call to z 4.886 facing +z and the second to z 4.226 facing −z, and keep the two calls in their present order. Their solids then just touch, since 4.886 − 4.226 = 0.66. 4.226 − 0.33 − 2.996 = 0.90 is clear to the counter and 7.244 − 5.216 = 2.028 is clear to the front row. The side row at (4.559, 5.811) overlaps the front row by 5.811 + 1.4725 − 7.244 = 0.0395, so move its centre to z 5.70. Its solid then ends at 7.1725 and its 3.005-long beam at 7.2025, both short of 7.244. A script that rebuilt the point grid at these positions gave the 25 seats the same numbers, so saved seat damage stays on the right seat. The counter at (3.419, 2.655) has its public panel on the staff side, so change its yaw from pi to 0. The low screens on both counters become windows. The two counter solids overlap at their shared corner and stay so.
- `src/eye-clinic.ts`: `seats` keeps its four banks of six inside `r.row`, as `chair-poly`. The pitch is 0.537, except 0.537 + 0.281 = 0.818 between the third and fourth places. Its table becomes `table-glass` with the same solid.
- `src/shops-west.ts`: `waitingChair` must keep the patron chance, seat and sight line that `r.prop('chair-blue')` makes, but that call always adds the blue chair to the room's `Furnishings` as well. Add an option to `Room.prop` that sends the drawn chair to the fallback batch and leaves the rest unchanged, then draw `chair-pad`.
- `src/east.ts`: the five waiting `chair-grey` in Akkila Dental become `chair-pad`. The staff chair stays. The two `Waiting notice` boards hold real sheets.
- `src/west-health-lobby.ts`: `dispenser` draws the kiosk model. Keep `HS ticket`, `HS button`, `HS number`, the start at 12, the radius 1.61, the `push` motion and `machine.clinic={display}`. `src/recovery.ts` finds this point at (−334.3295, −54.38136), sets `contact` on it and restores its number with `display`. Moving the point would break a saved booking.
- `src/city-lester-service.ts`: Truwell's one-digit machine becomes a `dispenser-counter` and a two-digit `number-display`. Today a press advances its screen from 0 to 9 and round again. End that, because the display shows the number last called. Keep the names `Ticket` and `Queue number` and the action label. `tests/city-retail.test.mjs` expects `Ticket` to have moved 227 ms after the press. The tongue starts at 127, so it passes. The same test expects exactly one service point in that room, so magazines and the answer point register with the resolver and not with `room.activity`.
- `src/west-furnish.ts`: `notice` keeps its frame and header. For the title `CAMPUS WELLNESS` it draws real sheets. Keep all its `rnd` calls so later random choices do not change. Other titles stay as they are.
- `Room.prop` keeps its chance rules, and `room.patrons` keeps its order, because resident IDs come from that index. The damage model numbers room seats by the order of the 12 m grid cells in `activity.points`, not by creation order, so check the numbers in a script before moving any seat. It numbers low solids by the order of `block` calls and glass by the order of `r.panes`, so add new ones after existing ones.
- Tests that touch these files are `west-health`, `health`, `recovery`, `eye-clinic`, `city-retail`, `shops`, `shops-seats`, `shops-nuri`, `shops-east`, `shops-art`, `shops-turn` and `shops-photos`, each as `tests/NAME.test.mjs`, and the played script `tests/recovery-play.mjs`. `tools/shop-art.mjs` draws the flat art on the present notice boards. Keep it for the fallback. Expected seat counts do not change. No file is deleted.

### Neighbours

- [sofas-and-armchairs](sofas-and-armchairs.md) owns every `seat-*`, `sofa-*` and `softSeat` piece, also in waiting rooms. This item never converts one, so no piece has two owners.
- office-furniture owns reception counters, desks and task chairs.
- clinic-and-dental-office-interiors uses `furnish`, `window` and `serve`.
- auto-repair-and-tire-shops, car-dealerships and job items that run a front desk use `programme` and `furnish`.
- restaurant-seating owns chairs at dining tables. Exam chairs belong to the clinic item.

## Coverage

On 24 December 2026 I ran a short script over `src/shopgoods.ts`. It added the place counts in the `waitingRow` calls and printed `"walkin":29`. I worked out the other rooms by reading their loops.

| Room | Places now | Becomes |
|---|---:|---|
| Waterloo Walk-in Clinic, block 39606061 | 6 + 5 + 4 = 15 padded | `beam-3` × 3, `beam-2`, `beam-4` |
| same | 3 + 3 + 4 + 4 = 14 plain | `chair-pad` |
| Eye clinic, block 133938874 | 2 × 2 × 6 = 24 | `chair-poly` |
| Akkila Dental | 5 | `chair-pad` |
| Waterloo Park Dental | 2 + 4 = 6 | `chair-pad` |
| SHORE Centre reception (`SHORE`) in `src/shops-west.ts` | 4 + 4 = 8 | `chair-pad`, `table-low` |
| Westmount pharmacy | 3 | `chair-pad` |
| Pedi N Nails, `salon` in `src/shops-west.ts` line 138 | 2 | `chair-pad` |

The total is 29 + 24 + 5 + 6 + 8 + 3 + 2 = 77 places in 7 rooms. Milestone 1's tool must print this table from the built rooms and explain any difference.

These rooms get other pieces only, because their seats belong to sofas-and-armchairs:

- Truwell: dispenser, display, `table-square` and three notices.
- Icon Dental, Universal Ave Dental and Health Services: `table-square` or the present tables with magazines, and notices.

The walk-in clinic gets four window bays. The counter 2.536 long runs from z 0.284 to 2.820, but the other counter crosses its end from z 2.3145. Its window stops there, so the run is 2.3145 − 0.284 = 2.0305 and takes ceil(2.0305 ÷ 1.300) = 2 bays of 1.015. The other counter keeps 0.325 at its low-X end, X 2.3745 to 2.6995 in the room's frame, for a dispenser and gives 2.089 − 0.325 = 1.764 to 2 bays of 0.882. Its display hangs from the ceiling above that counter, with its centre at 2.25.

Real notices number 3 × 2 = 6 in the walk-in clinic, 2 × 2 = 4 in Akkila, 3 in Truwell, 3 in Icon, 3 in Universal Ave, and 18 + 16 + 16 = 50 slots on the three Health Services boards. The no-repeat rule leaves many of those 50 empty.

I found no garage or tire shop interior in `src/`. auto-repair-and-tire-shops counts 36 repair and 7 tire shops in Waterloo and 66 and 3 in Kitchener, so 36 + 7 + 66 + 3 = 112 rooms will ask for the garage row. The clinic item lists 45 dentists, 32 doctors, 25 clinics and 10 vets, also 112. All use the same rules in both cities. Until those rooms exist, four fixture rooms stand in for them and are listed as fixtures, never as finished places.

## Art direction

A waiting room is cheap, tough and wiped down daily. The beam is one square steel tube with two cast feet. The pads are vinyl with welded edges and a 0.012 bevel, and the arms are painted steel worn to bare metal at the front. Keep the present orange, pink and purple pads in the walk-in clinic, since the room's floor tiles match them. `chair-pad` is dark vinyl on satin steel. `chair-poly` is one curved shell with a hand slot in the back and a moulded texture.

Wear follows use. The two places nearest the door and the window are the most polished. Give 1 pad in 10 a short split at the front edge with pale foam. Gum, crumbs and scratches stay below 2 percent of any surface.

Glass shows a green edge, faint wipe marks at low light angles and fingerprints around the tray. The tray is brushed steel with a dished floor. The dispenser is a rounded plastic body with a paper slot and a small printed arrow. The display is a black case with red digits that light the counter faintly.

Magazine covers and notices are drawn for this game. Use invented titles on gardening, cottages, hockey, cooking and cars. Copy no real masthead, photograph, public health design, coat of arms or logo. Paper has creased corners. Text is printed into the sheet's own colour texture, so it takes the room's light.

Use the material library parents `plastics`, `metals`, `wood` and the library's glass. Register each finish once with `registerFinish` and pass the release to `ctx.onCleanup`.

Judge every model beside `campus-bench` in the asset pipeline's lighting. The file is `public/assets/campus-bench.glb`.

| Model | L0 | L1 | L2 |
|---|---:|---:|---:|
| `beam-n` | 300 + 700n | 100 + 200n | 40 + 90n |
| chair | 1,400 | 500 | 160 |
| table | 500 | 200 | 80 |
| magazine | 120 | 40 | 12 |
| window bay | 900 | 400 | 150 |
| dispenser | 1,500 | 500 | 150 |
| display | 400 | 150 | 60 |
| notice | 60 | 24 | 12 |

The worst room is taken as the walk-in clinic with two extra tables. It has beams of 3, 3, 3, 2 and 4 places, 14 chairs, 3 tables, 9 magazines, 4 bays, 1 dispenser, 1 display and 6 notices. With everything at L0:

- Beams 3 × 2,400 + 1,700 + 3,100 = 12,000. Chairs 14 × 1,400 = 19,600.
- Tables 1,500, magazines 1,080, bays 3,600, dispenser 1,500, display 400 and notices 360.
- The sum is 40,040. One shadow pass at L2, without paper, adds 1,550 + 2,240 + 240 + 600 + 150 + 60 = 4,840.
- The total is 44,880 triangles, under the new-item limits of 100,000 on a laptop and 50,000 on a phone.

Merge each room's pieces into one buffer for hard parts, one for printed paper and one for glass. With one shadow draw that is 4 draws for each visible room. Four visible rooms reach the phone limit of 16. With more than four, drop shadows of the farthest rooms.

Notice faces are 16 layers of 512 × 768 and magazine sheets are 12 layers of 256 × 384, in BC7 or ASTC 4 × 4 at one byte a pixel with full mipmaps. That is 16 × 524,288 + 12 × 131,072 = 8,388,608 + 1,572,864 = 9,961,472 bytes. Inside spreads load only while a magazine is open, as one 512 × 384 layer of 262,144 bytes. All three levels of the worst room hold 40,040 + 13,854 + 5,020 = 58,914 triangles. At 39 bytes each they take 2,297,646. Together this is 12,521,262 bytes or 11.94 MiB, under the phone limit of 16 MiB.

## Milestones

```json
[
  {"title":"Model the beams, chairs and tables and convert the 77 waiting places","goal":"All seven rooms with separate waiting chairs show modelled seats and tables with the same number of places, sound clearances in the walk-in clinic, loading fallbacks and a tool that prints the placement count."},
  {"title":"Build check-in windows that speak, pass and break","goal":"The walk-in clinic counters carry four glazed bays with ports and deal trays that block bodies, let sight and speech through, and break and return by rule."},
  {"title":"Add number tickets, the display and calling","goal":"Pull dispensers issue numbered tickets, a clerk calls them on a display, the holder answers at the window, and the Health Services machine keeps its booking behaviour."},
  {"title":"Add magazines to read and printed health notices","goal":"Magazines can be picked up, opened, paged and put back, and every listed board shows original printed notices that can be read and torn down."},
  {"title":"Furnish generated clinics, garages, counters and offices","goal":"The programme table fills fixture and generated waiting rooms of all six kinds with correct counts and clearances, and the worst room meets its drawing and memory limits."}
]
```

## Acceptance checks

No check below has been run. The expected values come from the arithmetic above and from reading the code. Coordinates, walls and first obstructions were worked out in a script that builds the real rooms and collision data without drawing them.

Milestone 1 supplies `node tools/things/waiting-room-furniture/check.mjs N OUT`, where N is the check number and OUT is a new folder outside source. It uses [capture harness](capture-harness.md) cases in headless Chrome at 960 × 540 and scale 1, with `when` set to `2026-10-06T12:00:00-04:00`, `sky` Clear and `seed` 421. Every pose in a real room also sets `level` to `"1"`, which loads and enters the room. Poses in room S omit `level`. It registers the adapter `waiting-room-furniture` with `registerCapture`. Its `wait` list holds `game`, `fonts`, `terrain`, `pose` and `waiting-room-furniture/ready`, and a gate fails after 90 seconds. Unrelated actors are frozen. Harness inputs and stills are numbered in 60 Hz ticks, so 100 ms is tick 6 and 150 ms is tick 9. Read each expected time at the first tick at or after it. Builds run on Ralph. Positions are metres east and south. Yaw 0 faces north, pitch is positive looking down, and both are in radians. Player views use the ordinary chase camera at 2.7 m, which camera collision may shorten. Wide views use a `fixed` harness camera at 56 degrees. The heights below are above the room floor, and the harness needs the absolute height, so add the floor: 6.532 in the walk-in clinic, 11.164 in the eye clinic and 0.407 in Health Services. W wide is therefore at 8.932.

| Pose | Position | Yaw | Pitch |
|---|---|---:|---:|
| W, player in the walk-in clinic | (239.137, −215.633) | 1.653 | 0.18 |
| W wide, height 2.4 | (239.902, −216.170) | 2.033 | 0.346 |
| W west, player among the west rows | (238.307, −209.974) | −1.832 | 0.18 |
| W west wide, height 2.4 | (237.385, −209.955) | −1.837 | 0.40 |
| W front wide, height 2.4 | (235.679, −215.756) | −1.092 | 0.40 |
| W window, player at the counter | (235.962, −214.682) | 2.454 | 0.10 |
| W dispenser, player | (236.781, −214.009) | 2.454 | 0.18 |
| W notice, player | (237.483, −216.770) | 0.883 | 0.05 |
| E, player in the eye clinic | (−68.728, −1074.974) | 0.432 | 0.20 |
| E wide, height 2.3 | (−66.038, −1076.434) | 1.266 | 0.395 |
| H, player at the Health Services machine | (−334.682, −54.366) | −2.428 | 0.18 |
| H wide, height 2.2 | (−334.520, −56.622) | −2.979 | 0.317 |
| S, player in room S | (−760, −418.8) | 0 | 0.18 |
| S wide, height 2.3 | (−756.8, −414.5) | 0.429 | 0.193 |

Dividers hide the three west rows from W and W wide, and the front row is behind W wide, so check 1 also uses the W west and W front views. The player's body would overlap a black row's solid today at W window, W dispenser and the start of check 3. Milestone 1 moves the rows, and the player is then more than 0.30 from every solid. How far the chase camera shortens in front of the windows is not known from code.

Room S does not exist today, and no feature supplies a furnished test room. Milestone 3 builds it in the capture adapter's `prepare`, as `interior-shell-kit` mounts its own fixture, with its own shell, solids and action points, and `dispose` removes it. S is 8 m wide and 10 m long, X from −4 to 4 and Z from −3 to 7, with a 2.7 m ceiling, a solid counter 1.80 × 0.75 × 1.10 centred at (0, −1.5) and one clerk. Its origin is at (−760, −420) with yaw 0 and its floor is at 10.20 m. The map data shows open grass there with terrain from 10.095 to 10.160 m and nothing solid within the room's outline or 2 m around it. S wide is at (3.2, 5.5) in the room, 12.50 m absolute, and looks at (0, 0.8, −1.5). `walk.waitingQA` is new in Milestone 1. It is present only on localhost with `?qa`, supplies `stage`, `force`, `resident`, `advanceTo` and `read`. Unless stated, E goes down at 100 and up at 150.

1. Milestone 1 checks the walk-in clinic from W, W wide, W west, W west wide and W front wide. Expect 29 places, made of 25 free and 4 with fixed patrons, on five beams and 14 chairs. The two black rows stand back to back with centres 4.886 − 4.226 = 0.66 m apart. No seat or table solid overlaps another by more than 0.001 m. The tool also prints the 25 seat numbers in order, and they match those recorded before the change. The images show separate pads, a beam and feet, with no box chair left.
2. Milestone 1 checks the other rooms. Run the placement tool on all floors. Expect 77 places with the split in Coverage, unchanged patron counts and unchanged resident IDs. View E and E wide and expect four banks of six around a glass table 0.403 m high, at a 0.537 m pitch with one 0.818 m gap in the middle of each bank. Expect every `seat-*` and `softSeat` piece untouched.
3. Milestone 1 checks sitting in W. Start the player at (236.787, −214.264) with yaw −0.688 and aim at the middle place of the row facing the counter. That is 0.676 m from the place and 0.036 m from its stance, which takes ceil(1,000 × 0.036 ÷ 1.28) = 29, so A is the minimum of 300. Run through the feature's adapter, not a direct `Life.act` call. Expect contact at 100 + 300 + 250 = 650 and a settled player at 850. Hold D from 1,100 to 1,150 and expect one shift finished at 1,428. Press E at 2,000 and expect a standing player at 2,350 and the place free then, not earlier.
4. Milestone 1 checks loading at its edges in W on an ordinary `?qa` page, because the capture harness stops a case when any file fails. Hold the seat file for 3 seconds. Expect the old shapes with working seats, then one change in one frame. Make the file fail and expect the old shapes, one warning and one retry at the next entry. Leave before the file arrives and expect the buffer count to return to its earlier value. View the failed state from W and W wide.
5. Milestone 2 checks the windows from W window and W wide. Expect two bays of 1.015 m and two of 0.882 m, each 0.857 m high, with their base at 1.1545 m, their top at 2.0115 m and the port at 1.4745 m. Walk forward for 1,000 ms and expect the player stopped by the counter and the glass unmoved. The clerk behind the glass is visible, and the second counter's panel faces the public side. Without images, trace perception's `hits` from the clerk's head to a point 1.58 m above the player's feet. Expect a `clear` layer for the sheet and no `wall` layer from it, and a `wall` layer when the `clear` flag is taken off.
6. Milestone 2 checks bay division without images. Runs of 0.609, 0.610, 1.300, 1.301 and 2.600 m must give 0, 1, 1, 2 and 2 bays. Counter tops of 0.719 and 1.161 m are refused, and 0.72 and 1.16 m are accepted.
7. Milestone 2 checks breaking from W window and W wide. Force one contact with a dose of 19 on a sheet. The tempered profile takes 19 × 5 = 95 points, so expect a whole sheet at 5. Force a dose of 1, which takes the last 5, and expect the sheet gone, the frame and tray present and the other three bays unchanged. A second object, launched through the opening by `force`, must pass. Break it at 12:00 on 6 October. Twenty-four game hours end at 12:00 on 7 October, so with the fallback hours the repair falls at 09:00 on 8 October. Expect no glass at 08:59 and the glass back at 09:00. Repeat with the player's body in the opening's clearance and expect a refusal and a second try 60,000 ms later.
8. Milestone 3 checks a pull from W dispenser and W wide, with the last issued and last called numbers forced to 46. Expect no approach beyond A = 300, so the hand starts at 400. At 400 + 249 = 649 expect ticket 47 issued and the display still at 46. Press E at 700 and expect no second ticket. The machine is free at 400 + 749 = 1,149. Repeat with a hit forced on tick 38, at 633, and expect no number, and with one on tick 40, at 667, and expect ticket 47 on the floor. The contact at 649 falls between them on tick 39. Repeat once with both pocket slots and the hand full and expect the ticket at the feet.
9. Milestone 3 checks calling in W. The pull lands at 649. Expect the call at 20,649, a steady display of 47 at 22,149 and a repeat at 50,649. In one run answer at 60,000 from W window and expect the ticket gone at the hand contact. `stage` moves the player to W window for the answer. One tick is longer than 1 ms, so test the edge without images by calling `answer` with the clock set by `advanceTo`. At 80,648 expect it accepted. At 80,649 expect a refusal and the number marked missed. Expect the caption with the number 47 at the call, and no error from voice-pipeline. View the called state from W and W wide.
10. Milestone 3 checks the number rule in S from S and S wide. No resident enters a waiting room by itself today, so `resident` places one test resident and moves it through `crowd.guidance`, the map that navigation already uses. Force the last number to 98 and pull twice with two actors. Expect 99 and 1. Force 98 live tickets and expect the next pull refused. Let one test resident pull at 100 and the player at 2,000. Expect the resident called first, standing before the display settles for the player, and its seat free 350 ms after it begins to stand.
11. Milestone 3 checks Health Services from H and H wide. With no booking, expect the display to go from 12 to 13 at 249 ms after the action starts, the ticket hidden until 323 and hidden again at 2,789. Run the present `west-health`, `recovery` and `city-retail` tests unchanged and expect them to pass. Restore a save with ticket 13 and expect the machine to show 13. In `src/recovery.ts` a ticket needs a valid booking, so write the health record with cause `Injury`, rest 0, walk 0, ticket 13, `latest` at the day's minute 720 and `slot` at 740, each plus 1,440 times the work day. Then write the same record with `slot` at 700 and expect the booking dropped, because 720 is more than 10 past it, and the machine at 12.
12. Milestone 4 checks a magazine from S and S wide, on a `table-round` centred at (0, 0.3) in the room, 0.9 m in front of the player. Expect it in the hand at A + 150. Click four times, 500 ms apart. Expect it open, on spread two, on spread three and closed. Place it at a hand yaw of 30 degrees and expect it to lie at 30 within 1. Save and reload and expect the same place. Force hash remainders of 0 and 3 and expect 1 and 4 magazines.
13. Milestone 4 checks notices from W notice and W wide. From W notice expect six different sheets on three boards, with sheet sizes within 0.002 m. W wide shows only the nearest board whole. At 1.143 m from the wall, a `fixed` harness camera at a height of 1.456 shows a 24 mm heading 508 ÷ 1.143 × 0.024 = 10.7 pixels high, and every heading can be read. The 6 mm body text is only 2.7 pixels there, so move the camera to 0.30 m from each sheet, where it is 10.2 pixels, and read it. Tear one off and expect two tape marks and a 5 g sheet in the hand. At the next opening the sheet is back. Search the art list and expect no real name or logo.
14. Milestone 5 checks the programme table without images. A clinic at 0, 10, 72.4 and 72.5 m² asks for 4, 4, 28 and 29 seats. A garage at 4.9, 7.5 and 100 m² asks for 2, 3 and 8. Each result has one wheelchair space. Run 100 fixture outlines for each of the six kinds and expect no overlap, no blocked door and at least 0.90 m in front of every seat.
15. Milestone 5 checks a garage in S, with the counter in place and 20 m² of waiting area, so floor(20 ÷ 2.5) = 8 seats. Expect 8 seats, 1 table, 3 notices, no window and no tickets, from S and S wide. Shrink the area until one seat fits and expect one seat, a reported shortage and no overlap. When the first real garage and clinic interiors exist, repeat this in one in each city.
16. Milestone 5 measures the worst room at W and W wide with two extra tables. Read `walk.info()` straight after `walk.render()` with this item shown and hidden, and subtract. Expect at most 4 draws and at most 44,880 triangles. `walk.info()` counts draws, triangles, geometries and textures but not bytes, so take bytes from this item's own total of every buffer and texture layer it holds in `WaitingRooms.read()`, and expect at most 12,521,262. Compare automatic detail with L0 from both poses and allow at most 1 of 255 in any channel of any pixel. In the performance budget's paired test this item may add at most 1 ms on the laptop profile and 2 ms on the phone profile at the 95th percentile. Both are the performance budget's chosen starting caps for a new item. Nobody has timed this view, so measure it before Milestone 1 changes anything and keep that run as the control. Time it outside the capture harness, which replaces `performance.now`.

## Out of scope

- Reception counters, office desks and task chairs belong to office-furniture. Lounge chairs and sofas belong to sofas-and-armchairs.
- Exam rooms, treatment and prices belong to clinic-and-dental-office-interiors and its services. Car repair and the coffee machine belong to auto-repair-and-tire-shops.
- Booking rules at Health Services stay in `src/recovery.ts`.
- Appointment screens, phone check-in and the two `Clinic display` screens do not change.
- Chairs do not stack in this version, because no waiting room here stores them.
- Room name signs belong to room-plates, and business signs to business-signage-family.
