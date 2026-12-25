# Apartment lobbies, mailrooms, buzzers and concierge desks

## Summary

An apartment building gets a working ground floor entrance. The player steps into a glass vestibule and keys in a unit on the intercom panel. A friend upstairs answers and the inner door buzzes, or a resident with a fob leaves it open long enough for one more person. Inside are numbered mailboxes, parcel compartments, a notice board, somewhere to sit, and in some condo towers a desk with a person behind it. Residents use all of it as the player does.

This item owns the entrance rooms' layout and models, the directory, the mail and parcel stores with their locks, the notice board, and what residents do there. It does not decide who may enter, create the mail or build the corridors beyond.

Today there is nothing behind these fronts. `vestibule` in [city-entries.ts](../../src/city-entries.ts) draws a glass face, two fixed pull bars and a dark box beside the door that looks like an intercom and does nothing. It offers no E action. At 202840540 the building wall behind the glass is solid: there is no opening, floor, room or inside collision. The `lobby` door fixture in [exterior-door-family](../../src/things/exterior-door-family/qa.ts) stands at this front in its test page only.

## References

I read these on 24 December 2026 unless a line says otherwise. "Search summary" means I saw the search result and not the page. I timed no video for this item.

- **Canada Post, Delivery Planning Standards Manual, March 2025**, read in full text: https://www.canadapost-postescanada.ca/cpo/mc/assets/pdf/business/standardsmanual_en.pdf. The main source for mailboxes. Appendix B section 4.1: a compartment of about 13.5 × 12.5 cm, at least 35 cm deep. Section 4.3: a parcel compartment of about 30.5 × 30.5 cm. Section 5.2: lowest row at least 45 cm above the floor, or 38 cm for parcel compartments, highest row at most 170 cm, 15 cm clear at inside corners. Section 2.0: a rear-loading mailroom at 100 units or more. Section 6.1: 100 cm of working space behind the boxes, 100 lux, one mailroom per building. Appendix A: one parcel compartment for every eight tenant boxes, with its loose key left in the tenant's box. Section 8.3: a Canada Post lock in the intercom at 99 to 145 cm. Boxes are numbered down each column.
- **Canada Post parcel locker sheet**, file dated 17 June 2021, read: https://www.canadapost-postescanada.ca/cpc/doc/en/17678_parcel-locker-spec-sheet.pdf. Take the unit 163.8 cm high, 78 cm wide and 51.8 cm deep, its six locked compartments and the key return slot.
- **Mircom TX3 directory panel, catalogue 6558**, file dated 30 July 2026, read: https://mircom.com/wp-content/uploads/product_documents/CAT-6558_TX3-8U_IP_Electronic_Dir.pdf. Take the 422 × 257 × 76 mm steel body, the 8-line display, the 16-key pad with Page Up, Page Down, Call and Info, codes of one to four digits and the postal lock position. Do not copy the maker's name or logo.
- **DTK Condos, Kitchener**, undated building page, read through a text summary: https://dtkcondos.ca/about-the-dtk-building/. The model for the desk: in the main lobby in regular office hours, with a concierge who helps with lockouts, reports suspicious activity and holds packages.
- **ONE28, 128 King Street North, Waterloo** (search summary of listings): https://condos.ca/waterloo/one28-king-street-condos-128-king-st-n/unit-906-40831903. Concierge and fob entry. **Charlie West, Kitchener** (search summary): https://www.talkcondo.com/kitchener/charlie-west-condos/. Staffed lobby. Neither shows how common desks are.
- **Waterloo Region Housing design guidelines**, PDF modified 15 November 2021, read for the access specification: https://www.regionofwaterloo.ca/media/eh4apibh/wrh-affordable-housing-design-guidelines.pdf#page=15. Take card readers and remote release at the main entrance of ordinary rental buildings.
- **Mail and parcel theft in Waterloo**, 9 November 2026 (headline read, details from a search summary): https://www.ctvnews.ca/kitchener/article/suspect-steals-packages-and-mail-from-residential-buildings-in-waterloo/. A man took packages and mail from two buildings on Wissler Road on 3 November. Another summary says local police warn about people who slip in behind residents.
- **Grand Theft Auto Online** (search summary of a player answer): https://gamefaqs.gamespot.com/boards/733723-grand-theft-auto-online/67437927. The person inside buzzes a visitor in. Copy that, not its menu.
- **Timing precedents already counted elsewhere.** The [access specification](building-access-and-locks.md) records a Fortnite door swing of 0.48 s, which the stock door already uses. Reuse the stock reader and door contacts.

**Reference to match.** Model the directory panel and one mailbox module beside the dimension drawings in the first and third sources. The shell uses the approved `bay` family of the [interior shell kit](interior-shell-kit.md). No approved mailbox model exists, so Milestone 1 must get the first module approved before it is multiplied.

## Player experience

I pull the outer door and the street noise drops. On my right is a steel panel with a lit screen. I find OKAFOR 304, press three keys and Call. It rings. Then a voice says my name, the door hums, and I have a few seconds to pull it.

Another day nobody answers. A man with groceries touches his fob to the reader and walks through. I can catch the closing door. He may hold it for me, ask if I live here, or never look round.

When I live here, my own key opens my own box. Sometimes it holds a key with a big plastic tag for one of the larger doors below. The page about the elevator is on the board because the elevator is really broken. In a tower the person at the desk looks up. After five the chair is empty.

**What makes it feel wrong.** Names that belong to nobody. A buzz with no person behind it. A mailbox that opens for any key. A notice about a shutoff that never happens.

## Behaviour and numbers

Distances are metres unless marked. Room positions use **n**, the distance inward from the outer door plane, and **u**, the distance to the right when facing in, both from the centre of the entrance. Values without a source are chosen, and the reason follows them.

### Which entrance a building gets

Take the unit count from Housing's `building` record. Before Housing is installed use `unitCount` from [building classification](../../src/things/building-classification/index.ts). Reviewed evidence for a named building always wins over this table.

| Type | Units | Rooms, in shell-kit bays of 3.658 wide × 2.438 deep | Contents |
|---|---:|---|---|
| Walk-up | 4 to 12 | 1 wide × 2 deep: 3.658 × 4.877 | Push-button panel outside, one small mailbox module, small board |
| Block | 13 to 99 | Vestibule 1 × 1, then lobby 2 wide × 2 deep: 7.315 × 4.877 | Directory panel, reader, 1 to 4 front-loading modules, parcel shelf, board, bench |
| Large | 100 or more | Vestibule 1 × 1, then lobby 3 wide × 3 deep: 10.973 × 7.315 | As Block, with a rear-loading mailroom, parcel lockers, bench and two chairs |
| Desk | Any count, reviewed condominium record only | As Large, one bay wider: 14.630 × 7.315 | As Large, with a concierge desk and parcel store behind it |

