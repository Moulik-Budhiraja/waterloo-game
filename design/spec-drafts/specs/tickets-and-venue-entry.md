# Tickets and getting into events

## Summary

This item decides who gets into a paid event in Waterloo and Kitchener. It sells tickets, checks them once at a gate, counts everyone inside, searches bags and remembers wristbands and hand stamps. It also covers getting in without paying: a side door, a fake wristband, or a friend on staff. Residents follow the same rules as the player. The events calendar still owns dates, opening and cancellation, the economy owns money, and inventory owns the paper in a pocket. When finished, all 333 ticketed sessions in the 2026 calendar have a stated way in, and residents no longer decline every ticketed event, as they do today.

## References

All pages were read on 24 December 2026. No footage was played or timed for this spec, so every action time below is chosen and must be confirmed in the running game.

- [Warriors ticket information](https://athletics.uwaterloo.ca/sports/2010/7/7/Ticket_Information.aspx), undated. Take the football, basketball, volleyball and hockey prices, and free entry for Waterloo students who tap a valid WatCard.
- [Centre In The Square box office](https://centreinthesquare.com/visit-us/boxoffice/), undated. Take all of these: prices include HST, each order costs $4, tickets come by phone, print or will call, sales are final unless a show is cancelled or postponed, and the box office closes 30 minutes after a show starts.
- [Centre In The Square showtime page](https://centreinthesquare.com/showtime/), undated. Take the rule that nobody who is scanned in and leaves can come back.
- [KW Titans venue information](https://www.kwtitans.com/venue-information/), undated, for the Kitchener Memorial Auditorium (the Aud). Bags may be at most 8 by 10 inches, with medical and diaper bags excepted. Nobody re-enters after a scan, except in an emergency judged by staff. Outside food, alcohol and weapons are refused. Take all of these.
- [Guide to Canadian ticket resale law](https://tickify.io/ca/ticket-scalping-laws), 2026. Ontario now caps a resale at the total the first buyer paid, and a buyer is owed a full refund for a fake or a cancelled event. It starts on 24 April 2026, or 23 April in a search summary of the [Ontario announcement](https://news.ontario.ca/en/release/1007203/ontario-protecting-fans-by-capping-ticket-resale-prices). Play starts later. Take the cap.
- [AGCO tip sheet for concerts and festivals](https://www.agco.ca/sites/default/files/3207_1.pdf), undated, known only from a search summary: at an all-ages event a wristband or hand stamp marks people aged 19 or over, and someone counts entries and exits. Take both.
- Search summaries only, not confirmed on a page: a 14 by 14 by 6 inch bag limit at Centre In The Square, metal detectors at the Aud, and a bag check at Warrior Field.
- Grand Theft Auto V and Red Dead Redemption 2, from the [direction page](../direction.md). A doorway is never an invisible wall, and staff speak before they act.
- [Economy](economy.md), [inventory](inventory-and-ownership.md), [phone shell](phone-shell.md), [perception](perception.md), [events calendar](events-calendar.md), [relationships](relationships.md), [Warriors schedule](warriors-athletics-schedule.md) and [door handling](../../src/things/door-handling/admission.ts), read in this source. Take their identifiers, units and receipts.

## Player experience

It is Friday 9 October 2026, 18:30, and the Warriors play York at the Columbia Icefield at 19:00. The player walks through the lobby, past the glass screen, to the angled wall with an opening marked ARENA. A staff member stands beside it with a scanner. The player presses E, holds out a WatCard, hears a short tone and walks through. The visiting friend behind them is not a student, so the player pays the staff member $11 first.

On another night the Rangers are sold out. A man on East Avenue wants $55 for a seat that cost $28. He might take $45. The barcode might already be used, which the player learns at the scanner.

There are other ways in. The arena has a second opening that nobody watches. A festival wristband can be copied, and a busy checker looks less closely. A friend working the gate may let the player pass if no supervisor is watching. No button states the result. If someone notices, they ask to see a ticket. The player can show one, talk, leave or run.

Nothing here freezes or slows the player or takes the camera. A gate without a barrier can always be walked through.

## Behaviour and numbers

Prices are whole Canadian cents. Instants are milliseconds from the game clock, and "minutes" are game minutes. A value called chosen was picked for this spec.

### Tickets

A ticket is one right to enter one session. It has a stable ID, session ID, session date, class, area, price receipt or free reason, issuer, buyer, bearer, form, serial, state and revision. The form is `phone`, `paper`, `card` (a WatCard claim) or `wristband`. The state is `held`, `valid`, `used`, `refunded` or `void`.

- A `held` ticket reserves one place for 5 minutes, chosen to outlast a payment without blocking a seat for long. It lapses at exactly 5 minutes.
- Payment changes `held` to `valid`. Entry changes `valid` to `used`. Refund changes `valid` to `refunded`. A replaced or revoked serial becomes `void`.
- One person may hold at most 8 tickets for a session, chosen to allow a family while stopping one buyer emptying a small room.
- A paper ticket is one inventory unit of 70 × 51 × 2 mm folded and 2 g, chosen to fit the existing 95 × 65 × 12 mm wallet insert. Whoever carries it can use it. A phone ticket has no inventory unit and belongs to an account.
- Sending a phone ticket to another person voids the old serial and issues a new one in the same step. A screenshot carries the old serial.
- If a paper ticket is lost or a phone is dead, the box office reprints the ticket for the original buyer. The old serial becomes `void`.

### Prices

Sales register the following rows with the economy. Tax class is `included` at 13 percent. The Warriors page does not mention HST, so treating those prices as inclusive is chosen to charge exactly what the page prints.

| Product | Adult | Senior | Child 6 to 12 | Student from elsewhere |
| --- | --- | --- | --- | --- |
| Football grandstand, advance / game day | $12 / $13 | $8 / $9 | $5 / $6 | $8 / $9 |
| Football berm, advance / game day | $10 / $11 | $5 / $6 | $2 / $3 | adult price |
| Hockey, basketball and volleyball, advance / game day | $10 / $11 | $8 / $9 | $5 / $6 | $8 / adult price |
| The same sports, exhibition, advance / game day | $5 / $6 | $2 / adult price | $2 / adult price | $2 / adult price |
| Naismith Classic, advance / game day | $15 / $16 | $10 / $11 | $5 / $6 | adult price |

"Adult price" is chosen for the cells the page leaves blank. Children of 5 and under and Waterloo students are free. Advance ends at 00:00 on the session date, chosen as the plainest reading of "game day".

These prices are all chosen as round, believable figures, because the calendar has none. An owner may replace them.

| Session | Price |
| --- | --- |
| Rangers seat / standing | $28 / $22 |
| Centre In The Square show | $65 |
| Oktoberfest club night | $25 |
| Blues Festival ticketed opener | $40 |
| Laurier football, hockey, basketball and volleyball | the Warriors prices for the same sport |
| Convocation guest ticket and Perimeter public lecture | $0, still one ticket per person |
| Every other varsity sport | $0 with no gate, because the Warriors page sells only four sports |

An online order for Centre In The Square adds the sourced $4. The Aud's $4 is chosen to match. A Warriors order adds nothing, chosen because the page lists no fee.

A price is fixed when the hold is made, even if midnight passes during payment. The economy's `settle` prices the basket again at the payment instant and returns `stale` for a row that has ended. So each advance row has a twin with the same key, a `contract` of `advance-hold`, and a life from 00:00 to 00:05 on the session date. Only a hold made before midnight may quote it.

Price rows may not overlap for one key, so the product contains the session ID. Rows are not saved, so register them at every start. Only the till's owner may register prices, so each venue is a merchant with a till, opened once by the actor `world`.

### How many tickets are left

Each venue profile has an allotment A, the most tickets that can exist, and an occupancy limit O, the most people allowed inside. They start equal, but sold out compares tickets with A, and a full house compares people with O.

Named buyers have real records. Everyone else is a count worked out from the session, never a body, name or saved row.

1. Draw u once per session, from 0 up to but not including 1, from the world seed and session ID.
2. Demand is D = 0.20 + 0.60u for ordinary varsity games. It is D = 0.35 + 0.90u for Homecoming, the Rangers, Centre In The Square, club nights, the Blues opener, lectures and convocation. These ranges are chosen so that only the larger events ever sell out.
3. The share sold is s. Tickets go on sale 336 hours (14 days) before the doors open. With h hours left until doors, s = 0.90 × (1 − h/336)². After doors, s = 0.90 + 0.10 × min(1, m/W), where m is minutes since doors and W is the minutes from doors to 30 minutes after the start. The shape is chosen so sales build toward the day.
4. The total sold is min(A, max(named, floor(A × D × s))). Named tickets and current holds count inside it, so nobody is counted twice.
5. Places left are A minus total sold. At zero the event is sold out. A refund or lapsed hold reopens one place.

A larger event sells out before the doors when 0.90D ≥ 1, so D ≥ 1.1111 and u ≥ 0.8457, about 15 percent of sessions. It sells out by the last sale when D ≥ 1, so u ≥ 0.7222, about 28 percent.

Sales close 30 minutes after the start, from the Centre In The Square box office page. Other venues use the same limit by choice.

### Doors and the gate

Doors open 60 minutes before the calendar's opening instant. That equals the calendar's 60-minute setup lead for sports. When a row's opening already precedes its kickoff cue, as at Homecoming with an opening at 11:30 and kickoff at 13:00, the lead is 0. "Start" means the kickoff cue when there is one, and otherwise the opening instant.

For meetings, such as Centre In The Square shows, lectures and Oktoberfest halls, the calendar's setup lead is 30 minutes. Doors open before its crew arrives, so gate staff come from this item's venue profile.

The calendar cannot mark a resident present before its own opening. This item admits people from the doors instant and sends the entry report at opening. Until then the calendar's `attendance` stays at zero, so read `inside(session)` for the true count.

A reserved guest becomes `present` by itself at opening unless the calendar has bound them to real reports. An `itinerary` report binds a guest, but only between setup and the decision, and for sports and meetings those are the same instant. The new ticket reader therefore binds each person it accepts (see Interfaces). A bound guest waits for this item's `arrival` and `entry`, and either with `ok:false` ends as `missed`. A guest cannot arrive before they are `departed`, at opening minus travel time.

One gate decision happens at one instant, in this order. The first failure gives the reason.

1. The session is between doors and close, and is neither cancelled nor stopped. Otherwise `closed`.
2. The person is not barred from this session. Otherwise `barred`.
3. The credential can be read. Otherwise `unreadable`.
4. The serial exists for this session. Otherwise `invalid` or `wrong-event`.
5. The ticket has not been used, refunded or voided. Otherwise `used` or `void`.
6. The person's bags pass this venue's rule. Otherwise `bag`.
7. The number inside is below O. Otherwise `full`.

A pass marks the ticket `used`, adds the person to the roster and issues any stamp or wristband, all together or not at all. A failure at steps 6 or 7 leaves the ticket `valid`. Two people with the same serial are ordered by contact time, then person ID. The second gets `used`, even if they bought the ticket honestly.

A WatCard tap at a Warriors game first issues a free `card` ticket, if a place is left, and then runs the same steps. It needs a valid student card. A sold-out session gives `sold-out`. Today `ctx.city.life.watcard` is only the card's 3D model, with no owner or validity. Milestone 1 adds `card(person)`, which returns `valid`, `invalid` or `none`, and answers `valid` for the player while that model exists.

No worker stands at any gate today. The calendar's `shift` returns only counts of workers. Milestone 1 supplies one body at the Icefield by adding `r.patron('talk', ...)` as the last patron in `icefield()`, because patron IDs follow list order. The body then has a numeric ID, enters `crowd.selected` when near, can be talked to, and observes through perception. `crowd.encounters.unavailable` hides it when no session is on. The damage model already sets that callback, so wrap it. Warrior Field has no room patrons, so milestone 4 supplies its workers through the crowd's outdoor people.

Crossing is separate from the decision. The gate line is a segment with an inside and an outside. A person has crossed when their centre passes 0.30 m beyond it, chosen as about one body radius so that standing on the line does not flicker. A passed decision waits 20 seconds for its owner to cross, chosen to allow a slow walk. After that the ticket returns to `valid` and any stamp or band issued with it is cancelled.

### Times at the gate

| Action | Game seconds | Basis |
| --- | --- | --- |
| Card, phone or paper reaches the staff member or reader | 0.35 | equals door handling's card answer |
| Hand free again after a scan or tap | 0.70 | equals door handling's recovery |
| Paper torn and stub returned | 0.90 | chosen, two hands and one pull |
| Bag held open and searched | 8.0 | chosen, long enough to be noticed |
| Wristband fastened or hand stamped | 3.0 / 0.6 | chosen, a clasp takes longer than a stamp |

One lane admits a person every 4 seconds by scan, 3 by tap and 6 by tearing. A bag search adds 8. These are chosen, so a scan lane passes 3600 / 4 = 900 people an hour. Lanes are the allotment divided by 900, rounded up: 1 at the Icefield, 7 at Warrior Field and 9 at the Aud.

The player's timeline is as follows.

- **Press.** E at 0 s starts the reach. The prompt says "Show ticket", or "Tap card" for a WatCard. It never says "Enter".
- **Hold and release.** Neither changes the reach.
- **Cancel.** Stepping more than 1.2 m from the reader, being hit, or opening a menu before 0.35 s cancels. Nothing is recorded.
- **Contact.** At 0.35 s the decision is made once. A tone and the staff member's words give the answer. Neither body moves, and a tear moves only the paper.
- **Buffer.** Another press before 0.70 s is ignored, not stored.
- **Miss.** If the hand cannot reach the reader, there is no decision and the hand returns.
- **Recovery.** At 0.70 s the hand is free. The player can walk throughout.

### Background arrivals

The background count inside is min(lanes × rate × hours since doors, floor(0.94 × background sold × (3x² − 2x³))). Here x is minutes since doors divided by the minutes from doors to 20 minutes after the start, limited to 0 through 1. The 0.94 is chosen so about one holder in seventeen stays home. The curve is chosen because most people arrive in the middle of the hour. The rate is 900, 1,200 or 600 people an hour for scan, tap or tear.

At close, people leave evenly over the calendar's cleanup time. The player and any resident who is present leave only by crossing the line.

### Capacity

Everyone physically inside counts against O, including people who did not pay. At Oktoberfest halls the staff count too, following the licence rule in the search summary. At O, the gate holds valid ticket holders outside with the reason `full` and lets in one person for each that leaves. Someone still held 30 minutes after the start, chosen to match the end of sales, is owed a full refund.

### Bags

| Venue | Largest bag | Check |
| --- | --- | --- |
| The Aud | 254 × 203 mm face | every bag, plus a metal detector |
| Centre In The Square | 356 × 356 × 152 mm | every bag |
| Warrior Field | no size limit | every bag |
| Oktoberfest halls and the Blues opener | 356 × 356 × 152 mm, chosen to match | every bag |
| Every other gate | no size limit | none |

Compare sorted dimensions, so a bag may be turned. Where a limit has only a face, compare the two largest sides. A side equal to the limit passes.

- The student pack is 450 × 300 × 180 mm. It fails at the Aud and Centre In The Square and passes at Warrior Field. The player always wears it, and nothing today takes it off, so the player could never enter either hall. Milestone 2 adds "Leave bag" at the gate, an inventory `drop` beside the staff, and "Pick up bag" afterwards. While the pack is off, phone orders have no storage, as the inventory code already decides.
- The satchel is 340 × 260 × 120 mm. It fails at the Aud, because 340 exceeds 254, and passes at Centre In The Square.
- Medical and diaper bags skip the size rule and are still searched.

A search finds every item in the bag's open compartments. It finds an item in a closed inner case with probability 0.5, chosen because a brief look misses some things. Draw once per case and session. Items worn or in pockets are found only if they are metal and the venue has a detector. A detector rings for any weapon or metal tool, and never for keys or a phone, which go in a tray.

Refused items are weapons, alcohol, open drinks and outside food, from the Aud list. The other searched venues use the same list by choice. The player is told which item it is. Staff never take property. For a firearm the staff member steps back and the event goes to the security owner. The search reads the food catalogue's `effect:'alcohol'`. No weapon item exists yet, so the weapon rules wait for one.

### Wristbands and stamps

- **Age.** At a licensed all-ages event, a person who shows ID proving 19 or over gets an age band. The bar owner reads it. The age check belongs to the alcohol rules item. Until that exists, the resident's recorded age decides, and the player counts as 19 or over.
- **Festival entry.** The Blues opener swaps a ticket for an entry band. The band carries the used ticket's ID and allows re-entry that day.
- **Re-entry stamp.** By choice, Warriors, Laurier, lecture and club-night gates stamp a hand on the way out. The Aud and Centre In The Square never allow re-entry.
- **Fading.** A stamp's strength starts at 1.0. It loses 1/12 per game hour, 0.5 for each hand wash and 0.1 per hour in rain, and never goes below 0. Staff can read it at 0.3 or more. A dry, unwashed stamp lasts (1 − 0.3) × 12 = 8.4 hours. One wash leaves 0.5, and two leave 0. These rates are chosen.
- **Dates.** Each session has its own colour and shape from 8 colours and 6 shapes, chosen to give 48 pairs. Yesterday's band fails step 4 with `wrong-event`.
- **Removal.** A band taken off is broken and invalid. It cannot be passed to a friend whole.

### Getting in without paying

**A side door.** Every session has a zone and one or more public gates. Any other opening into the zone is an exit. An exit with a door opens from inside only, using the door owner's locks, and a person leaving can hold it open. One with no door, like the second arena opening, is simply open. Whoever walks in is inside with no admission. Crossing an open field's boundary anywhere but a gate counts the same way.

**Walking past the gate.** Nothing blocks the player. A staff member notices if perception reports the crossing to them. While scanning or searching they face that person, so the ordinary view cone decides.

**A copied barcode.** A scanner always knows a serial that is unknown, void or used. A copy works only if it arrives before the original.

**A fake wristband.** A fake has a quality q from 0 to 1, set when it is made. Staff must first see print detail through perception. Then one draw per checker, band and session decides, with chance p = 0.25 + 0.65(1 − q) + 0.10 if touched − 0.30b, limited to 0.05 through 0.95. Here b is people waiting divided by 20, limited to 1. The weights are chosen so quality matters most and a crowd helps. Showing it again to the same checker repeats the first answer.

**A friend on staff.** The player talks to the resident working the gate and asks. They agree only if all of these hold: they are a friend or closer by the relationships rules, their trust in the player is at least 2 points, no supervisor can see the gate, the number inside is below O, and they have let in fewer than 2 people this shift. Two points matches the trust needed to vouch for someone, and 2 people is chosen as a risk a friend might take. The answer is spoken. If they agree, the player has 60 seconds to walk through and then owes them one favour. A refusal costs nothing, and the answer stays the same all session unless a condition changes.

A friend's favour records a pass, not a ticket. A later check inside still finds no ticket.

### Being noticed

Noticing needs a staff member whose own view, through perception, included the crossing, a refused credential, or a fake.

1. Within 1 second of the observation the staff member asks: "Can I see your ticket?"
2. The player has 8 seconds, chosen to allow reaching for a phone. A valid ticket shown now is used normally and ends the matter.
3. If there is none, the staff member asks the player to leave and follows at walking pace. The player has 60 seconds to cross the line, chosen as enough to walk out of a large hall.
4. Leaving in time ends it. The player may still buy a ticket.
5. At 60 seconds, or on running deeper in, the player is barred from the session. The event goes to the trespass and security owners.

Inside, one usher checks the nearest 6 unchecked people in view every 20 minutes, chosen to make a stolen seat a gamble. People who paid show a ticket or stub and carry on.

Until the trespass and security items exist, a barred player is refused at that session's gates, and staff who see them ask them to leave. There is no fine, teleport or police call.

### Scalpers

A scalper is a resident with real tickets or fakes, standing outside. There is 1 from 70 percent sold, 2 from 85 percent and 3 when sold out, and none below that. They appear only for the Rangers, Homecoming and Centre In The Square. These are chosen so they gather where a ticket is worth something.

- The asking price is C × (1 + 0.5f + 0.5 if sold out), rounded to the nearest $5. C is what the ticket first cost and f is the share sold. After the start, multiply by max(0.25, 1 − minutes/60) before rounding.
- They accept 80 percent of the asking price or more, rounded to the nearest $5. A lower offer gets a no, and three low offers end the talk.
- One in four of their tickets is bad, chosen to make it a real risk. A bad one is a copy of a used serial or an invented one, fixed when the scalper is created. Looking closely before paying shows a flaw on half the bad ones.

A sold-out $28 Rangers ticket gives 28 × 2 = $56, rounded to $55. Eighty percent is $44, rounded to $45. Thirty minutes after the start it is 56 × 0.5 = $28, rounded to $30.

Selling above C breaks the resale cap, and the offence is the seller's. The [ticket scalping item](../wishlist/activities-and-quests.json) owns the player as a seller and any police response. This item records the original cost, the resale price and the outcome at the gate.

### Refunds

Sales are final. A cancelled session refunds the full price and order fee. Electronic payments return after 24 hours, chosen as a plausible bank delay. Cash is paid at the box office against the ticket for 30 days, a chosen limit. A moved date keeps the ticket valid and offers a refund for 7 days. A cancellation after the start refunds only if less than half the event took place, chosen as a fair midpoint.

The economy pays a refund to the account that first paid, and only while the venue's till holds enough. If the till is short, try again each day. A free ticket has nothing to refund. A person who bought from a scalper has to find the scalper.

### Residents

The calendar decides who wants to go, 60 minutes before opening. For a ticketed session it then asks this item which of those people hold a ticket. This item answers in ascending order of the calendar's own draw, then resident ID.

1. A named ticket already held answers yes.
2. A free session or a Waterloo student at a Warriors game gets a free ticket while places last.
3. Anyone else answers yes if the price would leave a balance of at least $20, chosen to keep food money. A household, including anyone under 18, is counted together or not at all.
4. Otherwise the answer is no, and the calendar declines them for `admission` as it does now.

The answer is only a promise. The calendar may still drop a person for `capacity` or `committed`. Once a reservation is saved, this item charges that person and issues the ticket. If the payment then fails, it sends `arrival` with `ok:false` once the guest has departed.

Two facts are missing today. The economy opens no resident accounts. No record says which university a student attends: `duty:'student'` names none, and nothing writes the enrolment facts the timetable reads. Until an income owner exists, a resident aged 18 or over has an opening purse of 8,500 cents, chosen to cover the dearest ticket, $65, and leave $20. The account opens when the reservation is charged. Until enrolment exists, a `duty:'student'` resident of Waterloo is a Waterloo student on a 60 percent draw from the world seed, chosen because the city has a second university.

Every sale leaves a receipt that is never removed. Before milestone 3, measure the save size with one full Rangers session of residents and set a limit from it.

No resident tries to get in unpaid until the crime catalogue asks for it.

## States and edge cases

**Which rule wins.** A calendar cancellation beats everything. A trespass ban beats a valid ticket. A ticket check beats a friend's favour. A full house beats a valid ticket, which the holder keeps.

- **Payment fails.** No ticket is issued. The hold runs its 5 minutes, so the player can try another card.
- **Payment succeeds but the ticket fails to save.** The economy receipt is the proof. On the next start this item reissues the same ticket ID from it, once.
- **The last ticket.** Two people asking at the same instant are ordered by person ID. The second is told it is sold out and pays nothing.
- **Sold out during a purchase.** A hold already made is safe. A person still choosing is told when they confirm.
- **The phone dies or has no signal.** A phone ticket opens without signal, but buying needs it. A dead phone shows nothing, so ask for a reprint.
- **The ticket is stolen.** Whoever arrives first with the paper gets in. Until then the buyer can get a reprint, which voids the thief's copy.
- **The player drops the ticket.** It lies in the world as an inventory object anybody can pick up.
- **Cancelled while people are inside.** The gate stops, the roster empties as people leave, and refunds begin. Nobody is moved.
- **The calendar revises a session.** Tickets follow the session ID. A new time keeps them valid. A new date starts the 7-day refund offer. A new venue recomputes A and O. If fewer places remain than tickets, the latest buyers are refunded first.
- **The game is skipped past the doors.** Evaluate each boundary in time order: advance price end, doors, start, end of sales, close and release. A skip never admits the player. A player inside when a skip passes the close is off the roster and may walk out.
- **Loading a save inside a venue.** The roster restores the player as inside with the same admission, paid or not.
- **Leaving and returning without a stamp.** Where re-entry is allowed, a used ticket alone gives `used`. The player needs a stamp of 0.3 or more, or a new ticket.
- **An emergency exit.** A venue that forbids re-entry makes an exception when the staff owner records an emergency, following the Aud's rule.
- **The gate has no staff.** Nobody checks a ticket or notices a crossing. The person has no admission record, but their ticket stays `valid`.
- **A staff member is hurt or leaves during a check.** The check ends with no decision, and another worker can check the person.
- **Children.** A person under 18 enters with their household adult, or waits with them if the adult is refused.
- **Walls, glass and doors.** A crossing counts only through a registered opening or field boundary, from 0.5 m below to 2.5 m above its floor, so someone on another floor does not cross it. Staff see through clear glass but not walls, by perception's rules. Reaching a scanner through glass fails.
- **Vehicles.** A person in a vehicle has not crossed until they step out inside the zone.
- **Two sessions at one venue on one day.** Each has its own roster, tickets, stamps and bans. Anyone who stays after the first closes must show a ticket for the second.
- **Restart and stop.** On stop, holds lapse and any reach without contact is dropped. Late payment results are matched by receipt, and one from an old service instance is ignored.
- **A missing or damaged save.** Keep the original bytes, start with no tickets and rebuild paid ones from economy receipts. The free ones can be claimed again.

## Interfaces

Put the code in `src/things/tickets-and-venue-entry/`, with the default Thing in `thing.ts` and the service in `index.ts`. Put the check driver in `tools/things/tickets-and-venue-entry/`. No assets are needed, and `public/assets/things/tickets-and-venue-entry/` stays empty. Use world scope and version 1. Require game-clock, save-state, resident-model, economy, inventory-and-ownership, perception, relationships, events-calendar, interaction-arbitration and door-handling. `ctx.get` throws for any ID that is not in `requires`, so there are no optional dependencies. A dependent lists `tickets-and-venue-entry` in its own `requires` and gets it with `ctx.get<Tickets>('tickets-and-venue-entry')`.

A setup error stops every feature and the map. So `setup` logs a bad saved row, missing venue or rejected price, closes that one venue and carries on. An error in `update` removes this item and its dependents, so guard each session's work separately. `checkpoint()` does nothing until the host is ready, so sell nothing during setup.

Save tickets with real owners, player and named-resident admissions, stamps, bands, bans, scalper stock and the last serial per producer. Do not save holds, background counts or anything the seed can rebuild. Delete a session's records 40 days after its release, which is longer than the 30-day cash refund.

### Service

All returned values are frozen copies. Every command carries a producer and a serial that starts at 1 and rises by 1. Repeating one returns its first answer.

- `venue(session)`, `availability(session, instant)` and `inside(session)` return the profile, the places left with the price of each class, and the people inside split into `paid`, `unpaid` and `background`.
- `hold(command)`, `buy(command)`, `claim(command)`, `transfer(command)`, `reprint(command)` and `refund(command)` change tickets.
- `ticket(id)` and `owned(person)` read them. `owned` hides whether a scalper's ticket is bad.
- `present(command)` makes the one gate decision. It returns `admitted` or a reason from the list above. `crossed(command)` records a body passing a registered line, with a direction.
- `admission(session, person)` returns `none`, `paid`, `favour`, `unpaid` or `barred`. `stamp`, `band` and `inspect` handle hands and wrists.
- `registerVenue(owner, profile)` adds a zone, gate lines, exits, A, O, credential kinds, bag rule, re-entry rule, lane count and stamp kind. `registerPrices` calls pass through to the economy. `registerDefect(owner, credential, quality)` records how well a fake was made. All three return a function that removes them.
- `subscribe(filter, listener)` reports sold, refunded, admitted, refused, left, full, noticed and barred. It never names a person to a listener who could not have known. Events are queued and sent after the change is finished, and a listener that throws is removed and logged.
- An unknown session, venue, form, bag rule, credential kind or event kind throws in `registerVenue`, `registerDefect` and `subscribe`, and returns `invalid` from a command. Nothing unknown is accepted silently.

### Existing systems

- **Events calendar.** Today `attendance.ts` declines a resident for `admission` unless `Candidate.ticket` is true, and `thing.ts` never supplies it. Milestone 3 adds an optional `tickets` reader to `Controls` and an `attachTickets(reader)` method that returns a remover. With a reader, `offers` works out `unavailable`, `interest` and `guardian` first, then passes the remaining people and draws in the order given in Residents. The reader changes nothing, because the calendar also runs `offers` on drafts, for previews and for skips that may be rolled back. For each yes, `decide` stores the guest's `origin` and travel minutes in the job's `routes`, which binds them. Without a reader the present behaviour stays. For `registration` sessions the reader gives a free place while places last.

  A reservation appears in the resident model as a `commitment` from provider `events-calendar`, keyed by session ID, with `state:'reserved'`. Take payment only for those. The calendar catches up active sessions during its own setup, before a dependent can attach. A session decided then keeps its `admission` refusals. Read cancellation from `operations(id).cancellation`, because `list` omits cancelled rows and `get` does not. For each admitted resident, send `report` with work `arrival` and then `entry`, using the row's `entrance` and `level`, at or after opening, and `exit` when they leave. `report` returns false while the calendar is notifying, so send from this item's own update. Never reuse a receipt with other content. The calendar excludes the player.
- **Economy.** Use `registerPrices(seller, rows)`, `quote` and `settle`, with the venue's till as the merchant's. Refund with `refund`, sent by the till's owner, with `original` set to the first receipt's sequence and the current `expected` revisions. A bank payment needs a credential. A private resale uses `transfer`. A total of zero returns `free` with no receipt. The economy never confirms that a ticket is real.
- **Inventory.** Issue paper tickets and bands with `itemId('tickets-and-venue-entry', ticketId, issue)`, starting at issue 1. Settle the money first with no `delivery` or `objects`, then issue the paper with `preview` and `commit`. A sale that delivers goods can be refunded only while they are unchanged, so a stolen or reprinted ticket would block its own refund. Subscribers run inside the commit, so only note changes there and work in the next update. Read `held` and `contents` for bags, with their `size` and `closure`. Moving paper in inventory changes the bearer here.
- **Phone.** The phone shell is not in this source yet. When it is, call `registerApp` with a Tickets app holding a list, one ticket and a shop. A purchase is a data operation, with `can` before `admit`. Until then, add a Tickets choice to `phone()` in `src/connections.ts`.
- **Perception.** Emit a crossing as a motion-detail point on the torso, with `required:['torso']` and its own `action` name. Motion is seen at 4 + 36q metres, where q runs from 0 to 1 with light, weather and glass. Action detail stops at 10q and print at 5q. An observer sees 55 degrees to each side and 45 degrees up or down from eyes at 1.58 m. A ticket, wrist or hand is a print point with an outward `normal` within 60 degrees of the observer.

  Each witness of an `emit` gets a saved observation. So emit only the player's crossings and refusals, and use `probe`, which saves nothing, for every other check. Send `time` in `player.elapsed` seconds and a `serial` one above the last. Indoor light comes from the room's lightmap, and is 0 on any floor but the active one or before the image loads, so print range is then 0. A builder must first measure q at the gate. Below 0.3, which gives 1.5 m, the checker holds the item under the scanner's lamp: a `registerScene` provider that answers only this item's print events and keeps the room's walls, because its answer replaces the whole scene.
- **Door handling.** Match its 0.35-second contact, 0.70-second recovery and 1.2 m range. `reachCard` works only on a PAC desk reader and the service does not offer it, so milestone 1 exports a version that takes any target point. Exits with a real door use the service's `district` policy, which can lock one side. The two PAC member readers stay with the [Warriors schedule](warriors-athletics-schedule.md).
- **Relationships.** Read `read(friend, 'player')`, the friend's view of the player. It is undefined for an unknown pair, which means no. For an agreed favour, call `apply` with a `help` outcome where the friend is `actor` and the player is `subject`, with the current resident `minute`, a `receipt` and a unique `fact`. The player then owes one favour. The outcome also raises the player's liking of the friend by 3 and trust by 2, and the friend's liking of the player by 1.
- **Interaction prompts.** Offer "Show ticket", "Tap card", "Buy ticket" and "Talk to" a named person by calling `register` on interaction arbitration. Until the conversation item exists, the friend's request is a choice added inside `talk()` in `src/connections.ts`, before "Leave". `talk()` works only for a numeric city ID in `crowd.selected`, close to the player. `resident-model.resolve('city', id)` gives the resident ID that relationships and perception use. The `trust` in `talk()` is the city save's own number, not the relationships trust.
- **Queues.** Queues and waiting will own the line, and this item gives it the open lanes and service time. Until then, people stand in contact order, a chosen 0.9 m apart.

### Items that build on this one

`load().filter(i => i.deps.includes('tickets-and-venue-entry')).length` from the [wishlist loader](../../tools/world/wishlist.mjs) returned 10 on 24 December 2026.

- `spectating` reads `admission` and the ticket's area to decide which seats are the player's.
- `sport-watch-kitchener-rangers`, `sport-watch-warriors-football`, `sport-watch-kitchener-panthers` and `sport-watch-kw-titans` register their venue profile, prices and any season pass, and read `inside` for the crowd's size.
- `theatre-performances` registers each hall. Small halls use paper and tearing.
- `event-oktoberfest-festhallen` registers two halls, age bands and staff in the count.
- `sport-chicopee-skiing` registers a lift line as a gate and uses a day ticket or season pass that is shown repeatedly. Its profile's `reuse` flag makes step 5 check only void and refunded.
- `sport-big-splash-waterpark` uses a dated day band with re-entry.
- `crime-ticket-scalping` uses `transfer`, `registerDefect`, the original cost and the gate outcomes to run the player's own sales.

## Coverage

I counted the 2026 edition by calling `programmes(2026)` from the [calendar source](../../src/things/events-calendar/programmes.ts). It has 562 sessions, of which 333 are `ticket`, at 27 sites, and 23 are `registration`.

| Group | Sessions | How people get in |
| --- | --- | --- |
| Waterloo football, hockey, basketball, volleyball | 4 + 30 + 27 + 20 = 81 | priced ticket or free student tap |
| Laurier football, hockey, basketball | 4 + 30 + 28 = 62 | priced ticket |
| Rangers, club nights, Blues opener, Centre In The Square | 34 + 8 + 1 + 3 = 46 | priced ticket |
| Convocation and Perimeter lectures | 28 + 10 = 38 | free ticket per person |
| Other varsity sports | 51 + 55 = 106 | no gate |

The rows add to 81 + 62 + 46 + 38 + 106 = 333. Both Homecomings are inside the football figures.

Allotments and limits are 680 at the Icefield, 5,700 at Warrior Field (1,700 grandstand, 3,000 lawn and 1,000 standing), 7,777 at the Aud with 7,234 seats, 1,951 at Centre In The Square and 1,400 at Jack Couch Park, all from the wishlist or calendar. Another wishlist entry gives 2,047 for Centre In The Square, but the hall's own item says 1,951. The rest are chosen until the venue's own item supplies a count: 2,000 for University Stadium, the PAC court and the Laurier gym, 3,000 for the Laurier arena, 1,000 for each Oktoberfest hall and convocation room, 2,000 for the Blues opener and 200 for a lecture.

Two gates use geometry that exists now, from [grounds](../../src/grounds.ts), the [Icefield](../../src/icefield.ts) and the [divider code](../../src/room.ts).

- **Columbia Icefield.** Two openings carry the caption ARENA. The first, in the lobby's glass screen at (−519.271 east, −623.844 south), cannot be a gate, because the screen leaves a gap about 4.2 m wide beside it. The gate line is the second, a 1.55 m opening in the angled wall at (−530.981, −626.662). The zone is the ice, the seats and the walk around them. A search over the walls and blocks in the code, with a body radius of 0.29 m, found exactly two ways in: this gate, and an uncaptioned 1.55 m opening in the east wall at (−535.321, −643.128). It has no door or lock. Leaving it unattended is chosen, to give the Icefield an unpaid way in. The lobby, gyms, lockers and all six outside doors are outside the zone.
- **Warrior Field.** In the field's own axes, u runs along the field and v across it. The zone runs 75 m each way along u, from v = −55 behind the grandstand side to v = 36 on the Columbia Street side. Two named paths pass through gaps in the fence near v = −55, so there are two gates: East Gate, a chosen 6 m line centred at (−615.991, −536.822), and West Gate, a chosen 11 m line centred at (−674.384, −508.270). By choice, four of the seven lanes are at East Gate and three at West Gate. The rest of the edge is boundary. The solid fence is farther out, at about v = 54 to 56 on the Columbia Street side, and has an open stretch to the east.

At every other site, the venue's own item registers the zone. Until then the site has one box office point at its calendar anchor, sells tickets, admits residents by count and shows the player a closed door.

## Art direction

There is no new model, and the added budget is zero draw calls, triangles and textures. Gate workers use the crowd's existing bodies and count toward its limit. The scanner beat uses the card reach that milestone 1 exports, and the tone is the door reader's own, `sound.engine.tone` at 880 Hz for yes and 220 Hz for no. Tickets, scanners, bands and stamps have no model, because the held props code has no profile for them. Until it does, the staff member's words and the phone page carry the information. Copy no real logo or ticket design.

## Milestones

```json
[
  {"title":"Buy or claim a ticket and enter once at the Icefield","goal":"The player taps in free or pays for a guest at the arena opening, each ticket admits one person once, and early, late, cancelled and interrupted attempts leave the right state."},
  {"title":"Bags, stamps and a full house","goal":"Venue profiles decide bag size, searches, wristbands, hand stamps and re-entry, and a full venue holds ticket holders outside until somebody leaves."},
  {"title":"Residents, sold-out shows, resale and refunds","goal":"Residents hold tickets and attend ticketed sessions, sales follow one curve to sold out, and online orders, scalpers and refunds use real money and receipts."},
  {"title":"Getting in without paying, and being noticed","goal":"Side entries, copied codes, fake wristbands and a friend on staff all work through perception and relationships, with a spoken challenge and time to leave."},
  {"title":"Every ticketed session in both cities","goal":"All 333 ticketed and 23 registration sessions of 2026 have a working way in, every dependent item has its hook, and the reads stay within budget."}
]
```

From milestone 1 the player can walk through either arena opening unpaid. It is recorded, and nobody reacts until milestone 4. Residents are declined as today until milestone 3. Only the two places above admit the player until milestone 5.

## Acceptance checks

None of these checks has been run. They were traced in the code and data only, and no camera view has been seen.

### Common setup

None of these tools exist today. Milestone 1 supplies `node tools/things/tickets-and-venue-entry/check.mjs 1 ../proof1`, built like `tools/things/events-calendar/check.mjs`, and later milestones change the number and folder. It also registers a capture adapter with `registerCapture`, which works only on loopback with `?qa` and the harness's `__take`. The adapter adds `walk.ticketsQA`, with `reset`, `draw`, `profile`, `place`, `advance`, `present`, `cross`, `read`, `trace`, `card` (valid or invalid), `purse` (posts money through the economy) and `staff` (places, turns or hides a worker). Milestone 2 adds `wash` and `inside`, and milestone 4 adds `relation` and `supervisor`.

Set the date with the harness case field `when`, a Toronto time with its offset, and the world with `seed`. Replacing `Date.now` alone does not set the game's clock. Use `seed` 12345, a 960 × 540 window at device scale 1, empty storage, a null report from `/conditions` and Clear weather. The player opens with 4,500 cents in cash and an empty bank account. Wait for `body.ready`, zero loading opacity, `walk.things` ready and `walk.rooms.active.ready`. Then freeze play. Advance only the named clock. Read `walk.info()` straight after `walk.render()`.

**Pose G, the Icefield.** Set `when` to `2026-10-09T18:30:00-04:00`, minute 1,110. The session is `warriors-mens-ice-hockey.2026-10-09.cif-arena.warriors-9547`, opening at 19:00. Call `walk.go(-527.908, -625.606, 1.2400, 0.16)`. The player stands on the lobby side, 3.25 m from the gate and facing it, on the floor at 16.98 m within 0.07 m. The worker stands at (−529.993, −627.538), 1.15 m to one side of the gate's centre and 0.65 m in front, facing across the opening. The normal view is the usual camera. For the wide view, put the camera at (−524.361 east, 18.88 up, −624.388 south), looking at (−531.927, 18.38, −626.987) with a 76 degree field. Expect the angled wall, the opening and its ARENA sign in both, with the hanging ICEFIELD ARENA sign near the top of the wide view.

**Pose W, Warrior Field.** Set `when` to `2026-10-03T12:30:00-04:00`. The session is `warriors-football.2026-10-03.warrior-field.warriors-9409`, opening at 13:00. Call `walk.go(-597.619, -440.057, 0.4546, 0.16)`. The player stands at u = 8, v = 40: 4 m outside the zone, inside the solid fence, facing the field. The path runs between two benches near v = 35.4. For the wide view, put the camera at (−583.324, 21.27, −438.141), looking at (−600.694, 17.27, −446.345) with a 76 degree field. Expect turf and the grandstand beyond.

Take both views at the start and end of every check. Force u = 0.5 unless a check says otherwise.

1. **Milestone 1, a free tap.** At G, `place` the player 0.6 m from the line and press E at 0 s, releasing at 0.05 s. Expect no decision at 0.34 s and one at 0.35 s, `admitted`. Total sold is floor(680 × 0.5 × (0.90 + 0.10 × 30/90)) = floor(317.33) = 317. The background holds 317 − 1 = 316, with x = 30/80 = 0.375 and a curve value of 0.31640625, so floor(0.94 × 316 × 0.31640625) = 93 are inside. Walk through. `inside` reads 93 + 1 = 94, cash is still 4,500, and the calendar's observed attendance is 0.
2. **Milestone 1, a paid guest.** At G, reset and make the card invalid. Tap and expect `invalid` with the opening still passable. Buy one adult ticket in cash. Expect 4,500 − 1,100 = 3,400 cents, included tax of 127 cents and one 2 g paper ticket in inventory. Show it and expect `admitted`. Show it again and expect `used`. In a second case set `when` to `2026-10-08T23:59:00-04:00` and expect a price of 1,000 cents. Hold one ticket, advance one minute, and expect 1,100 for a new buyer but 1,000 when the hold is paid. At 00:05 the lapsed hold can no longer be paid. The adapter's `card` command makes the card invalid.
3. **Milestone 1, interruptions at the edge.** At G, press E at 0 s from 0.6 m and use `place` to move the player 1.3 m straight back at 0.30 s, which is 1.74 m from the worker. Expect no decision and a `valid` or unclaimed ticket. Press at 0 s and again at 0.40 s and expect one decision. Get admitted, then do not cross. At 19.9 s the ticket is `used`, and at 20.0 s it is `valid` again. Start a second case at 17:59 local, advance to 1 ms before 18:00 and expect `closed`, then to 18:00 and expect `admitted`. Cancel the session with a calendar `report` of work `cancel` and expect `closed`. Save after admission, reload and expect the player inside once.
4. **Milestone 2, bags.** At G, load the Aud's profile onto this gate for the test. The 450 × 300 × 180 mm pack gives `bag`. The 340 × 260 × 120 mm satchel gives `bag`, because 340 > 254. A 254 × 203 mm bag passes, and one of 255 × 203 mm fails. With the Centre In The Square profile the satchel passes and the pack fails. A failed bag leaves the ticket `valid`. Use "Leave bag" on the pack, expect `admitted`, and pick the pack up again on the way out. The adapter issues the test bags. A satchel carrying a drink whose catalogue effect is `alcohol` is refused with that item named, and it stays with the player. The search takes 8.0 s.
5. **Milestone 2, stamps and re-entry.** At G, enter, cross outward and be stamped. The gate has closed long before 8 hours pass, so read the strength with `inspect` instead of the gate. After 8.4 dry hours the strength is 1 − 8.4/12 = 0.30 and passes. At 8.5 hours it is about 0.292 and fails. One wash gives 0.50 and passes, and two give 0 and fail. With the Aud's profile, leaving and returning gives `used`, and no stamp is offered. A band from another session gives `wrong-event`. Remove a band and expect it to be invalid.
6. **Milestone 2, a full house.** At G, force 679 inside. Admit the player for 680. The next valid holder gets `full` and keeps a `valid` ticket. One person leaves and the holder is admitted, so the count is 680 again. Add one unpaid person at 679 and expect the next holder to be refused. Hold somebody at the gate until 19:30 and expect a refund offer of the full price.
7. **Milestone 3, sales and selling out.** At G, read the varsity sale at 168 hours before doors: s = 0.90 × 0.5² = 0.225 and floor(680 × 0.5 × 0.225) = 76. At 336 hours it is 0. For a Rangers game with u = 0.9, D = 1.16. At 24 hours before doors expect floor(7,777 × 1.16 × 0.90 × (1 − 24/336)²) = 7,000 sold, 777 left and two scalpers. At the doors 7,777 × 1.16 × 0.90 = 8,119, so 7,777 are sold and the show is sold out. A hold taken before that is still good at 4 min 59 s and lapses at 5 minutes.
8. **Milestone 3, residents.** The calendar's attendance fixture lives in its Node tests and has no money, so run the first part in Node, joined to a test economy. There p0001 draws 0.599 and p0002 draws 0.600 against a threshold of 0.10 + 0.25 + 0.25 = 0.60. Make neither a student. Attach the reader before the decision. With 3,100 cents, p0001 is reserved, then pays $11 and has 3,100 − 1,100 = 2,000 left. With 3,099 cents the answer is `admission`. p0002 declines for interest and buys nothing. Run a `preview` over the decision and expect no payment and no ticket. Force `capacity` on p0001 after a yes and expect no payment. Remove the reader and expect both declined for `admission`, as today. Report arrival and entry at opening and expect one present resident. Repeat the same receipt and expect no change. In a second run report arrival with `ok:false` and expect `missed`.

   Then, at G, load at 17:59 local and let the 18:00 decision pass. Expect every reserved resident to hold one ticket, every payment to match a receipt, and none present before 19:00. Load a fresh world at 18:30 and expect that session to have no residents.
9. **Milestone 3, resale and refunds.** At G, use a sold-out Rangers session. The asking price is 2,800 × 2 = 5,600, rounded to 5,500 cents. An offer of 4,000 is refused and 4,500 is accepted, leaving 4,500 − 4,500 = 0. Force a good ticket and expect `admitted`. Force a copy whose original has been scanned and expect `used`, with no money returned. In a separate world use `purse` to put 3,200 cents in the bank, which opens at 0, and buy online for 2,800 + 400 = 3,200. Cancel the session and expect all 3,200 back in the bank at 24 hours, once, even when the command is repeated. Empty the till first in a third world and expect the refund to wait.
10. **Milestone 4, over the boundary.** At W, walk forward with nobody watching. The crossing counts when the player is 0.30 m past the line, 4.30 m from the start. Expect `unpaid` and one more inside, with no challenge. Repeat with `staff` placing a worker 10 m from the crossing point, facing it, in clear light with nothing between. The crossing is a torso point at motion detail, seen at 10 m when q is at least (10 − 4)/36 = 0.17. Expect the question within 1 s. Show nothing for 8 s and expect a request to leave. Cross out at 59 s and expect no ban. Repeat, stay to 60 s and expect `barred` at the gate, with a valid ticket too. Turn the staff member 180 degrees away and expect no challenge. Then use `place` at (−533.976, −643.786) by the Icefield's second opening and walk to (−536.671, −642.468). Expect `unpaid` once the player is 0.30 m past the line, and no challenge, because the worker at the gate cannot see that wall.
11. **Milestone 4, a fake band and a copied code.** At G, first record q at the gate with the room's real lightmap, and that the checker sees print at 1 m, with the scanner's lamp if q is below 0.3. Then use a band with quality 0.5, no line and no touch, so p = 0.25 + 0.325 = 0.575. A forced draw of 0.574 finds it and 0.575 does not. With 10 people waiting p falls by 0.15 to 0.425. Check that quality 0 with a touch gives 0.95, and quality 1 with 20 waiting gives 0.05. Ask the same checker twice and expect one draw. Hide the wrist from view and expect no draw. Show a copied code before the original and expect the copy admitted and the original `used`.
12. **Milestone 4, a friend on staff.** At G, find the milestone 1 worker in `crowd.selected`, resolve the numeric ID, and use `relation` to set familiarity 2, liking 3 and trust 2 toward the player. Place no supervisor. Ask, and expect yes. Walk in within 60 s and expect `favour`, no ticket, and one favour owed by the player. Set trust to 1, then bring a supervisor into view, then fill the venue, then use up the 2 favours. Restore each condition before changing the next. Expect a spoken no each time, with no change to any relationship score. Wait 60 s after a yes and expect the offer to have ended. An usher's later check finds no ticket.
13. **Milestone 5, every session and dependent.** At G and at W, run the audit over `programmes(2026)`. Expect 81 + 62 + 46 + 38 + 106 = 333 ticketed sessions and 23 registration sessions, each with a profile, a price or a free reason and an answer for one adult. Expect 32 Warriors price rows: 14 football, 7 regular season, 5 exhibition and 6 Naismith. Register a test provider for all 10 dependents and use the hook listed for each. Sell out one session at each priced site and expect the total never to pass its allotment.
14. **Milestone 5, performance.** At G and at W, in both views, read `availability` and `inside` 100,000 times in all, using `performance.now` around the batch, and take the median of five batches after one warm-up. Aim for 50 ms or less, chosen as 0.0005 ms per read and not timed. A builder measures it in milestone 1 and sets the limit from that. Render the same frozen frame with this item on and off, with the worker's body kept in both. Require no change in draw calls, triangles or textures. With no deadline due, an update visits no ticket or resident.

Run `npm run check` and this item's unit tests at every milestone. From milestone 3 also run the three test files in `tools/things/events-calendar/`, because the calendar gains a reader.

## Out of scope

- Seats, cheering, and the show or game itself: spectating and each event's item.
- Lines and cutting in: queues and waiting.
- Guards, detention, trespass notices and police: their own items. This item only reports what staff saw.
- Making a fake, and the player as a scalper: the crime items.
- Checking age and forged ID: alcohol rules and fake IDs.
- The look of tickets, scanners, booths and barriers: held props and event structures.
- Transit fares, parking and member entry at the PAC: their own owners.
- Which events happen, and when: the events calendar.

