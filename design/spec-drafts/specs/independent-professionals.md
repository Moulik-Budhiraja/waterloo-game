# Lawyers, accountants, agents and other professionals

## Summary

Lawyers, accountants, real estate agents, insurance brokers, architects and consultants get their own clients and an appointment book that fills their day. A lawyer leaves the office with a gown bag for a hearing and comes back to see a client. An accountant sees about twice as many people in April as in March, and an agent puts out signs on a Sunday and welcomes strangers into a house. Architects visit building sites, brokers photograph the shops they insure, and consultants work from cafés. Every appointment has two real people, a place and a time, so the player can walk in on it, delay it, spoil it or book one. The professional notices, reacts, makes up lost time and rebooks what could not be finished. The same rules run in Waterloo and Kitchener.

## References

I read these on 24 December 2026. I timed no footage, so the guide's demand for a feel item is not met. Body timings come from dependency specs, reaction timings are chosen, and a person with the running game must confirm them.

- [Kitchener Chapter 680, Signs](https://www.kitchener.ca/media/x13jdqxp/chapter-680-signs.pdf?id=1412712&searchid=8b2c2649-bbd7-4153-b322-864bda544ea7&dbid=0), September 2024, articles 18 and 20. Open house signs are at most 0.9 m high and 0.65 m wide, unlit, shown only on the day, and show the date or weekday in letters at least 5 cm tall. They may stand on the boulevard, never on the sidewalk or road. A for-sale sign at a house is at most 2.0 m high and 1.0 m².
- [Region of Waterloo By-law 10-030](https://www.regionofwaterloo.ca/media/gqggt1nf/by-law-10-030.pdf), 2010, the open house clause. The sign's top is 0.6 to 0.9 m above the ground. It stays 0.5 m from a curbed road and from a sidewalk, 5 m from a driveway, 10 m from an intersecting road and 50 m from another sign for the same event. It is within 2 km of the house, and out only from 9:00 to 18:00. The clause covers regional roads. I use it everywhere because it is the strictest.
- [City of Waterloo sign by-law page](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/sign-bylaw/), undated. A for-sale sign is at most 0.6 m² per side and 1.5 m high, stands on the property and may stay two weeks after a sale. The page gives no rule for open house signs.
- [An open house listing in Waterloo](https://lovethathouse.com/blog.html/open-house-open-house-on-sunday-june-7-2026-200pm---400pm-9041921), Sunday, 7 June 2026, 14:00 to 16:00. Take the hours.
- [Steps in a criminal case, Ontario Superior Court](https://www.ontariocourts.ca/scj/areas-of-law/criminal/help-self-represented/steps/), undated. Court starts at 10:00, breaks at 13:00, resumes at 14:15 and ends around 16:30 to 17:00.
- [Gowning requirements for counsel](https://www.ontariocourts.ca/scj/guides-and-service-resources/virtual-courtroom-etiquette/gowning-requirements-for-counsel/), undated. No gown is needed for scheduling court, conferences, pre-trials or small claims. Every other Superior Court proceeding needs one.
- [Waterloo Region Law Association, court information](https://www.waterloolaw.org/Court-Info-&-Forms), seen only in a search summary, gives the scheduling court times used below. The courthouse is at 85 Frederick Street and is open 8:30 to 17:00 on weekdays.
- [Waterloo Region Law Association, practising here](https://www.waterloolaw.org/practicing-here), undated. Practices range from one lawyer to firms of 10 to 30. Take the mix of small offices.
- [Walker & Associates tax season hours](https://wapc.ca/author/ryanwapc/), 2025. From 1 March this Waterloo firm opens 8:15 to 18:00 Monday to Thursday, 8:15 to 17:00 on Friday and 9:00 to 15:00 on Saturday. In 2024 the season ran to 30 April. Take the hours.
- [CRA tax deadlines summary](https://torontax.ca/canadian-tax-deadlines/), seen only in a search summary. Personal returns were due on 30 April 2026 and self-employed returns on 15 June 2026.
- [Canadian Handbook of Practice for Architects, chapter 6.6](https://chop.raic.ca/chapter-6.6), undated. Field visits happen at varying times. The architect wears a hard hat, boots, glasses and a vest, reports to the superintendent on arrival and before leaving, and writes a report afterwards.
- [Red Dead Redemption 2 talking guide, Twinfinite](https://twinfinite.net/guides/red-dead-redemption-2-talk-to-npcs-start-fight-how/), seen only in a search summary. Any resident can be greeted or antagonised in the middle of what they do. Take the principle, not a timing.

## Player experience

I walk into a small law office at 9:55. A man sits by the reception desk with a folder on his knees. At ten a lawyer comes out, says his name and takes him to her room. The solid door closes. Close to it I hear a voice but no words. In the glass boardroom next door, film hides the faces and I see shoes below it.

I open the door. Both look up. She finishes her phrase and says "Sorry, I'm with a client. Can it wait?" If I step back out, she turns to him again and carries on. If I stay, she asks me to wait outside, then stands and tells me to leave. Her client looks at the clock. When I finally go, the meeting runs a few minutes over, and the next client is still in the waiting chair when it ends.

On another day she leaves at 9:20 with a long black garment bag. If I take that bag, the hearing is put off, and her book shows a new date.

In April the accountants' office is full, and two windows are still lit at eight in the evening. In July the same office is quiet.

On Sunday I pass a sandwich board on a corner with an arrow and "SUNDAY 2–4". I follow it to a house with a sign on the lawn, where an agent greets a couple. If I steal the board, fewer people come. After four the agent collects the signs and finds one missing.

On campus an architect in a hard hat walks along a fence, looks up and takes a photo. A broker photographs a shop front. In a café a woman has had the same table since half past nine. A client joins her at ten and leaves at eleven. She stays.

**A good version** makes other people's time visible: someone waits or is late because of me. **A bad version** has a professional who ignores a stranger in the room, repeats one line for ever, talks to an empty chair, or restarts the meeting when I leave.

## Behaviour and numbers

### Who is a professional

A person belongs to this item when `Employers.assignments` gives them a practitioner position in one of the six fields below, or an assistant position in the same practice. No one gets a practice because of a name, a look or the old `duty` field. Financial advisers and travel agents use the broker row without risk visits. Paralegals use the lawyer row with civil and small claims work only.

| Field | Normal hours | Own appointments on a working day | Length |
| --- | --- | --- | --- |
| Lawyer | Mon–Fri 9:00–17:00 | 2 + n(3), or n(2) on a court day | 30 or 60 minutes, half each |
| Accountant | Mon–Fri 9:00–17:00 | 1 + n(2), and more in tax season | 60 minutes, 40 in tax season |
| Real estate agent | Weekdays 10:00–18:00, weekends when a listing opens | 2 + n(2) showings | 30 minutes |
| Insurance broker | Mon–Fri 9:00–17:00 | 2 + n(3) policy reviews | 30 minutes |
| Architect | Mon–Fri 9:00–17:00 | n(3) client meetings | 60 minutes |
| Consultant | Mon–Fri 9:00–17:00 | 1 + n(2) client meetings | 60 minutes |

The hours, except the agent's, come from the professional default of `employers-and-workplaces`. An employer's own hours replace them. The agent's hours and all counts are chosen.

`n(k)` is `floor(draw × k)`, a whole number from 0 to k − 1. The draw is the first value of `geo.random` seeded with `seed(JSON.stringify([worldSeed, person, date, 'pro', slot, purpose]))`. `seed` is the function in `src/things/resident-model/`. A stable habit uses `'habit'` instead of the date. A draw never depends on frame rate, loading order or the player.

### The appointment

An appointment has a professional, one or more clients, a kind, a place, a start and a length. Clients are real residents who are free at that time according to `Routines.availability`. If no resident is free, the client is an off-map visitor supplied by `off-screen-resident-simulation`. If neither exists, the appointment is not made. A professional never talks to an empty chair.

**Filling a day.** Place items in this order: court hearings, open houses, site reviews and risk visits, appointments booked by the player, the meal, then the professional's own appointments.

1. Starts lie on a 15-minute grid, chosen as the usual diary step. Tax season uses its own grid.
2. The meal is the first free 30 minutes that starts from 11:30 to 13:30. Nobody works more than five hours without it, which is the rule of `office-workers-routines`.
3. Draw a first slot for each own appointment. If it is taken, use the next free one, then continue from the start of the day. If none is free, move the appointment to the next working day, for at most five working days. After that drop it with the reason `full`.
4. Leave 10 minutes between two appointments at one place, chosen for notes and a breath. Between two places leave the planner's quoted travel time plus 5 minutes.
5. Reserve the boardroom with `OfficeInteriors.reserve` only when more than two clients come. Otherwise use the private office. Book the planned length plus the 10 minutes of overrun, within its limits of 15 to 120 whole minutes. If it is `taken`, move the appointment. That service releases a room that stays empty for 10 minutes, so the professional goes in at the start time and waits there.
6. A slot that the player books may move the meal, which is placed again by rule 2.

**Arriving.** The client arrives 2 + n(7) minutes early, so 2 to 8. One client in 20 is late by 1 + n(15) minutes, so 1 to 15. One in 50 does not come. These are chosen. A client gives a name at reception, takes a waiting seat, or stands 1 m from the wall when the seats are full. A practice without reception has the client knock. The professional comes out at the start time within 60 seconds, chosen to match meetings in `office-workers-routines`, and both walk to the room at 1.28 m/s, that spec's walking speed.

**Waiting for a client.** The professional works at the desk, or in the reserved boardroom, and waits 15 minutes. A client who is 15 minutes 0 seconds late is still seen. At 15 minutes 1 second the appointment becomes `missed` and the client is offered a new time.

**In the room.** They sit with the seat timings of `office-workers-routines`: align 300 ms, contact 550 ms, settled 750 ms. Then the talk changes every 40 to 90 seconds, chosen as an even mix: 45% the client talks, 35% the professional talks, 15% both look at a page or screen, and 5% someone writes. Only one person speaks at a time. In the last 60 seconds the professional closes the folder. Then both stand, which takes 350 ms in that spec, and the client leaves through reception.

**What can be heard.** By the losses in `perception`, a voice through one clear glass wall gives words up to 2 m and is heard up to 8 m. Through a closed solid door, which the private offices have, it is heard up to 4 m and never gives words. Nothing passes a wall. A caption gives words only where words are understood. A listener learns the topic and never private facts. The glass figures need the `clear` layer from milestone 2 of `office-interiors-generator`.

### Interrupting

An interruption starts at t0, the first of these moments:

- The centre of the player's body passes the plane of the open door.
- The door of the room starts to open. This cause ends when the door starts to close with no intruder inside.
- The player knocks, and the first knock makes contact.
- The player speaks, or makes a sound of the conversation class or louder, and `perception` says the professional hears it. Through a closed solid door that is within 4 m. The game emits no sound for the player's own speech today, so this item calls `emit` when the line starts.
- Outside a room, the player stands within 1.2 m of the professional for 1.5 seconds, or comes between the two speakers.
- The player takes, moves or uses an item that the appointment needs.

The 1.2 m and the 1.5 seconds are chosen, so that walking past a café table does not stop a meeting. Staged bodies perceive only after `perception.track(id, reader)`. Indoor light reads 0 without a light lookup, so until milestone 2 of `office-interiors-generator` the entry, door and distance causes use geometry, not sight.

There is no special key. Speaking comes from `conversation-interface` when it exists. Until then this item registers one offer with the built `interaction-arbitration`, verb `talk`, slot `interact` (E), reachable within 2 m. It makes the player say "Excuse me." and nothing else. `begin` returns `'pending'`, and the provider reports `commit` when the line starts, 150 ms after the press (chosen). Releasing or turning away before that cancels it. A second press while the line plays is dropped.

| Time after t0 | What happens |
| --- | --- |
| 0 ms | The event `noticed` is queued. The work clock keeps running |
| 250 ms | The professional's eyes move. The client's follow at 400 ms |
| 650 ms | The professional's head has turned |
| up to 1,500 ms | The professional ends the current phrase |
| 1,700 ms | If the cause is still there, the first line starts. The interruption becomes final, `paused` is sent and the work clock stops |
| 30 s | The professional asks the player to wait outside |
| 60 s | The professional stands and asks the player to leave |
| 90 s | The assistant is called and comes to 2 m from the player |
| 180 s | The appointment is ended with the cause `player` |

All these times are chosen.

If the cause ends before 1,700 ms, both look back, the state never changes and `glanced` is sent. If the player leaves later, the professional waits 1,000 ms and turns back over 400 ms, so a pause ends 1,400 ms after the player leaves. A player who comes back within 5 minutes continues on the same schedule where it stopped.

**The lines.** The first line depends on the field and place. A lawyer or accountant says "Sorry, I'm with a client. Can it wait?" An agent says "Come on in, have a look around." An architect says "You can't be in here without a hat," inside a site, and "Can I help you?" outside it. A consultant says "Give me a minute?" A person says each line at most once in an interruption. The client says nothing the first time and "I've got to be back at work" at the second interruption of one appointment.

**What the player can say.** Three intentions matter: apologise or leave, ask something, and refuse. An apology lets the player stay 10 seconds longer before the next step. A question gets one true answer of at most 8 seconds, and the clock stays stopped. Asking for an appointment leads to the booking rule below. A refusal moves to the next step at once. `resident-dialogue` maps free speech to these. Its fallback is the silent schedule above.

**Lost time.** Let d be the planned length, p the total stopped time, and lateness counts as stopped time. The new end is

`end' = min(end + min(p, 10 min), next start − travel − 5 min)`

and never earlier than the present moment. With no next appointment the second term is the end of work plus 30 minutes, chosen as a tolerable late evening. The part of the work done is

`c = clamp((end' − start − p) ÷ d, 0, 1)`

| c | Result |
| --- | --- |
| 0.80 or more | `completed` |
| 0.50 up to but not including 0.80 | `shortened`. A 15-minute call is booked in the next free slot within two working days |
| below 0.50 | `rebooked`. A new appointment of full length is booked within five working days |

The limits are chosen. For a 60-minute meeting with nothing after it, p up to 10 gives c = 1, because end' moves with it. For p = 22, c = 48 ÷ 60 = 0.80, and for p = 70 or more, c = 0. An appointment ended by its cause uses the moment it ended as end'.

A client whose appointment is rebooked twice in a row because of the player leaves the practice. The practice then looks for another client. The professional and the client each record one observation through `resident-model` `commit`: subject themselves, actor the player, channel `sight` or `hearing`, event `appointment-interrupted`, the place, the outcome and no objects. `relationships.apply` has no outcome kind for this, so their opinion does not change until that item adds one. Do not reuse `insult`. Gossip does not spread it either.

**Booking one yourself.** The player may ask a professional who is not in an appointment, or an assistant at any time. The answer offers the first free slot of 30 minutes from the next hour on, and then the next two. The assistant says the agreed time aloud and this item holds the booking. It is also published to the player's messages with the new topic kind `appointment` (see Existing code). The first talk is free, chosen because fees belong to `lawyers-and-legal-aid`, `taxes-and-benefits` and `insurance`. If the player comes, the professional talks about the field and hands over to those items. If the player is more than 15 minutes late, the slot is `missed` like any other. A player who does not come twice is told that the book is full for 14 days.

**Reception.** If the player passes the reception desk toward the offices without an appointment, the assistant says "Do you have an appointment?" once and does not touch the player. When asked to leave and still inside 60 seconds later, the player is reported by this item's own `trespass` event. Nothing listens to it today. Later access and police items decide what follows. This item never grabs, blocks or removes the player.

### Lawyers

Each lawyer has one stable area, from `floor(draw × 100)` with the purpose `field`: 0–24 real estate, 25–44 family, 45–59 criminal, 60–74 civil and 75–99 business and wills. These weights are chosen, since I found no local count.

A weekday is a court day with a chance of 60% for criminal, 40% for family, 20% for civil and 0% for the others. This is chosen, and puts 20% of all lawyers in court on a weekday.

A court item supplied by `criminal-court-process` or `civil-disputes-and-small-claims` always replaces the drawn one. Without an owner, the hearing has a type from a draw below 100: 0–49 scheduling, 50–74 conference, 75–99 motion or trial. Scheduling starts at 9:00 for criminal, 10:30 for family and 11:00 for civil. Conferences and motions start at 10:00. Lengths are chosen: scheduling 45 minutes, a conference 60, a motion 180 minutes until the 13:00 break. When a 10% share of motions continues, it runs from 14:15 to 16:30.

The lawyer leaves so as to arrive 25 minutes before the hearing, chosen for the security line, the robing room and a word with the client. The lawyer carries a file case, and also a gown bag when the type is a motion or trial. In the street the lawyer wears a suit, and the gown goes on inside the courthouse. The client meets the lawyer at the courtroom door 15 minutes before the start.

A court does not wait. A lawyer who is up to 10 minutes late is heard. After that the matter moves to the end of the list, 60 minutes later, once. If the lawyer misses that too, it is `adjourned` for 14 days. A lawyer without the gown bag for a gowned hearing has it `adjourned` on arrival. These rules are chosen. Interrupting a lawyer who is walking to court gives one line without stopping: "I'm due in court. Call the office."

### Accountants

| Period | Days and hours | Appointments a day |
| --- | --- | --- |
| 1 to 31 March | Mon–Thu 8:15–18:00, Fri 8:15–17:00, Sat 9:00–15:00 | 3 + n(3) |
| 1 to 23 April | the same | 6 + n(3) |
| 24 to 30 April | the same | 8 + n(3) |
| 1 to 15 June | Mon–Fri 9:00–17:00 | 3 + n(2) |
| Every other day | Mon–Fri 9:00–17:00 | 1 + n(2) |

Hours are from the Waterloo firm above and counts are chosen. On a Saturday in season the count is at most 6. On a Friday it is at most 9.

A tax appointment takes 40 minutes with 10 minutes after it. On a weekday the starts are 8:30, 9:20, 10:10, 11:00, 11:50, 13:10, 14:00, 14:50, 15:40 and 16:30. The meal is 12:30 to 13:10, so the longest stretch without one is 4 hours 50 minutes. On Friday the last start is 15:40. On Saturday the starts are 9:15, 10:05, 10:55, 11:45, 12:55 and 13:45, with the meal from 12:25 to 12:55. When fewer clients come, use a random choice of the starts in time order.

From 24 to 30 April each accountant stays late on two drawn weekdays, eats from 18:00 to 18:30 and works alone until 21:00. This is chosen to give the street its lit April windows. The lights belong to `office-interiors-generator`. A client brings an envelope or a folder and leaves without it. If the deadline of 30 April falls on a weekend, the season ends on the next working day.

### Real estate agents

**Listings.** An agent has only the listings that `real-estate-and-rental-states` or `property-sales-and-mortgages` gives. This item never puts a home up for sale. Until one of them exists only the test stage has a listing.

**Lawn sign.** It is up for the whole listing and for 14 days after a sale. It stands on the property, at least 1.0 m behind the sidewalk (chosen for snow and mowers) and 5 m from the driveway where the front is wide enough. If it is not, take the point farthest from the driveway.

**Open house.** Each active listing has one on a weekend with a chance of 60%: Sunday for draws below 35, Saturday from 35 to 59, and none from 60 to 99. This is chosen. It runs from 14:00 to 16:00. An agent holds one at a time. A second listing of the same agent takes the other day, or waits a week.

| Time | The agent |
| --- | --- |
| 13:00 | Arrives, unlocks the house and takes the boards from the car |
| 13:05–13:35 | Puts out the boards, farthest first, 60 seconds at each |
| 13:40 | Hangs the "OPEN HOUSE" strip on the lawn sign |
| 13:45 | Opens curtains and switches lights on |
| 14:00 | Opens the door and stands 1.5 m inside or outside it |
| 15:50 | Last visitors enter |
| 16:00 | Says goodbye. Visitors inside have until 16:10 |
| 16:10–16:40 | Collects the strip and the boards, nearest first |
| by 18:00 | Nothing is left out |

These times are chosen around the published 14:00 to 16:00 and the 9:00 and 18:00 limits.

**Boards.** Put out one board at each of the nearest junctions, at most four and within 2 km of walking route. Every board must satisfy all distances of By-law 10-030 listed above. Try points on the boulevard at 1 m steps away from the junction, for up to 40 m. If none fits, skip that junction and do not break a distance. The arrow points along the shortest walking route to the house. Below 13 m/s of wind the board stands. Physics has no wind force, so this item reads `wind-field` `sample(point)` once a second for each loaded board. From 13 m/s, chosen as a strong breeze that tips light boards, it tips the board and physics takes the fall. An unloaded board is set flat. The agent does not see it until collection.

**Visitors.** The number of groups is `max(1, round((3 + n(8)) × W × (1 − 0.15 × m)))`. W is 1.0 when dry, 0.7 in rain and 0.5 in snow or thunder. m is the number of boards that were stolen, hidden, laid flat or turned away from the house, from 0 to 4. All are chosen. The result lies from 1 to 10. If a board changes during the event, apply the board factor only to the groups that have not yet arrived and drop the last ones first.

Divide the 105 minutes from 14:00 to 15:45 into one equal part per group, and draw one arrival inside each part. A group has one to three people and stays 8 + n(13) minutes, so 8 to 20. With ten groups each part is 10.5 minutes, so at most three groups are inside together. Each group is greeted within 20 seconds, looks around, asks one question and leaves by the front door. If the house has no interior, the agent skips the unlocking, curtains and lights, and everyone stays on the front path for the same time.

**The player at an open house** is a visitor. Nobody asks for an appointment. The agent greets the player, follows no closer than 3 m, and answers questions about price and rooms from the listing. If the player opens a drawer or carries something out, the agent reacts as the owner's representative, and `theft-and-shoplifting` decides the rest. Until it exists, `inventory-and-ownership` records a `take` change with a case, which this item reads through `subscribe`. After 16:10 the agent says "We're closed for today."

**Showings** are private. The agent meets one group at a listing between 10:00 and 18:00, uses the lockbox and stays 30 minutes. No boards are used. An interruption follows the general table.

**A missing board.** At collection the agent walks to the place, looks for 10 seconds, notes it and moves on. A board carried within 20 m and in sight is asked for once. The practice has a new board after three days, chosen as a supplier's delivery.

### Insurance brokers

Policy reviews use the general rules. A broker also makes one risk visit a week, on a Tuesday, Wednesday or Thursday drawn per week, to a business that is really open. It starts between 10:00 and 15:00, lasts 45 minutes and has four stops of 8 minutes: the front, the till, the stock or kitchen, and the back door. The broker photographs each stop, and the owner or manager walks along. The visits and lengths are chosen. If the premises have no interior, the broker photographs the front for 8 minutes and then continues as an abstract state inside. If the shop is closed on arrival, the visit is rebooked. After a claim, `insurance` can request a visit, which takes the place of the next drawn one.

### Architects

An architect visits each site with a contract every 14 days, chosen because the handbook asks for enough visits and gives no number. The day moves by −2 to +2 working days and the start lies between 8:00 and 15:00, so visits are not predictable, as the handbook asks. A visit has five stops of 8 minutes. The architect:

1. puts on vest, hard hat and glasses at the car or 5 m before the fence, which takes 12 seconds (chosen),
2. meets the superintendent at the gate or site trailer,
3. walks the stops, looks at the work, compares it with the drawing and takes one photo at each,
4. tells the superintendent what was seen, for 3 minutes,
5. writes the report at a desk for 45 minutes on the same or the next working day.

Boots are worn from home. Without a hard hat the architect does not enter. After 5 minutes the superintendent brings a spare one. If there is no gate or no superintendent, the visit is made from outside the fence, without steps 2 and 4. Rain does not stop a visit. Thunder, or wind above 14 m/s, moves it by one working day, chosen because lifting stops as well.

**Mathematics 4** is the one site drawn today. Its solid panels are about 2.1 m high with no gate, so only the scaffolds, decks and roof above them can be seen. The architect uses five points 2.5 m outside the quad fence: (−106.84 E, −261.20 S), (−98.79, −265.22), (−90.74, −269.24), (−82.69, −273.26) and (−74.63, −277.28). They are 9 m apart. The visit takes 5 × 8 minutes plus 36 ÷ 1.28 = 28 seconds of walking. When `campus-construction-sites` adds a gate, the inside route replaces them.

### Consultants

A consultant has no office. On two or three drawn weekdays, from 2 + n(2), the consultant works in a café and otherwise at home through `HomeOffices.setSessions`. The café day has a session from 9:30 to 12:00 and one client meeting in it, starting at 10:00 or 10:30. Choose the nearest café that is open, has a free place for two with power, and lies within 1,600 m of home, the walking limit of `office-workers-routines`. Then choose the same café 70% of the time as a habit.

The consultant buys one drink on arrival and another after 90 minutes, and the client is offered one. The laptop opens, a phone lies beside it and the bag keeps the place. If more than 85% of the places are taken, the consultant leaves after the current meeting. If the café has no places, closes or loses power, move to the next one, then home. These numbers are chosen.

If the player sits at the table, the consultant says "Sorry, I'm expecting someone." If the player stays 20 seconds, both move to another free place. If there is none, they talk outside and the lost time counts. Taking the laptop ends the meeting at once.

## States and edge cases

The states of an appointment are `planned`, `waiting`, `active`, `paused` and then one final state: `completed`, `shortened`, `rebooked`, `missed`, `adjourned`, `cancelled` or `unavailable`. A final state never changes. A rebooked appointment is a new record that names the old one.

- **Two causes at once.** A second interruption during a pause does not start a second pause. The pause ends when the last cause ends.
- **Violence.** A threat, a weapon or a punch skips the table. The appointment ends at once, and flee or fight belongs to the existing response rules. Both people keep the bodies and items they had.
- **Bodies.** Everyone uses the ordinary collision of residents. A professional never walks through the player. A blocked door or path is tried for 10 seconds, then another route, then the person asks the player to move. The blocked time counts as lost. A seated person pushed off a chair ends the appointment.
- **Walls, glass and doors.** Sight through frosted film does not count as noticing. An open door does. Breaking the glass is a sound that interrupts from t0 and ends the meeting.
- **An unconscious, arrested or dead professional.** Today's appointments become `cancelled`. Clients who are waiting leave after 15 minutes. The assistant calls the others. After a death `employers-and-workplaces` retires the position, and this item drops the book.
- **A fire alarm or power cut.** The appointment pauses. Everyone follows the building's rule. After a return the lost-time rule decides.
- **The player skips time.** Work out each appointment in order without bodies. Apply no interruption. Send each event once.
- **Off screen.** Only the state and place are kept. Nobody appears or disappears within 40 m of the player or in sight, from `office-workers-routines`. When a room loads in the middle of a meeting, people start seated in the talk phase of that minute.
- **Late results.** Every request carries the revision of the day. A booking, route or body that arrives for an older revision is released and ignored.
- **Partial failure.** If the professional's body fails, the client is told that the meeting is off and leaves. If a board model fails, its point stays empty and the count excludes it. A failure while planning marks only that person `unavailable`, with a reason.
- **Stop and restart.** On stop, end every claim, cancel future rooms, remove boards that were put out, drop pending work and return people to `office-workers-routines`. Stopping twice does nothing more. A restart gives the same plan and puts the boards back that should be out.
- **Holidays.** The game has no holiday list, so this item computes New Year's Day, Family Day (third Monday of February), Good Friday, Victoria Day, Canada Day, Labour Day, Thanksgiving, Christmas Day and Boxing Day. On these days there are no office appointments and no court. Open houses take place, except on 25 December, 1 January and Good Friday (chosen).
- **Clock changes.** Times are local. Both changes happen at 2:00 on a Sunday, before any appointment.
- **Winter.** Boards stand on the snow surface, and the top stays between 0.6 and 0.9 m above it. In December and January the porch light is on at open houses.
- **Saving.** Save one record, version 1: final states, player bookings, interruption counts, taken items and missing boards. Keep 30 days, chosen to include a 14-day adjournment and its next step. Everything else is worked out again. A reload in the middle of a pause restores the stopped time and the patience already used. An unknown version is left untouched and the item starts with no saved changes.
- **Between milestones.** A kind of appointment whose milestone is not built is not planned, so that time stays an ordinary office block, and `audit` names the milestone.

## Interfaces

### Provided

The service is `ProfessionalRoutines`. Its code, tools and exports live in the `independent-professionals` folders under `src/things/`, `tools/things/` and `public/assets/things/`.

```ts
type Field='law'|'accounting'|'estate'|'insurance'|'architecture'|'consulting'
type Kind='meeting'|'hearing'|'tax'|'showing'|'open-house'|'review'|'risk'|'site'|'cafe'|'call'
type Appointment={id:string;kind:Kind;professional:string;clients:string[];place:string;
 start:number;end:number;state:string;paused:number;reason?:string;replaces?:string;revision:number}
interface ProfessionalRoutines{
 field(person:string):Field|undefined
 book(person:string,date:string):Appointment[]|{unavailable:string}
 at(person:string,instant:number):Appointment|undefined
 slots(person:string,after:number,minutes:number):number[]
 request(person:string,client:string,start:number,minutes:number):Appointment|{refused:string}
 cancel(id:string,cause:string):boolean
 interrupt(id:string,cause:string,actor:string):()=>void
 due(place:string,from:number,to:number):Appointment[]
 carrying(person:string,instant:number):{item:string;held:boolean}[]
 boards(listing:string):{id:string;at:[number,number];yaw:number;state:string}[]
 provide(kind:'court'|'listing'|'site'|'cafe'|'client'|'sign'|'dialogue',owner:string,adapter:object):()=>void
 on(event:string,f:(e:object)=>void):()=>void
 audit(city?:string):object
 stats():{appointments:number;updateMs:number;frames:number}
}
```

The events are `booked`, `waiting`, `started`, `noticed`, `glanced`, `paused`, `resumed`, `trespass`, `ended`, `boardOut`, `boardMissing` and `boardIn`. Times are UTC milliseconds. Each event has a key made of the appointment, its revision and a running number, and is sent once. An ordinary interruption sends `noticed`, `paused`, `resumed` and later `ended`. A short one sends `noticed` and `glanced`. `interrupt` returns the function that ends its cause.

| Later item | Hook |
| --- | --- |
| `courthouse-staff-and-visitors` | `due` with the courthouse as the place gives each private lawyer, client, hearing and start. `carrying` gives the file case and gown bag. It takes over the bodies at the entrance and reports lateness |
| `criminal-court-process`, `civil-disputes-and-small-claims` | `provide('court', …)` replaces drawn hearings |
| `lawyers-and-legal-aid`, `taxes-and-benefits`, `insurance` | `slots`, `request` and `ended` for the player's own business, fees and results |
| `real-estate-and-rental-states`, `property-sales-and-mortgages`, `real-estate-site` | `provide('listing', …)`, and `request` for viewings |
| `real-estate-and-boulevard-signs` | `provide('sign', …)` replaces the fallback models. This item keeps deciding when and where |
| `job-real-estate-agent` | `book` and `boards`. A player agent takes over an open house as its professional |
| `professional-office-suites` | `due` for the waiting area, and practices as tenants |

### Used

On 24 December 2026 every item in this table is a spec or a name without code, except those in the last row.

| Dependency | Use | If it is missing or has no provider |
| --- | --- | --- |
| `office-workers-routines` | `OfficeRoutines.connect(owner, {kind:'appointments', value})`, so an appointment replaces desk blocks. `plan`, `state` and `next` | Declared dependency, needed first |
| `office-interiors-generator` | `positions`, `rooms`, `reserve`, `cancel` and `on` | A unit that is not ready keeps abstract state |
| `employers-and-workplaces` | `assignments`, `roster`, `forBranch`, `publicView` and absences | No practice exists, and `audit` says so |
| `job-catalogue` | `forRoutine('independent-professionals', …)` and the calendar | The hours in this spec |
| `suburban-office-buildings` | `forUnit` and `entries` for small practices | Abstract state |
| `mid-rise-office-buildings` | It has no spec yet. Needed: entries, the lobby desk, lift landings and the unit of each floor | People above ground stay abstract and are listed by `audit` |
| `daily-routine-planner` | `register`, `availability`, `quote`, `reserve`, `depart`, `interrupt` and `completion` | It is a dependency of `office-workers-routines` |
| `cafe-and-bakery-interiors` | `CafeInteriors.power` and `visitors`, with orders through `FoodOrders` | The stage table only |
| `campus-construction-sites`, `construction-site-equipment` | A gate, a usable trailer and a superintendent | Mathematics 4 from outside. Its seven drawn trailers stand behind the fence and cannot be reached |
| `business-and-formal-wear`, `laptop-and-computer-use`, `everyday-motion-library` | Gown, suit, laptop and gestures | Existing clothes, the `laptop` of `src/furniture.ts`, and the seated talk poses of `character-animation` |
| `sign-face-generator`, `held-props-and-grips`, `inventory-and-ownership`, `physics-and-ragdoll`, `wind-field`, `environment-state`, `perception`, `resident-model`, `messaging-backend`, `interaction-arbitration`, `localized-text-system`, `subtitles-and-captions` | Sign text, carried items, ownership, falling boards, wind, noticing, memories, messages, the offer and captions | Built today |

List only registered features in `requires`. An unknown ID there, or an exception in `setup`, stops every feature and the map. So `setup` catches its own errors, reports them through `audit` and returns a service with no practices. An exception in `update` releases this item and all that depend on it, so one person's failure is caught for that person. Later owners join through `provide`. An unknown kind in `provide` and an unknown event name in `on` throw a `RangeError`. Events leave a queue, at most 32 a frame, and an error in one listener does not reach the others.

**Who decides.** Courts, listing owners, employers and offices decide their own subjects. This item decides the book, the reaction to an interruption and the lost time. A safety event beats all of them. When an appointment and an office block overlap, the appointment wins and the block is skipped.

### Existing code

- **Keep** `public/assets/population.json` and `src/neighbours.ts` unchanged. This item reads them only through `employers-and-workplaces`.
- **Keep** `src/construction.ts`. The architect reads the fence line and changes nothing.
- **Change** `src/main.ts` by one getter for the test controls. The host finds `src/things/independent-professionals/thing.ts` by its folder.
- **Change** `src/crowd.ts` and `src/connections.ts`. `talk` finds only people in `crowd.selected`, within 2.4 m. The hook `crowd.guests` adds staged people there. `personal-records` or `office-workers-routines` delivers it, whichever is built first, otherwise this item does. Each person gets a numeric ID through `residents.alias(number, id)`, repeated after every load. The question "What are you up to?" (`ask`) then answers with the appointment. Milestone 2 adds the choice "Can I book a time?" beside it, because the "Excuse me." offer alone cannot book.
- **Change** `src/things/messaging-backend/topics.ts` in milestone 2. It has no kind for an appointment. Add `appointment` with start, place and party, and its check in `validFact`.
- **Change** `src/things/localized-text-system/messages.ts` and its pending French file. Every spoken line is a text key, because captions accept nothing else.
- **Change** the sign catalogue. `sign-face-generator` accepts these faces only under the owner `real-estate-and-boulevard-signs`, with an adoption record.
- **Add** `tests/independent-professionals.test.mjs`. Run it with the tests of `resident-model`, `game-clock`, `inventory-and-ownership`, `localized-text-system` and `messaging-backend`. No file is moved or deleted.

### Test controls

`walk.professionalsQA`, on localhost with `?qa` only, offers `stage(name)`, `force(values)` for every draw, `appointments(list)`, `interrupt(id, cause, start, end)` at given instants, `body(person)`, `events()`, `advanceTo(instant)`, `play(seconds)`, `weather(values)`, `reload()`, `cost(on)` and `clear()`. The stage names are `practice`, `court`, `season`, `listing`, `site` and `consultant`. Milestone 1 delivers the control with `practice`. Each later milestone adds its own stages.

- `advanceTo` works out the state by the loading rule, places the bodies and pins that instant.
- `play` takes the clock from `clockQA.live()`, moves it to the present moment with `service.skip`, calls `clockQA.unpin()` and then `walk.step(1/60)`. One minute is 3,600 steps. How long that takes has not been measured.
- `weather` passes environment pins such as `storm` and `wind`, because the harness `sky` has no thunder.
- Staged people vanish on a page load. `reload` stages the same IDs again before the saved record is read. It runs on a direct `?qa` page, since a harness case fails on navigation.
- Clients start at the edge of the ground that the `office-workers-routines` stage adds, because floor O is only 24 m wide. `stage` moves them to the public door on that route.

## Coverage

The item covers every practice in Waterloo and Kitchener that a tenancy owner publishes. The wishlist entry for `professional-office-suites` counts 15 estate agents, 11 insurance brokers, 10 financial advisers and 8 lawyers, which is 44 offices. With one practitioner and one assistant each that is 88 people. Numbers of tax preparers, architects and consultants come from `Employers.audit` and must not be invented here.

`public/assets/population.json` has 2,493 people and none has one of these professions. All 338 office people work off the map, and the courthouse is off the map too. So the real count today is 0 practices, 0 listings and 1 site. Until providers exist, `audit` reports the rest as 0 and names each missing provider.

`audit` places every practice in exactly one state: `active`, `abstract` with a reason, or `unavailable` with a reason. The three add up to the published number.

## Art direction

The clothes and rooms belong to other items. This item delivers eight small props, in original designs with invented practice names.

- **Lawn sign.** A white wooden or steel post and arm. The post is 1.45 m high. The panel is 0.60 × 0.90 m, from 0.30 to 1.20 m above the ground. The open house strip is 0.60 × 0.10 m, from 1.22 to 1.32 m. The area per side is 0.54 + 0.06 = 0.60 m², the Waterloo limit, and 1.45 m is below the limit of 1.5 m.
- **Open house board.** A folding board, 0.65 m wide, 0.88 m high when open and 0.50 m deep at the foot. Its printed face is 0.60 × 0.80 m. From the top it has a 40 mm margin, OPEN at 110 mm, 30 mm, HOUSE at 110 mm, 40 mm, an arrow of 200 mm, 40 mm, the weekday line at 60 mm and a 40 mm margin, 670 mm in all. "SUNDAY 2–4" is about 360 mm wide, and its letters exceed the required 50 mm.
- **Gown bag** in black cloth, 0.60 × 1.10 m, folded over the arm. **File case** on two wheels, 0.45 × 0.35 × 0.25 m. **Folder** and **envelope of receipts.** **Clipboard** with a drawing. **Hard hat and vest** as one worn set.

Sizes without a by-law are chosen from ordinary objects. Boards have scuffed corners, a sun-faded print and mud at the feet in spring. Use the material library families `wood`, `fabric`, `plastics` and metal. Paper uses `fabric` with a flat normal map, because the library has no paper family. All words on signs are printed by `sign-face-generator` as part of the panel. Invented names are checked against real local firms, and phone numbers come from `phone-network-and-numbers`.

| Prop | Triangles, near | Triangles, far | Most visible at once | Near total |
| --- | --- | --- | --- | --- |
| Lawn sign | 600 | 60 | 4 | 2,400 |
| Board | 400 | 24 | 8 | 3,200 |
| Gown bag | 700 | 80 | 3 | 2,100 |
| File case | 900 | 80 | 4 | 3,600 |
| Folder or envelope | 120 | 12 | 20 | 2,400 |
| Clipboard | 200 | 12 | 2 | 400 |
| Hard hat and vest | 1,800 | 200 | 2 | 3,600 |

The worst case is 17,700 triangles, in at most 7 instanced draw calls. All props share one atlas of 1,024 × 1,024 pixels with colour, normal and roughness maps in KTX2, as BC7 or ASTC 4×4. At 1 byte a pixel plus mip levels that is 3 × 1.33 = 4.0 MB. Sign faces use the budget of `sign-face-generator`.

Change to the far model only where its largest error is at most half a pixel at 1,080 lines and a 56° lens. There one metre covers 1,015.6 ÷ D pixels, so an error of 15 mm is half a pixel at 30.5 m. Change at 31 m. Remove hand-held paper beyond 200 m, where a 0.21 m folder is about one pixel. Boards and lawn signs stay as long as their street is loaded.

Render the props beside the approved held props in `public/assets/things/held-props-and-grips/`, under the same light.

## Milestones

```json
[
  {"title":"Give professionals an appointment book and real client meetings","goal":"Add ProfessionalRoutines with fields, seeded days, room bookings and clients who arrive, wait, are fetched, sit, talk and leave, shown on the professional office stage with forced test controls."},
  {"title":"Let the player interrupt, delay, spoil and book appointments","goal":"Add noticing, the timed reaction, patience, resuming, the lost-time rule, rebooking, reception, player bookings and saved exceptions."},
  {"title":"Send lawyers to court and fill the accountants' tax season","goal":"Add hearings with start times, gown bags, lateness and adjournments, and the March to June calendar with tax slots, Saturdays and late evenings."},
  {"title":"Run weekend open houses with lawn signs and boards","goal":"Add listings by provider, sign placement by the by-law distances, the agent's afternoon, visitor groups, showings and the effect of missing boards."},
  {"title":"Add site visits, risk visits and café days","goal":"Add architects at Mathematics 4 and fixture sites, brokers photographing open businesses, and consultants who hold a café table, buy drinks and meet clients."},
  {"title":"Cover every practice in both cities and prove the cost","goal":"Connect all published practices, listings, sites and cafés, add the audit with reasons for every gap, and meet the time, triangle, memory and reduced-detail limits."}
]
```

## Acceptance checks

I worked out these checks from code and data. None has been run, and none can be set up today, because this item and its dependencies are specs only. Checks 1 to 13 and 19 need milestone 1 of `office-workers-routines` and milestone 4 of `office-interiors-generator`, with its milestone 5 for the boardroom. Checks that need a voice or glance through glass also need its milestone 2. Each milestone here delivers the stage it names.

**Common setup.** Use the capture harness with `when` at the date and start time of the check in Toronto time, `sky` `Clear`, `seed` 421 and 960 × 540. World seed is 1. Wait for the gate `independent-professionals/booked`. The harness and `clockQA.pin` both hold the city clock still, so move time only with `professionalsQA.advanceTo` and `play`. Moments in one run go forwards. A step back is a new case. Freeze other residents and traffic. Yaw 0 faces north and positive yaw turns west. Every recording camera is independent of the player and has a 56° lens. Pass event times within 50 ms unless a check says otherwise.

**Office stage.** Stage `practice` uses the `professional` stage of [office-interiors-generator](office-interiors-generator.md) on test floor O. The unit point (x, z) is at 9.65 + x east and 76.70 − z south. The public door is at (17.65, 76.70). The date is Tuesday, 16 June 2026. The wide camera is at (17.65 E, 82.70 S), height 16.0, yaw 0, pitch 0.760, with the option `open`. The fixture lawyers `pro-1` to `pro-4` have the first four private offices from the south, and each has an assistant. "At office 2" means that the player starts in the corridor at (13.90, 72.70), which is unit (4.25, 4.00), and faces west with yaw 1.571.

1. **Milestone 1, player camera, a client is fetched.** Put the player at (18.55, 71.35), unit (8.90, 5.35), yaw 2.975, looking past the reception desk at the public door. Force one meeting for `pro-2` from 10:00 to 10:30 with a client 5 minutes early. Go to 9:54 and `play(120)`. At 9:55 the client passes the public door, gives a name and then waits. Go to 9:59 and `play(120)`. `pro-2` comes to the client, both walk to office 2, sit and send `started` by 10:01. Go to 10:29:30 and `play(90)`. At 10:30 both stand, and the client leaves by the public door.
2. **Milestone 1, wide camera, four offices.** Force 10:00 to 11:00 meetings: `pro-1` and `pro-2` with one client each, `pro-4` with three clients in the boardroom, and none for `pro-3`. At 10:10 expect 4 professionals, 4 assistants and 1 + 1 + 3 = 5 clients, 13 people in total. `pro-3` is at the desk and the waiting area is empty. The boardroom panel says In use.
3. **Milestone 1, edge case, lateness.** Force the client of a 10:00 meeting to arrive at 10:15:00 and expect `started`. Repeat with 10:15:01 and expect `missed`, and no professional talking to an empty chair. Do both also with three clients in the boardroom, where `pro-4` is inside from 10:00 and the booking of 10:00 to 11:10 is not released at 10:10. In a new case, book the boardroom for the player from 10:00 to 11:00 first. Expect the three-client meeting to move to 11:00.
4. **Milestone 1, the seeded days.** Plan lawyers `p0` to `p3999` for the purpose `field`. Expect 972 real estate, 811 family, 592 criminal, 624 civil and 1,001 business and wills, which add up to 4,000. I computed these with the draw rule in this spec, date part `'habit'` and slot 0.
5. **Milestone 2, player camera, a short look and a real interruption.** At office 2, with a 10:00 to 11:00 meeting active and the door closed, go to 10:09:50 and `play(20)`, open the door at 10:10:00 and start closing it 1.0 s later. Expect `noticed` and `glanced`, and no pause. Open it again at 10:15:00, walk in and stand still. Expect the eyes to move at 250 ms, the head to have turned by 650 ms, and the line and `paused` at 1,700 ms. At 30 s comes the request to wait outside.
6. **Milestone 2, player camera, the clock resumes.** Use `interrupt` on the same meeting with a cause from 10:20:00.000 to 10:20:46.700. `paused` is at 10:20:01.700 and `resumed` at 10:20:48.100, which is 1,400 ms after the end. The lost time is 46.4 s. The meeting ends at 11:00:46.4 and is `completed`.
7. **Milestone 2, edge case, lost time.** Force the lost time of a 60-minute meeting with nothing after it. For 0, 10, 22, 40 and 41 minutes expect c = 1, 1, 0.80, 0.50 and 0.483, so three times `completed`, then `shortened` and `rebooked`. Then place another meeting at 11:15 in the same office and force 20 minutes. Expect the end at min(11:10, 11:15 − 0 − 5 min) = 11:10 and c = (70 − 20) ÷ 60 = 0.833, `completed`.
8. **Milestone 2, wide camera, the player stays.** Hold the player in office 2 from 10:15:00. At 60 s the professional stands. At 90 s the assistant walks up to 2 m. At 180 s the meeting ends. c = (18 min − 178.3 s) ÷ 60 min = (1,080 − 178.3) ÷ 3,600 = 0.250, so it is `rebooked`. No body overlaps the player. In a second run, on a direct `?qa` page, save at 120 s, load the page again, call `reload()` and put the player back in office 2. Expect the end at 180 s, not at 300 s.
9. **Milestone 2, booking.** Ask the assistant for a time at 9:20 when `pro-2` is busy only from 10:00 to 11:00. The first offer is 11:15, because the gap of 10 minutes ends at 11:10 and the grid step is 15. The meal moves from 11:30 to 12:00, the first grid start after the talk ends at 11:45 and its 10 minutes pass. The assistant says the time, and one `appointment` message arrives. This check also proves `crowd.guests`. Come at 11:15 and be received. In a second run come at 11:30:01 and find it `missed`.
10. **Milestone 3, player camera, a lawyer leaves for court.** Stage `court` puts a hearing-room door and a bench on floor O and gives a fixture route of 12 minutes. Force `pro-1` to have a motion at 10:00. Put the player outside the public door at (19.65, 78.00), yaw 0.994. The arrival target is 9:35, so the lawyer leaves at 9:23, or up to 60 s earlier. Go to 9:21 and `play(150)`. The lawyer wears a suit and carries a file case and a gown bag. Force a scheduling matter instead, and expect a 9:00 start and no gown bag.
11. **Milestone 3, edge case, court does not wait.** Force arrivals at 10:10:00, 10:10:01 and none. The first is heard. The second is heard at 11:00. The third is `adjourned` to 30 June, which is 16 + 14. Then take the gown bag before the lawyer leaves, and expect `adjourned` on arrival.
12. **Milestone 3, wide camera, the last day of tax season.** Stage `season` makes the four professionals accountants. Set `when` to Thursday, 30 April 2026, 8:15, and force ten appointments each and no late or missing client. Use `advanceTo` one minute after each of the ten starts in this spec and expect 4 active meetings each time, 40 clients in all. At 12:45 all four eat. At 17:10 the last meetings end and at 17:15 no client is inside. In a second case force `pro-1` to stay late and expect one person at 20:30.
13. **Milestone 3, edge case, the calendar.** Read the allowed counts with the smallest and largest draw. Expect 1–2 on Friday 27 February, 3–5 on Monday 2 March, 6–8 on Thursday 23 April, 8–9 on Friday 24 April, exactly 6 on Saturday 25 April, 1–2 on Friday 1 May, 3–4 on Monday 15 June and 1–2 on Tuesday 16 June 2026. With the purpose `court` and slot 0, plan court days for `p0` to `p3999` on Monday 15 to Friday 19 June and expect 743, 840, 790, 788 and 779. The expected mean is 4,000 × 0.20 = 800.
14. **Milestone 4, player camera, following the board.** Stage `listing` lists the house block 243697052 on Dietz Avenue South for the test. The date is Sunday, 21 June 2026. Force boards at (739.91 E, 1183.05 S) and (767.92, 1230.39). They are 55 m apart, above 50 m. The first is 11.2 m from the edge of Dawson Street, above 10 m. Put the player at (743.84, 1185.38), yaw 1.037, at 13:50. Before the stage fixes these points, the builder measures the driveways, which I did not check, and moves a board that is less than 5 m from one. The board stands between the curb and the sidewalk, and the arrow points along Dietz Avenue toward the house. "SUNDAY 2–4" can be read.
15. **Milestone 4, wide camera, the afternoon.** Put the camera at (739.26, 1219.46), 5.0 m above the ground, yaw −1.036, pitch 0.10. Force six groups with centred draws and stays of 15 minutes. Each part is 105 ÷ 6 = 17.5 minutes. The house block has no interior, so everyone stays on the front path. With `advanceTo`, expect arrivals at 14:08:45, 14:26:15, 14:43:45, 15:01:15, 15:18:45 and 15:36:15, and never two groups at once. The lawn sign is at (761.78, 1210.78). By 16:40 the boards and the strip are gone and the lawn sign remains.
16. **Milestone 4, edge case, a stolen board.** Repeat check 15 and take one board at 14:30, after two arrivals. Four groups remain, and round(4 × 0.85) = 3, so five come in total and the 15:36:15 group is missing. At collection the agent looks for 10 s and sends `boardMissing` once. With draws of 0 and 7 and the worst and best conditions expect 1 and 10 groups. At 18:00 no board is out in any run.
17. **Milestone 5, player camera, the architect.** Stage `site`, Wednesday, 17 June 2026, 10:00. Put the player at (−88.73, −265.22), yaw 0.463, facing the fence of Mathematics 4. The architect wears hat, vest and glasses, reaches (−90.74, −269.24) as the third stop, looks up, checks the drawing and takes one photo. The third stop starts 2 × 8 minutes plus 18 ÷ 1.28 = 14 s after the first, within 5 s.
18. **Milestone 5, wide camera, the whole visit.** Put the camera at (−86.05, −259.85), 4.0 m above the ground, yaw 0.463, pitch 0.05, and follow the architect with yaw only. Expect five stops, no step through the fence, and an end 40 minutes and 28 s after the first stop starts, within 10 s. In a second case call `weather({storm:true})` at 9:00, and expect no visit and a new one on Thursday, 18 June.
19. **Milestone 5, player camera, the café day.** Stage `consultant` uses the bare floor O without the office, whose waiting seats would stand here. It places one table with two chairs and power at unit (13.50, 2.00), declared as a café open from 7:00 to 19:00. Put the player at (20.65, 74.70), yaw −1.571. The consultant sits from 9:30, the client from 10:00 to 11:00, and drinks are bought at 9:30 and 11:00. Walk past at 1.3 m and expect no reaction. Stand at 1.1 m for 1.6 s and expect `noticed`.
20. **Milestone 5, edge case, the broker finds a closed shop.** Use a fixture shop that is open 11:00 to 17:00. A visit at 11:00 has four photos and lasts 45 minutes. Close the shop before arrival and expect `rebooked`, with no person inside.
21. **Milestone 6, player and wide camera, a real practice.** Ask `audit` for the first active practice in address order. Put the player 6 m outside its entry, facing it, and the wide camera 25 m back and 12 m up. On 16 June 2026 go to 9:58 and record `play(240)`, then compare 9:50 and 10:10 as moments in a second case. Every client matches `due`. If no practice is active, record check 2 with both cameras and list the missing providers. The check then passes on the stage.
22. **Milestone 6, edge case, both cities.** Run `audit('Waterloo')` and `audit('Kitchener')`. The three states add up to the published practices, nobody has two overlapping appointments and no board breaks a distance. With today's data expect 0 practices, 0 listings and 1 site. On 1 July 2026 expect no office appointment or hearing.
23. **Milestone 6, performance.** On stage `practice` use 16 workers, 8 active meetings and all props at their largest counts, at 1,280 × 720 on Ralph. Milestone 1 first records the same view for 600 frames without this item, as the baseline. Then record 600 with `cost(true)`. `stats().updateMs` grows by at most 120 ms, a mean of 0.2 ms a frame. `walk.info()` shows at most 17,700 more triangles and 7 more calls than the frozen view without the props. Planning 88 people takes at most 30 ms in total, spread over frames. Judge sums over many frames, since a browser timer is too coarse for one. These limits are chosen and nothing has been measured. If the baseline shows they are wrong, change them here with the reading.
24. **Milestone 6, reduced detail.** Freeze one lawn sign, one board, one file case and one hard hat at 5, 15, 30, 32 and 60 m from an independent camera at 1,920 × 1,080. Capture once with the distance rule and once with full detail forced. At most 0.1% of the pixels differ, and none by more than 8 of 255 in any channel.

## Out of scope

The owners in the two Interfaces tables keep their own subjects. Also out:

- The courthouse building: `waterloo-region-courthouse`.
- The player working as an agent: `job-real-estate-agent`.
- Large insurers: `insurance-head-offices`.
- Construction crews: `trades-and-construction-crews`.