The 100-unit line is Canada Post's. The 13-unit line is chosen, because 12 names fit on one push-button panel. Buildings with fewer than 4 units have no shared lobby and stay with their house owners.

**A desk needs evidence.** Give a building the Desk type only when its reviewed record cites a concierge, never from height, style or name.

If a room does not fit the building outline, try Block, then Walk-up, keeping every unit's mailbox. If the boxes still do not fit, the plan returns `noRoom`, the old painted front stays, and the audit lists the building. Never drop a unit to make it fit.

### Layout of the Block type

The shell surface is 0.06 inside each bay line.

- Outer bank at n = 0. It is public at every hour. Its leaves swing out. The stock lobby bank is at most 2.40 wide and is 2.284 high, and the front opening here is 3.501 wide and about 2.75 high, so this item supplies fixed glass at both sides and above. The shell kit's bay is 2.438 high, which sets the ceiling.
- Vestibule from n = 0 to 2.438, u from −1.829 to 1.829.
- Directory panel on the right wall, centre n = 1.00 and 1.30 above the floor. The panel then spans 1.30 ± 0.211, or 1.089 to 1.511. Its postal lock is centred at 1.15, inside Canada Post's 0.99 to 1.45.
- Inner bank at n = 2.438, the stock pair 2.00 wide with leaves of 0.994 swinging into the vestibule, the direction of escape. Counting its thickness, an open leaf reaches back to about n = 2.438 − 0.994 − 0.026 = 1.418. A person of radius 0.30 at the panel reaches n = 1.30, which leaves about 0.118.
- Reader: the one the stock bank already has, with its indicator and push plate, 0.45 beyond the clear opening at u = 1.00 + 0.45 = 1.45. Add no second reader. It is 1.47 from the panel pose, so it has its own standing point.
- Mailboxes on the right wall of the lobby, u = 3.598, starting at n = 2.65. Module 1 is the farthest in, because a person facing this wall has the far end on their left. The start is 0.15 clear of the corner as the manual asks: 2.438 + 0.06 + 0.15 = 2.648.
- Parcel shelf on the same wall, centre n = 6.30, 1.20 wide and 0.40 deep, with boards at 0.45 and 0.95. Four modules end at 2.65 + 4 × 0.74 = 5.61, before the shelf starts at 5.70.
- Notice board on the left wall, centre n = 3.80 and 1.50 above the floor.
- Bench on the left wall, centre n = 5.90, 1.50 wide, 0.45 deep and 0.45 high.
- An opening 1.80 wide in the back wall leads to the corridor, stairs or elevators. Its owner supplies what lies beyond. Until then it is a closed fire door that the audit reports.

**Walk-up.** The panel replaces the dummy box beside the outer door, at its present place 0.116 beyond the left edge of the frame. The outer bank is then the secured bank, opened by a key and by the panel. The stock lobby bank always has a motor, plates and readers, so Milestone 5 asks the door owner for a hand-operated variant. The module hangs on the right wall from n = 1.20.

**Large.** The mailbox wall moves in to u = 3.90. Behind it the boxes take 0.35 and the mailroom keeps 5.426 − 3.90 − 0.35 = 1.176 clear, above the required 1.00. It has its own locked door at the far end. The wall holds 6 modules, or 150 units, between n = 2.65 and 7.09. Above 150 units build a separate mail hall beside the lobby: one island mailroom with boxes on both long faces and an aisle of one bay on each side. Each 3.658 of island holds floor(3.658 / 0.74) = 4 modules per face, so 8 modules and 200 units. The island is 0.35 + 1.20 + 0.35 = 1.90 deep and fits one bay.

**Desk.** The extra bay is on the left. The desk is centred at u = −5.20, n = 5.20 and faces the inner bank. It is 2.40 wide and 0.75 deep, with a work surface at 0.74, a visitor ledge at 1.10 and a section 0.90 wide at 0.86 for a seated visitor. These sizes are chosen. Leave 1.20 behind it and 1.50 in front.

### Mailbox modules

One full module is 0.74 wide with its frame and serves 25 units.

- Two rows of two parcel compartments at the bottom, each in a cell 0.35 wide and 0.315 high, starting at 0.38. They end at 0.38 + 2 × 0.315 = 1.01.
- Five rows of five tenant boxes above, each in a cell 0.14 wide and 0.13 high with a door of 0.135 × 0.125. They run from 1.02 to 1.02 + 5 × 0.13 = 1.67, below the 1.70 limit.
- That is one parcel compartment to 6.25 tenant boxes, better than the one to eight asked for. All are 0.35 deep inside.

A Walk-up module is 0.46 wide, with three columns and four rows of tenant boxes from 1.02 to 1.54 and two stacked parcel compartments below.

Use ceil(units / 25) modules. Number doors by unit in ascending order, down each column and then to the next column on the right. A Walk-up numbers across each row, which the manual allows when every box is within reach. Spare doors at the end have blank plates and stay locked. Number parcel compartments P1 upwards across the whole bank, so they never match a unit.

Each compartment is a store under the [furniture contract](furniture-asset-contract.md): opening, interior, slots, payload, closure, lock and access point.

| Store | Opening | Interior volume | Payload | Slots |
|---|---|---:|---:|---:|
| Tenant box | 135 × 125 mm | 135 × 125 × 350 = 5,906,250 mm³ | 2,000 g | 12 |
| Parcel compartment | 305 × 305 mm | 305 × 305 × 350 = 32,558,750 mm³ | 10,000 g | 2 |
| Parcel locker compartment | 360 × 460 mm | 360 × 460 × 480 = 79,488,000 mm³ | 15,000 g | 3 |
| Parcel shelf, each board | Open | 1,200 × 450 × 400 = 216,000,000 mm³ | 40,000 g | 8 |

Payload and slot limits are chosen. No single item may exceed the contract's 20,000 g for two hands.

**Parcel lockers** stand in Large and Desk lobbies, one unit of six compartments for every 100 homes started, up to six units. Put them on the back wall beside the corridor opening, then along the left wall.

### The directory and the call

The directory lists the units that BuildingAccess says this entrance serves. Each line is the unit number, then the household's surname. No surname exists today: [population.json](../../public/assets/population.json) holds first names only, two of its 1,000 households have a home, and nobody lives at 202840540. Milestone 2 asks Housing for an optional `directoryName` on a household. Lines without it show only the number. Sort by unit number. Show eight lines at a time, the size of the real display.

- One household in four shows only its number. Decide it by the resident model's existing `seed` function on `lobby-directory/` followed by the household ID, modulo 4, equal to 0. The share is chosen.
- A vacant unit also shows only its number, so the panel never tells a thief which homes are empty.
- The player's own line follows the player's choice in Housing, and shows the name by default.
- A move changes the line at the next midnight.

The call code is the unit number. Press the digits, then Call. A code that is not served shows "Not in directory" for 1.5 s and rings nobody. After 15 s without a key the panel returns to page one. The push-button panel has one labelled button per unit and no screen.

E while aiming at the panel within 1.20 starts using it. The [reach and press](reach-and-press.md) owner moves the finger and supplies each key's contact. Before it supports key sequences, one press contacts at 0.30 s and recovers for 0.18 s, so three digits and Call take 4 × 0.48 = 1.92 s. Number keys, Page Up, Page Down and Enter press the matching drawn keys. On a touch screen the player taps the drawn keys. Interaction arbitration handles only E and the left click, so Milestone 2 adds one key and tap listener that works only while the panel is in use. It ignores repeats and stays off while the phone, map, a menu or a text field is open, because `input.ts`, `connections.ts`, `lift.ts` and the UI framework already use digits. The view stays the normal chase view, and any movement key ends it.

A call has these stages. All times are active simulation seconds from the contact on Call.

| Stage | Time | What happens |
|---|---:|---|
| Connect | 0 to 0.50 | Display shows the unit. The panel is busy to other people |
| Ring | from 0.50 | 2 s tone, 4 s silence, five times |
| Answer | 3 to 12 after ringing starts | Only when somebody is home, awake and free. The delay comes from the call's seed |
| No answer | 30 after ringing starts | Display shows "No answer" for 1.5 s, then clears |
| Talk | up to 30 | Ends sooner when either side hangs up |
| Release | at the host's decision | The inner bank admits this visitor once |

The ring length and answer delay are chosen to allow a walk across an apartment. Rejecting a call and being away look the same to the visitor: the tone runs its full 30 s.

**Who decides.** The person who answered decides, through PropertyAccess. This item sends the visitor, unit, entrance, reason and call serial, and it shows the result. It never opens a door because a timer ran out.

A confirmed release gives one actor one use for 5 active seconds. It works at 4.999 and has expired at 5. It ends when the visitor goes more than 2 from the door. These are the access specification's values. Send it as `ExteriorDoors.grant(key, actor, 1, bank.time + 5)`, with the bank's own clock from `live()`. End it early by sending the same grant with `bank.time`. A bank holds one grant, a later one replaces it, and it is spent when that actor starts the door from outside. So keep one live release per bank and refuse a second call until it ends. The hum is this item's sound.

**When the player lives there.** A visitor's call should ring the player's phone as an incoming call titled "Lobby", and pressing 9 should release the door. The digit is chosen from common practice. The [phone calls](phone-calls.md) specification has neither: its callers are people and businesses, and an incoming call rings for 20 s and then goes to voicemail. Milestone 2 asks that owner for a place that can call and for a key event during the call. A lobby call leaves no voicemail. If the phone stops at 20 s the panel's tone still runs to 30 s. Without a phone, power or signal the call goes unanswered, and the player can walk down and open the door by hand.

### Doors, fobs and following

BuildingAccess decides, ExteriorDoors moves the bank, and this item supplies the frames, the credential answer and the reasons people are there. Lobby leaves are locked unless told otherwise, so bind the outer bank with `locked: false` and the inner bank with a `credential(actor, side)` function.

- The stock reader's "Tap card" contacts at 0.30 s and the hand returns in 0.18 s. It shows green or red for 0.50 s. A valid tap or push plate starts the motor: 3 s to open, 5 s open, 3.4 s to close. A pull by hand after a release opens in 0.48 s, stays 2 s and closes in 1.6 s.
- A lobby release opens the lobby and nothing else. It does not open a unit, a mailbox, the mailroom or the garage.
- Leaving needs no credential at any hour. Without power the reader and plates refuse, and the inside pull still works.
- Each person who passes gets their own decision. A follower uses up nothing. A person without permission is recorded as `followedIn` by [AccessHours](building-access-hours.md) and as an unauthorised entry by PropertyAccess.
- The leader reacts by the existing rule for places other than residences: holds the door 0.60, asks 0.10, does not react 0.30, once per visit. Somebody who knows the follower always holds it. For a building classified as a student residence use its residence column.
- The player can hold the door by keeping hold of its handle or by standing in the doorway. Residents and visitors then pass, each with their own decision. Holding it for a stranger is not an offence by itself.
- Door handling already remembers courtesy. A resident who passes while somebody they can see holds the leaf for at least 0.30 s stores a `hold`, nods, and nods again when they next meet. A slam stores a `slam`. Only the person who passed remembers, and residents hold a door for other residents only, for at most 2 s. Milestone 2 asks for the same record on a lobby bank. Nothing here becomes gossip, which today carries only the station shove story.

**Two people at one doorway.** The first body to claim the clear width keeps it. The second waits 0.70 behind, centre to centre, which leaves 0.10 between two radii of 0.30. Nobody is pushed through glass. A closing leaf that meets a body follows the door owner's rule.

**Visitors who are not let in.** After an unanswered call, a resident visiting somebody waits near the panel for up to 60 s and then leaves. If a lawful person opens the inner bank while they wait within 3, they follow with probability 0.25, and a delivery courier with 0.50. Draw once per wait from the visit's seed. The rates are chosen. This is one deliberate exception to the hours specification's rule that residents do not plan to follow. The visitor never plans a route through a locked door, and gets a new route only while the leaf is open.

### Opening a box and taking mail

Every action takes the current target, one free hand, a clear path and 1.20 reach, at interaction priority 160. The shoulder must reach the lowest row, so the body crouches for a door centre below 0.60. Reach and press refuses controls below 0.72, so the lowest parcel row, centred at 0.38 + 0.158 = 0.538, uses this item's own crouched reach.

| Time from E | Own box | Resident checking mail |
|---:|---|---|
| 0 | Accepted down edge. Key shown in hand | Same |
| 0.30 | Key contact. The lock decides once | Same |
| 0.30 to 0.65 | Door swings 95° | Same |
| 0.65 | Contents can be seen and taken | Hand goes in |
| 0.65 to 1.25 | Player looks, or takes | Takes the whole stack, 0.60 |
| 1.25 to 1.60 | | Door closes, 0.35 |
| 1.60 to 1.78 | | Hand returns, 0.18 |

- **Press.** A 0.05 s tap is enough. Holding E does nothing extra. A press while the hand is busy is ignored.
- **Cancel.** Before 0.30 s, losing reach, the hand or the target cancels, nothing opens and the hand returns in 0.18 s. After 0.30 s the door finishes its swing.
- **Wrong key or no key.** At 0.30 s the lock clicks once and the door stays shut. The hand is free at 0.48 s. No message lists what is needed.
- **Taking.** With the door open, E on the stack puts all the letters in the hand as one bundle. E on a parcel key takes the key.
- **Closing.** E on the open door shuts and locks it in 0.35 s. If the player walks away it stays open to anyone.

**Parcels.** A parcel that fits a compartment goes there. Its key, with a tag marked P3, goes in the tenant's box. The parcel door opens like a tenant box, with the loose key. When the door shuts, the key drops into the return slot in that door. A compartment is free again only when it is empty, shut and its key returned. Large and Desk buildings use the taller lockers first for anything over 305 mm.

A parcel that fits nowhere, or one left by a courier with no box key, goes on the open shelf with its label showing. In a Desk building it goes behind the counter while the desk is staffed. A shelf parcel is not locked. Taking somebody else's is theft, through Inventory and PropertyAccess.

**The carrier side.** On front-loading modules the whole module face is one door hinged on its left, opened with the Canada Post key. It swings 95° and sweeps 0.74 into the room. Residents wait outside that sweep. In a mailroom the backs are open and only the carrier enters. The postal lock in the panel and the module lock are separate from any tenant key.

**Force.** Register every door, lock, panel, shelf, pane and seat with the damage model's `registerPart`, at 100 condition points. The door owner registers its own leaves and reader. A tenant door springs open at 50 or below and comes off at 0. A parcel door does so at 35. Values are chosen. A sprung door stays ajar and no longer locks. A broken panel cannot call. Mail is damaged only by what physically reaches it.

### How residents use the lobby

No code walks a resident into an apartment building today, and only two households have homes. Milestone 4 needs Housing to place households and Navigation to accept the room and its banks. Until then these routines run on test actors only.

A body can be talked to only if it is in `crowd.selected` with a numeric city ID. A loaded lobby adds its residents and concierge through `crowd.guests`, the optional function specified by [personal records](personal-records.md), and links each number to the person with an `aliases` entry in a resident-model batch. Milestone 4 adds it if it is missing.

- **Checking mail.** When a resident comes home and passes the lobby, their household has delivered mail waiting, and nobody in it has checked since the delivery, they stop at the box with probability 0.60. The draw is made once per household and delivery day. The rate is chosen so that some boxes fill for a few days.
- **A full box.** At 12 pieces the carrier leaves nothing more. [Mail and parcel delivery](../wishlist/city-systems.json) owns what happens to the rest.
- **Queue.** Standing points are at least 0.60 apart, one per person. If the point for a box is taken, wait 1.00 back for up to 30 s, at most three people, then go home and try next time.
- **Visitors.** A resident going to see somebody in another building uses the panel like the player.
- **Sitting.** A resident waiting for a ride or a guest may use the bench or chairs once the seat owner is installed.
- **Reading.** One in five residents who stop for mail also looks at the board for 4 s, chosen.

When the lobby is not loaded, commit the same results without bodies and with the same draws: mail collected, parcels moved, visits admitted or not.

### The notice board

The board is 1.20 × 0.90, in two halves of 0.60. The left half is locked behind glass and belongs to management. The right half is open cork for tenants. Letter paper is 216 × 279 mm. Each half holds two columns of three: 2 × 216 = 432 of 600 mm across and 3 × 279 = 837 of 900 mm down, so six sheets. The cork half can take four more overlapping ones.

- **Management sheets** come from committed facts only: an elevator out of service, a water or power shutoff, a fire alarm test, a repair visit. Post at the source's instant and take down at its end. No installed feature records such building events today, so Milestone 3 defines the input and uses test events.
- **Standing sheets** are always there: the building's contact number, a request to collect mail soon, and a request not to let strangers in.
- **Tenant sheets** come from residents' real events: a lost pet, a sofa for sale, a party, a room for rent. They stay 14 days, chosen, or until the event ends.
- A sheet is readable from the normal view when the player stands 0.80 away. Body text is at least 5 mm high on the sheet. Captions and other languages come from the [localized text system](localized-text-system.md).
- With a sheet in hand, the left click pins it to the cork where the player aims. E on a cork sheet takes it down. The hand contacts at 0.30 s and recovers in 0.18 s. Aiming at the glazed half pins nothing.
- When the cork is full, a new sheet covers the oldest expired one, then the oldest.

### The concierge

The desk is staffed Monday to Friday from 9:00 to 17:00, unless the building's record gives other hours. The person is a real employed resident from the roster. If nobody is on shift the chair is empty and a small plate reads "Desk closed". Never create a person to fill it.

While on duty the concierge:

- greets residents by name when they know them, at most once each hour per person;
- calls a unit for a visitor, using the same call and the same decision by the host;
- takes in parcels, and gives one to a member of the household who asks;
- looks up at somebody who came in behind a resident, and asks once who they are visiting. The hours owner's desk check, with its 8 m sight limit, covers residences between 20:00 and 8:00 only and has no way to add a desk. Milestone 4 asks for one that takes a desk and its hours. Until then the concierge does not ask;
- reports damage or theft they saw. Perception's `Actions.prepare` has no lobby theft or property damage kind, so Milestone 4 adds a named kind and refuses unknown ones. This is a report to the building, not gossip.

**What the concierge can see.** Perception reads light 0 in a loaded room that is not the active `Room`, and outdoor daylight in a space it does not know, so a lit lobby would be dark at night. It also treats fixed glass as a wall. Milestone 4 wraps the current scene with `perception.registerScene` to add the lobby's lamps and clear panes. From the chair the inner bank is √(5.20² + 2.762²) = 5.89 away. Seeing movement there needs a quality of (5.89 − 4) / 36 = 0.053, and recognising a face within 10q needs 0.589. The desk faces the bank, so the 55° side limit is met.

E at the desk within 1.20 starts an ordinary conversation. `Connections.talk` offers only its fixed choices today, so Milestone 4 adds a choice list supplied by this item, with "Ask for my parcel" and "Call a unit". Asking for a parcel takes 0.30 s to be understood after the line ends, then the concierge walks to the shelf and puts it on the counter. With nobody at the desk, E does nothing there and the parcels behind it can be stolen.

### Sound

Use the shared audio service with a 2 m reference distance and a 32 m limit. The set is: key click, page tick, ring tone, release hum, reader chirp and refusal, lock turn, small door open and shut, parcel door, paper pin and paper tear. Register the new glass and walls with the audio service's `surface`, or the vestibule will be as loud as the street. The ring is an original two-tone sound. Every voice line has a caption.

## States and edge cases

- **Power loss.** Panel, reader and motor stop, through `ExteriorDoors.power`, which also cancels a live release. The inner bank stays locked from outside unless the access owner says it fails open. People can always leave by the inside pull. Mail keys still work.
- **Call interrupted.** The visitor leaving by more than 2 ends the call. So do travel, a failed voice line, or the player being hit. A late answer changes nothing, because the serial has moved on.
- **Release arriving late.** Reject a release for an older call, another visitor or another entrance. Keep the original release if the same receipt arrives twice.
- **Host leaves or falls asleep during the ring.** Read their state when the ring would be answered.
- **Two visitors.** The panel serves one caller. The second waits 1.00 behind, and their presses are ignored.
- **Walls and glass.** A hand never passes through glass, a wall or a closed box door. The camera owner pushes in a camera behind a mailbox wall.
- **Floors.** Reach applies only within 0.30 of the same floor. A person on the floor above is never a follower or witness.
- **Player's hands full.** With a two-hand load the reader, panel and boxes refuse and nothing moves.
- **Crouched, seated or in a wheelchair.** Rows with centres up to 1.22 stay in reach, which is the lowest two tenant rows, at 1.085 and 1.215. A household that needs one of these gets it at move-in.
- **Mail stolen.** The owner learns of it only when they expected something, or when the door is sprung.
- **Owner moves out.** The lock changes and the old key stops working. Mail in the box still belongs to its addressee, and the carrier returns it.
- **Player evicted or given a home.** The fob and box follow Housing at that instant. The directory line waits for midnight.
- **Broken building front.** If the inner glass is gone, people can walk through the hole, and entry is still recorded.
- **Unit count changes.** Add modules at the end and keep existing box numbers. If the wall is full, keep the old bank and report `noRoom`.
- **No usable front.** Skip the building, keep its present look and list it, like Kitchener record 2166381.
- **Failure to load.** A lobby is published complete or not at all. An error thrown in any feature's `setup` stops every feature and the map, so `setup` only registers and never throws for a model, record or save. Load each lobby afterwards and catch its errors. Allow 8 real seconds per try, one retry after 2 s, and 18 s in total, as the door owner does. A failure keeps the painted front and the solid wall, with no E offer. A failed refresh keeps the last good lobby. A load that finishes after travel is thrown away.
- **Save and load.** Save under `waterloo.thing.1.apartment-lobbies-and-mailrooms`, version 1: open or sprung doors, return slots, posted sheets, last mail check per household and spent draws. Contents, keys, damage, grants and visits stay with their owners. A call in progress is not saved, and loading returns the panel to page one. A save with unknown building IDs keeps the rest.
- **Skipping time.** Apply deliveries, collections, notices and shifts in time order, then rebuild what is shown.
- **Paused game.** Calls, swings and holds stop.

## Interfaces

Put the runtime in `src/things/apartment-lobbies-and-mailrooms/` with `thing.ts` and `index.ts`, the Blender recipe and checks in `tools/things/apartment-lobbies-and-mailrooms/`, and the models in `public/assets/things/apartment-lobbies-and-mailrooms/`.

### What this item provides

Publish one service, `ApartmentLobbies`.

- `plan(building)` returns the type, bays, openings, panel, reader, modules, stores, board, seats and desk with world poses, or `noRoom` with the reason. It is pure and gives the same answer for the same revision.
- `directory(entrance)` returns the ordered lines and page size.
- `press(entrance, actor, key, serial)` presses one panel key. `call(entrance)` reads the current stage, unit and serial.
- `answer(serial, actor)`, `release(serial, actor)` and `hangUp(serial, actor)` serve the person upstairs.
- `box(unit)` and `parcels(building)` return store IDs, never contents.
- `deposit(building, unit, item, carrier)` returns the chosen store, or the reason it was refused.
- `post(building, half, sheet)` and `remove(sheet)` manage notices, by source and serial.
- `courier(building, unit)` returns the right entrance, panel code, drop point and scan point.
- `subscribe(filter, listener)` returns an idempotent removal. Events are `called`, `answered`, `released`, `missed`, `opened`, `collected`, `deposited`, `returned`, `posted`, `sprung` and `failed`. Each has an ID, an instant and the people involved, and is sent once, after the change. Errors in a listener are caught, and listeners only queue work, so none can delay a call.
- `audit(city)` returns counts and every exception.

Repeating a request with the same serial returns the first result. Different terms under a used serial are refused. An unknown building, unit, entrance, key, board half or sheet kind is refused with its reason, never ignored. Read an owner's current revision again before each change, because door bindings accept only a rising one.

### What it uses

`ctx.get` throws for an owner that is not listed in `requires`, and a missing required feature stops the map. List only the installed ones in `requires`: building-classification, interior-shell-kit, door-handling, exterior-door-family, interaction-arbitration, player-activity-state, inventory-and-ownership, damage-model, resident-model, game-clock, save-state, audio-system, perception, navigation, level-of-detail, asset-pipeline, material-library, localized-text-system and physics-and-ragdoll. Uninstalled owners bind themselves later through a `bind(owner, provider)` function on this service, never through `ctx.get`. Until they do, use these fallbacks.

| Owner | Used for | Until it is installed |
|---|---|---|
| [Interior shell kit](interior-shell-kit.md) | `planShell`, `openShell`, `wallCuts`, and the planes and sockets from `read()` | Installed. One plan is one wall run, so a lobby needs several. Its door openings are single leaves, so both banks use `wallCuts` |
| Exterior door family | `bind`, `grant`, `power`, `subscribe` | Installed. It moves the doors but cuts no wall for a lobby |
| Enterable interior runtime | Loading the room behind the front | Test building only, loaded by this item. The live map keeps painted fronts |
| [Building access and locks](building-access-and-locks.md) | `bind`, `serves`, `decide`, `apply` | Inner bank locked from outside, free to leave. No release is granted |
| [Building access hours](building-access-hours.md) | Followers, reactions, desk check | A follower is not questioned |
| [Property access and keys](property-access-and-keys.md) | Consent, compartment rights | Every call ends in "No answer". Boxes stay locked |
| Housing | Units, households, names | Classification count. Directory shows numbers only |
| [Furniture contract](furniture-asset-contract.md) | Stores, seats, one person per point | Local store records in the same shape |
| [Container contents](container-contents.md) | Items in slots | Direct Inventory holdings |
| [Reach and press](reach-and-press.md) | Finger, key sequence | The 0.30 s and 0.18 s press above |
| [Phone calls](phone-calls.md) | The player's incoming lobby call | The player cannot answer from upstairs |
| [Sitting poses](sitting-leaning-lying-poses.md) | Bench and chair poses | Seats are solid and unused |
| Mail and parcel delivery | Mail, carrier, returned mail | No mail exists. Boxes are empty |

A fallback never invents a person, a letter or a permission. Test records stay in the test page.

### Who depends on it

- `building-access-panels` takes over the per-unit call. It gets the panel surfaces, directory, key poses and elevator panel mounts, and replaces `press`, `call`, `answer` and `release` behind the same names.
- `job-food-delivery-courier` uses `courier`, the panel and the shelf. `job-parcel-courier` uses `deposit`, the module doors and the scan points.
- `mail-and-parcel-delivery` uses `deposit` and the `collected` event. `crime-package-theft` uses the shelf and the events. `private-security-and-bouncers` may supply guards to the desk.
- `apartment-corridors-and-cores` and `building-elevators` connect at the back opening. The low-rise, mid-rise, slab, podium and student tower owners pass their building plans to `plan`.

### Code this touches

A search of `src` for `streetEntry`, `lobbyDoor`, `lobbyOpening` and `addressPlate` found these callers.

- `streetEntry` and `lobbyOpening`: `city-skin.ts` and `city-mkv-shell.ts`. For an adopted building, skip the painted glass face, pulls, the dummy panel box and the `fixed` door mount, which would otherwise offer a second, locked door. Keep the canopy, frame, name and address plate.
- `lobbyDoor`: also `physics.ts` and `west-houses.ts`. Keep its result unchanged. Physics leaves gaps in a building wall only for its listed doors, links and passages, and this building has none. Milestone 1 adds one gap 3.501 wide for an adopted building, in collision, sight and the drawn wall together, and gives the room its own floor and walls. A lobby that fails to load gets no gap.
- `addressPlate`: also `city-albert-towers.ts`, `city-homes.ts`, `city-icon.ts`, `west-heights-drive.ts`, `west-luther-facade.ts` and `west-office-tower.ts`. No change.
- Tools and tests that use `lobbyDoor` or `addressPlate` must pass unedited: `city-access.mjs`, `city-address.mjs`, `west-map.mjs` and `world/band.mjs` in `tools/`, two audits in `tools/world/findings/`, and `city`, `exterior-signs` and `west-houses` in `tests/`.
- Later milestones touch `crowd.ts` (`guests`), `connections.ts` (`talk` choices) and `input.ts` (keys held back while the panel is in use).
- 308 Lester (565144326) has its own front in `vestibule` and its own walls in physics. Leave both until a reviewed plan replaces them together.

Existing saves need no change.

## Coverage

On 24 December 2026 I ran three short Node scripts over the shipped building-classification cells and `public/assets/campus.json` (13 December 2026). They are not in the project, so Milestone 5 rebuilds the counts inside `audit`. Classification has 212 apartment records, 211 in Waterloo and 1 in Kitchener. The map also calls 148 of them apartments, and 146 of those have a front edge that fits; 43325843 and 102691857 do not.

| Units, for the 148 | 1 to 12 | 13 to 99 | 100 or more | Total units |
|---|---:|---:|---:|---:|
| Shipped classification | 52 | 94 | 2 | 2,917 |
| By map levels | 29 | 77 | 42 | 13,761 |

**The unit counts are too low.** Classification gives most apartment buildings two storeys, while the map has more. For test building 202840540 it says 2 storeys and 19 units, and the map says 6 levels. With the same rule, floor area over 90 m², six levels give 870.05 × 6 / 90 = 58 units. Report this to the classification owner before Milestone 5, and do not correct it here. The larger figure is also an estimate and counts podium shops as homes.

**Largest case.** Icon would have 1,250 units by that rule. It needs 1,250 / 25 = 50 modules, and 50 / 8 = 6.25, so seven island lengths or 25.6 m. If its plan cannot hold that, it is listed as `noRoom`.

**Kitchener.** The shipped data holds one Kitchener apartment record, with 127 units, 10 storeys and no entrance point. Record DTK, Charlie West and ONE28 as reviewed desks when their buildings exist. The map has none at 128 King Street North today.

**Residences.** Records typed `student-residence` belong to residence common spaces.

Every apartment record in both cities must be in exactly one group: adopted, under 4 units, no usable front, `noRoom`, special front or waiting for an interior.

## Art direction

Make each family in Blender from a script and export GLB. Do not build visible fixtures from code primitives. Use the material library for steel, aluminium, glass, laminate, cork and paper.

- **Mailboxes.** Brushed aluminium with engraved number plates, a lock at the right, real door thickness and scratches round the locks. Older buildings get a brown baked finish.
- **Panel.** A flush steel plate with a lit screen, a grille and steel keys.
- **Walk-up panel.** Twelve buttons beside paper name slips, some handwritten.
- **Lobby.** The shell kit's painted wall, trim and tile, with a mat in the vestibule. Large and Desk types can use stone tile and wood panels.
- **Notice sheets.** Printed pages, slightly curled, with no real company names or logos.
- **Desk.** Wood front, laminate top, a monitor and a phone.

### Budgets

These are chosen limits. Nothing was measured on this computer. Before building, record today's triangles, draws, texture memory and frame time at the two places in checks 18 and 19. The two door banks are counted by the door owner.

| Item | Near, to 12 m | Middle, to 45 m | Beyond |
|---|---:|---:|---|
| Full module | 2,400 triangles | 600 | Not drawn |
| Directory panel | 2,100 | 300 | Not drawn |
| Parcel locker unit | 1,500 | 300 | Not drawn |
| Board with sheets | 1,000 | 150 | Not drawn |
| Bench or chair, each | 2,500 | 600 | Not drawn |
| Desk with equipment | 6,000 | 1,200 | Not drawn |
| Whole Block lobby | 24,000, 18 draws | 6,000, 8 draws | Painted glass front |
| Whole Large or Desk lobby | 60,000, 26 draws | 15,000, 8 draws | Painted glass front |

The Block limit covers four modules, one panel, one board and one bench: 9,600 + 2,100 + 1,000 + 2,500 = 15,200, with 8,800 left for the shelf, mat, lights and trim. The shell's own bays are counted by the shell kit.

Draw all shut doors of a bank as instances. Only a moving or open door is separate. Sheets share one texture page.

**Textures.** With smaller sizes: one shared 2048 × 2048 colour page at one byte per pixel, 5.59 MB; two 1024 × 1024 detail pages, 2.80 MB; one live 1024 × 1024 sheet page at four bytes, 5.59 MB; the screen, under 0.30 MB. That is 14.28 MB, with a limit of 16 MB for the whole map. Only the nearest lobby has live sheets.

**Worst case.** The densest place on the map has 7 apartment fronts within 45 m, around (480.12, −986.71). With one Large lobby near and six in the middle range that is 60,000 + 6 × 15,000 = 150,000 triangles and 26 + 6 × 8 = 74 draws. The script counted fronts by distance and ignored walls between them.

Changes between near and middle must not move a door, change a number plate or hide an open box.

## Milestones

```json
[
  {
    "title": "Walk into one lobby with a mailbox wall",
    "goal": "In a test page, open the front wall of 202840540 and build the Block type behind it: shell, floor, collision, two stock door banks, side glass, panel, three mailbox modules, board, shelf and bench. Get the module and panel approved beside the reference drawings. Own keys open own boxes."
  },
  {
    "title": "Call upstairs and get buzzed in",
    "goal": "Run the directory, key presses, ringing, answer, host decision, timed release and the player's own lobby call, with following, holding the door and every refusal. Add the panel's key listener, the phone and Housing requests and test versions of the owners that are not installed."
  },
  {
    "title": "Collect mail and parcels, post notices",
    "goal": "Connect stores, loose parcel keys, lockers, the open shelf, the carrier side, theft, forced doors, notices from real events and saving."
  },
  {
    "title": "Give residents and the concierge their routines",
    "goal": "Add the crowd, talk, indoor light and desk hooks. Residents check mail, queue, visit each other, wait and follow. Reviewed towers get a staffed desk that calls units and holds parcels, with matching results when nobody is near."
  },
  {
    "title": "Fit every apartment building in Waterloo and Kitchener",
    "goal": "Add Walk-up, Large, Desk and mail hall plans, adopt every fitting building in both cities as interiors arrive, meet the budgets and account for every record in the audit."
  }
]
```

Milestones 1 to 4 are reachable only in the test page. The live map keeps its painted fronts until Milestone 5.

## Acceptance checks

I could not run the game, a browser or Blender here. Every expected value comes from code, map data or the arithmetic shown. None of these checks has been run, and none can be set up today, because the room and `walk.lobbyQA` arrive with the milestones.

### Setup

Milestone 1 supplies `node tools/things/apartment-lobbies-and-mailrooms/check.mjs N DIR`, with a check number and a new output folder. On local QA pages only, expose `walk.lobbyQA` with `reset`, `fixture`, `pose`, `actors`, `input`, `decide`, `advanceTo`, `fault`, `trace` and `dispose`. `decide` sets a named draw, so no check depends on chance. From Milestone 2 the page binds test versions of Housing, BuildingAccess, PropertyAccess, AccessHours and Phone, from Milestone 3 of Mail and building faults, and from Milestone 4 of the roster. They return only what the check sets. When a real owner is installed, repeat its checks with it. Test people have numeric city IDs, are registered with `perception.track`, and are in `crowd.selected` when they talk or use a bank.

Use 1152 × 720 at scale 1, with fresh muted storage and seed 12345. Set Clear, dry weather and pin Tuesday 6 October 2026 at 13:00 in Toronto, which is 17:00 UTC, with `walk.clockQA.pin`. Replacing `Date.now` does not move the game clock. Freeze other residents and vehicles. Step at 60 updates per second. Expected times allow one step, 0.017 s, unless exact values are given to the test clock directly.

**Fixture F** is building 202840540 with 58 homes: ten on each of floors 1 to 4 (101 to 110 and so on) and nine on floors 5 and 6. That gives 4 × 10 + 2 × 9 = 58. Unit 304 is Ada Okafor, a friend, home and awake. The player lives in 206 when a check says "tenant". These people exist only in the test page.

The front point is (592.281, −388.53) and the front faces (0.8955, −0.4451) in x and z. A room point is therefore x = 592.281 − 0.8955 n − 0.4451 u and z = −388.53 + 0.4451 n − 0.8955 u. Take the floor as 10.811 until the host supplies its own.

| Pose | n, u | World x, z | Yaw |
|---|---|---|---:|
| Street, measured for the access specification | outside | 596.398, −389.683 | 2.0321 |
| Panel | 1.00, 1.169 | 590.865, −389.132 | 0.4613 |
| Reader, 0.84 from it | 1.60, 1.45 | 590.203, −389.116 | 2.0321 |
| Box 304 | 4.22, 2.898 | 587.212, −389.247 | 0.4613 |
| Wide inside camera, height 13.011 | 7.00, −3.30 | 587.481, −382.459 | looks at 588.525, 12.011, −388.897 |

The outside wide camera is at (603.027, 15.63, −393.871), looking at (592.281, 11.83, −388.53), as measured there. The four inside poses are calculated and must be confirmed clear in the game. Every check saves the player's chase view and one wide view at the start and at each result.

### Checks

1. **Milestone 1, layout.** From Street, walk to the outer bank with W, press E on its pull and walk in. Give the player a valid test credential, use the Reader pose, press E and walk through. Then use the Panel and Box 304 poses. Expect no wall, floor gap or second door offer on the way, the panel between 1.089 and 1.511 above the floor and three modules, since 58 / 25 = 2.32 rounds up to 3. Expect 75 tenant doors, of which 75 − 58 = 17 are blank, and 12 parcel doors. The rows span 0.38 to 1.67. No body, leaf or fixture overlaps another. The dummy box is gone, and the canopy and address plate are unchanged.
2. **Milestone 1, box numbers.** Unit 304 is number 10 + 10 + 4 = 24 in order. Expect module 1, column 5, row 4, with its centre at 1.67 − 3.5 × 0.13 = 1.215 above the floor. Module 2 starts with 306 and module 3 with 602. The last live door is 609.
3. **Milestone 1, reference match.** Render one module and one panel alone beside the Canada Post and panel dimension drawings at the same scale. Expect each outer and door size within 2 mm of this specification. A person approves the look before Milestone 2.
4. **Milestone 1, one box timeline.** As a tenant holding the test key at box 206 (number 16, column 4, row 1, centre 1.605), tap E for 0.05 s. Expect key contact at 0.30 s, the door open at 0.65 s and one opened event. Repeat with no key: one click at 0.30 s, no movement, hand free at 0.48 s. Repeat and step out of reach at 0.20 s: cancelled, nothing opens. Press again during the swing: ignored.
5. **Milestone 2, directory.** Give the test households a `directoryName`. Page down twice from page one. The third page ends with 304, because 24 / 8 = 3. There are ceil(58 / 8) = 8 pages, and the last shows 58 − 56 = 2 lines. Set one household private and one unit vacant. Both show only a number and cannot be told apart. Key 999 and Call: "Not in directory" for 1.5 s and no ring.
6. **Milestone 2, buzz.** Key 3, 0, 4, Call. With the fallback press the Call key is contacted at 3 × 0.48 + 0.30 = 1.74 s. Set the answer delay to 4 s and the host's decision to yes 2 s later. The ring starts at 1.74 + 0.50 = 2.24 s, the answer comes at 6.24 s and the release at 8.24 s. In separate runs drive the bank's own request so that the pull contacts at release ages 4.999 s and 5 s. The first opens, the second is refused. No unit, mailbox or mailroom opens.
7. **Milestone 2, no answer and late answer.** Set Ada away. Expect five tones and "No answer" 30 s after the ring starts, and a locked door. Repeat with her home and declining: the display and sound are identical. Walk 2.01 away during a ring, then deliver the old yes. Expect no release and no event beyond the ended call.
8. **Milestone 2, following, edge case.** A resident with a fob walks in and the player follows without permission. Set the leader's outcome to hold, ask and ignore in turn. The motor gives 3 s opening, 5 s open and 3.4 s closing, or 11.4 s in all. Expect the player to pass each time only while the gap fits a 0.30 radius, with one `followedIn` record in the test AccessHours once the body clears the door, and no new grant. Step into the doorway and back out: no record. Place the leader's test body 3.0 higher: no reaction.
9. **Milestone 2, buzz a friend in.** No upstairs room exists, so mark the player as at home in 206 and send the call through the test Phone. Answer and press 9. Expect one release for that visitor and their walk through the door. Repeat with the phone dead, then unanswered: the phone stops at 20 s and the panel at 30 s. Expect a missed visit, no voicemail and no release.
10. **Milestone 3, parcel.** Deposit a 250 mm cube for 206. Expect it in P1, a tagged key in box 206, and P1 marked in use. Collect the key, open P1, take the cube and shut it. Expect the key in the return slot and P1 free. Deposit a 400 mm cube. It exceeds 305 mm, so in this Block building it goes on the open shelf. The player, not a member of 206, takes it: one theft case on that item in Inventory, and the shelf is empty.
11. **Milestone 3, carrier and force.** Open module 1 from the carrier side with a resident 0.50 in front. Expect the door not to pass through them and the resident to step beyond 0.74. Damage box 304 to 51, 50 and 0 condition points. Expect shut, sprung and detached. Its neighbours stay locked.
12. **Milestone 3, notices.** Commit an elevator outage from 13:05 to 15:00 in the test fault source, and move the time with `walk.clockQA.pin`. Expect one management sheet from 13:05, gone at 15:00, and none in a building with no outage. Pin a tenant sheet with a left click, then take it down with E. Aim at the glazed half and click: nothing is pinned. From the chase view at 0.80, a person reads the body text.
13. **Milestone 3, saving and failure.** Leave box 206 open, pin a sheet, then save and reload during a call, keeping the storage. The page keeps the fixture's description in session storage and rebuilds it before the save is applied, or its records would vanish as an unknown building. Expect the open door and sheet, no call, page one, and no repeated events. Fail both loading tries: 8 + 2 + 8 = 18 s, then the painted front with no E offer. Deliver the first load late: nothing changes.
14. **Milestone 4, residents.** Send four residents home, all with mail and the check draw set to yes, two with neighbouring boxes. Expect one person at each standing point, centres at least 0.60 apart, others 1.00 back, and 1.78 s from each key press to a free hand. Repeat the same hour with the lobby unloaded. Mail, keys and draws must match exactly.
15. **Milestone 4, visitor who waits.** Send a resident to a unit where nobody is home. Set the follow draw to no: they leave after 60 s. Set it to yes and let a tenant enter at 20 s: they follow only while the leaf is open, and one record is made.
16. **Milestone 4, desk.** On Fixture F as a Desk type, check 8:59, 9:00, 16:59 and 17:00 on Tuesday, and noon on Saturday. Expect closed, open, open, closed, closed. With the roster empty at noon on Tuesday, expect an empty chair and the plate. With the desk staffed, expect the concierge in `crowd.selected`, and use the new talk choice to ask for a held parcel as a member and as a stranger: only the member gets it. At 21:00 with the test roster on shift, follow a resident in. With the lobby lamps in the scene the concierge sees the player at 5.89 and asks once. With the lamps off and quality 0 they do not.
17. **Milestone 5, types and limits.** Plan 3, 4, 12, 13, 99, 100, 150, 151 and 1,250 units on a large test outline. Expect no lobby, Walk-up, Walk-up, Block, Block, Large, Large, Large with an island, and an island of seven lengths. Modules for 99, 100, 151 and 1,250 are 4, 4, 7 and 50. Put 58 units in an outline 5 m deep: expect `noRoom`, the painted front and a listed exception.
18. **Milestone 5, near and reduced detail.** In an empty test room 14 m deep, put one module with one door open and fix the camera 12 m from it. Force near and then middle detail. Expect at most 2 pixels of edge movement and at most 3% of the module's pixels changed by more than 16 of 255 levels, both chosen. The open door, number plates and colours must match. Save the normal chase view at Box 304 as well.
19. **Milestone 5, performance.** At (480.12, −986.71), use the test page to give the nearest front a Large lobby at near detail and the other six Large lobbies at middle detail. Record 60 s with the lobbies off and on, three times each, in the same browser and computer. Expect at most 150,000 added triangles, 74 added draws and 16 MB of textures. The 95th percentile frame time rises by at most 1.0 ms, and lobby updates take at most 0.30 ms per step. Walk in and out ten times. Memory returns to within 1 MB of the start. These limits are chosen. Record the lobbies-off figures first, and if their own spread between runs is over 1.0 ms, set a new limit before judging.
20. **Milestone 5, both cities.** Run `audit` for Waterloo and Kitchener. Every apartment record is in exactly one group from Coverage and the groups add up to the shipped total, 212 in today's data. Buildings 43325843 and 102691857 are listed for having no qualifying front, unless their data changed. Repeat checks 1, 6 and 10 at one Kitchener building when one has an entrance.

## Out of scope

- Who may enter, opening hours, grants and offences: `building-access-and-locks`, `building-access-hours`, `property-access-and-keys`.
- The final per-unit call and elevator panels: `building-access-panels`. Letters, parcels and rounds: `mail-and-parcel-delivery`.
- Street and community mailboxes: `mailboxes-and-parcel-lockers`. Porch boxes: `house-numbers-and-mailboxes`.
- Corridors, stairs and service rooms: `apartment-corridors-and-cores`. Gyms and party rooms: `apartment-amenity-spaces`. Elevators: `building-elevators`.
- Security guards on rounds: `private-security-and-bouncers`. Parcel theft as a job: `crime-package-theft`.
- Door models and motion: `exterior-door-family` and `door-handling`. Lock picking: its own item.
- Correcting unit counts and storeys: `building-classification`.
