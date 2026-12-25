# Trips out of the region

## Summary

The map covers Waterloo and Kitchener. This item lets the player leave it and come back. A train, coach or flight takes the player off the map through a short covered transition. The player then either arrives in a detailed interior with no exterior, such as the Breslau airport terminal or a family home, or returns to the map hours or days later with the city moved on.

This item owns the list of places beyond the map, the saved record of one trip, the transition that joins the vehicle to the place, and the return. Vehicles, timetables, time, money and saving stay with their owners, and this item calls them.

The player boards a real vehicle in the world and pays on it. The current map has one vehicle that leaves the region, the double-deck coach signed "25 SQUARE ONE" standing at platform 6 of University of Waterloo Station. The coach is scenery today: its doors are drawn open, it never moves and it has no driver. This item gives it a closing door. Trips to Toronto use it from milestone 1 and trips to the family home from milestone 2. Other vehicles join by registering with this item as they are built.

## References

All pages were opened or searched on 24 December 2026. Pages that would not open are marked as search summaries. No timing came from video.

**How other games leave the map**

- [Stardew Valley's Calico Desert](https://stardewvalley.fandom.com/wiki/Calico_Desert), read as a search summary. A bus at a fixed stop sells a ticket to a separate place that cannot be walked to, and the ride home is free. Take the real stop, the working hours and the free ride home, so that nobody is stranded.
- [Red Dead Redemption 2 train tickets](https://www.shacknews.com/article/108120/how-to-fast-travel-in-red-dead-redemption-2), read as a search summary. The player buys a ticket from a clerk, a short film covers the journey and fares grow with distance. Take the short cover and the fares. Here the player sits in the vehicle.
- [design/direction.md](../direction.md) gives the feel of a move across the map: three pulls with about 0.6 s of hold after each, a cloud wait and three steps down, with no white flash. This item borrows only the 0.6 s beat and the rule against a white flash.

**Real journeys**

- [GO route 25 times](https://busschedules.org/go-bus-25-schedule/), a third-party copy. Weekday coaches leave the University of Waterloo at 05:25, 06:20, 07:15, 10:30, 11:25, 13:25, 17:15 and 22:30, and reach Square One in Mississauga at 07:05, 08:05, 09:05, 12:15, 12:35, 14:45, 19:10 and 00:10. Weekday coaches leave Square One at 05:45, 06:15, 07:00, 08:45, 10:20, 15:45, 21:45 and 23:45, and arrive at 07:25, 08:00, 08:25, 10:30, 11:35, 17:50, 23:25 and 01:20. The [official table 25](https://assets.metrolinx.com/image/upload/v1776168229/Documents/GO/full-schedules/FS25042026/TABLE25.pdf) could not be read here, so check these times against it on import.
- [Kitchener GO to Union Station](https://rerouteapp.ca/go-transit/trips/kitchener-to-union) lists 11 weekday trains that take 94 to 110 minutes. The [official table 31](https://assets.metrolinx.com/image/upload/v1794408881/Documents/GO/full-schedules/FS28112026/TABLE31.pdf) is the source for `intercity-trains`.
- [GO service in the holidays](https://seanmarshall.ca/2026/12/02/a-holiday-surprise-from-go-transit/) was cut from 19 December 2026.
- [GO's student discount](https://www.gotransit.com/en/student-savings/post-secondary-discount) is 40 percent for full-time students using PRESTO. Search summaries put fares between Waterloo and Toronto at 10 to 20 dollars. No exact fare was found.

**The airport**

- [The airport's Wikipedia page](https://en.wikipedia.org/wiki/Region_of_Waterloo_International_Airport) describes one terminal, flights to Calgary and Route 78 to Sportsworld Station.
- [The departures lounge opening](https://www.passengerterminaltoday.com/news/lounge/region-of-waterloo-airport-opens-20000ft2-departures-lounge.html), read as a search summary, gives 20,000 square feet, 500 seats and six new boarding gates. Wikipedia lists four. Use six.
- [The arrivals building opening](https://www.waterlooairport.ca/newsroom/posts/official-opening-of-the-new-domestic-arrivals-building-at-the-region-of-waterloo-international-airport-ykf/) names self-service kiosks, shared airline counters and a third security line.
- [Kitchener to Calgary flights](https://www.flightsfrom.com/YKF-YYC), read as a search summary, include one leaving at 06:05 and landing at 08:15 Calgary time. Check-in closes 60 minutes before departure.

**Project sources**

- [enterable-interior-runtime](enterable-interior-runtime.md), [world-streaming](world-streaming.md), [save-state](save-state.md) and [game-clock](game-clock.md) are the four dependencies.
- [The terminal plan](../../src/terminal-plan.ts) and [the bus interior](../../src/bus-interior.ts) hold the coach, its 81 seats and its card reader.

## Player experience

It is Friday 18 December. At platform 6 the coach stands with its door open. The player walks up the step and taps the reader beside the driver's seat. A small ticket card opens with two places on it, the family home in Mississauga and Toronto. The player picks Toronto, sets the return for Sunday and pays. They climb to the upper deck and sit by the window.

At 17:15 the door closes. The engine note rises. The view goes dark over about half a second, and the dark holds the place and the time running forward. Then it is Sunday at 17:50. The player stands on the platform beside the coach. It is dark, any messages are waiting, and Friday's party has happened without them.

On a trip home the dark lifts in the front hall of a house, with stairs, a lit kitchen and their old room upstairs. They can walk anywhere, sit down and talk to their parents, and sleep in the bed once `wait-and-sleep-interface` exists. The blinds are down. When they open the front door the game says which coach that would mean and when it gets back. They can close the door again and stay.

At the airport the player checks in, waits in a security line and finds a gate. If they arrive too late the counter is closed.

Good results look like this:

- The player always knows which vehicle they are on, where it goes and when they will be back.
- The city has clearly lived through the missing days.
- Nothing is lost on the way. Money, belongings and the parked car are where the player left them.
- The player can always get home, even with no money.

Bad results look like this:

- A menu sends the player to Toronto from their bedroom.
- The player returns inside a pillar, on the roadway or before they left.
- A failed load takes the fare and leaves the player on the platform.
- The house shows sky, a street or a black gap through a window or door.

## Behaviour and numbers

All civil times are in the America/Toronto zone unless another is named. All money is in Canadian cents.

### Places

A **place** is a destination with an ID, a name, a way in, a way out and an optional interior. Start with these three. Their times from the vehicle's last stop are chosen.

- `family-home` has an interior. The coach goes to Square One, then a parent drives the player for 25 min.
- `toronto` has no interior, so the player comes back later. The coach goes to Square One, then a second coach reaches Union Station after 20 min of waiting and 40 min of riding, 60 min in all.
- `airport` has an interior. A ground vehicle takes 0 more min, and a landing flight 15 min to leave the aircraft.

`character-creator` may later give the family home another city. Until it does, the home is in Mississauga. If no vehicle serves that city, list the home under the closest served stop. The last part is then 25 min plus 1 min per kilometre beyond 20 km, up to 300 min: 25 min at 20 km, 85 min at 80 km and the limit at 295 km. These numbers are chosen to follow a road speed of 60 km/h.

### Coach runs

Use the published times in References on Monday to Friday. On Saturdays, Sundays and Ontario holidays use a chosen set until `go-and-intercity-coaches` supplies the real one: leaving Waterloo at 10:30 and 17:15 and Square One at 15:45 and 21:45, with the weekday journey times. The coach at platform 6 stands for the next run in the list. A run that arrives after midnight belongs to the day it left.

Resolve every run through the clock's calendar and `resolve`, never by adding hours to a date. A trip that leaves on Friday 18 December 2026 at 17:15 and comes back on Sunday 20 December at 17:50 lasts 48 × 3,600 + 35 × 60 = 174,900 s. The same trip from Friday 30 October to Sunday 1 November crosses the end of daylight time, so it lasts 174,900 + 3,600 = 178,500 s.

### Choosing and paying

The existing reader on the coach keeps its place, its two notes and its reach of 0.989 m. Today pressing E on it only plays the notes. Now it also opens the ticket card, a new panel owned by this item. Register an activity owner named `places-beyond-the-map` in `registerOwners` in `player-activity-state/live.ts` with the intents `openMenu`, `menuChoice`, `closeMenu` and `travel`. The card lists the places this run can reach. Each row shows the arrival time, the return day and the fare. Up and Down choose a place, Left and Right change the number of nights, Enter or a click pays, and Escape closes the card. The world keeps running while the card has the keys.

- Nights run from 0 to 14, chosen as a two-week holiday. A player at the family home can stay longer. The card opens on 2 nights, a weekend.
- With 0 nights the return is on the same day. It must give the player at least 180 min at the place, a chosen shortest useful visit. If no return fits, 0 is skipped.
- With 1 or more nights the return is the 15:45 coach on the return day. If that run does not exist, use the next one that day, and then the first one the day after.

Example: the 10:30 coach reaches Square One at 12:15 and Toronto at 13:15. The 15:45 return means leaving Union at 14:45, which gives 90 min and fails. The 21:45 return means leaving at 20:45, which gives 450 min and passes, with the player back at 23:25. The 17:15 coach reaches Toronto at 19:10 + 60 min = 20:10, and leaving at 20:45 gives 35 min, so 0 nights is not offered.

Coach fares are for the whole round trip and are paid once.

- Family home by coach: 2,800 for an adult and 1,680 for a full-time student, who pays 60 percent.
- Toronto by coach: 3,400 and 2,040.
- Flight: 18,900 each way for everyone.
- Road trip between the airport and Waterloo: 5,000 each way for everyone.

These are chosen values. The coach fares are two single fares of 1,400 and 1,700, which sit inside the published 10 to 20 dollar range. The student fare is exact, with no rounding: 0.6 × 2,800 = 1,680. The player is a student while `city.state.data.learning` holds a term. A new game has none until the player chooses to enrol, so the adult fare applies first. Replace the numbers when `economy` or a transport owner publishes a tariff.

Payment is one `economy.transfer` from the player's bank account with its credential, or from cash if the bank balance is too small. Never split it. The other leg is the carrier's `till` account, opened once by `world`. Do not use a `clearing` account, because an actor may only use their own. Read both accounts immediately before each command, because `expected` must hold their current revisions. If one changes first, read again and retry once. A new game has 0 cents in the bank and 4,500 in cash, so a first trip is normally paid in cash.

The economy accepts a serial only when it is one more than that producer's last. Opening the till, each payment and each refund all take the next serial of the producer `places-beyond-the-map`, so the trip number cannot be the serial. The trip record stores both. A refund is made in the name of the till's owner, the carrier, and names the original payment.

If neither account can pay, the card says "Not enough money for this trip" and nothing changes.

Leaving the coach before the door closes does not cancel the ticket. It is good for that run only, and an unused ticket is refunded in full at the door-close instant. Pressing E on the reader with a ticket offers "Cancel trip" with the same refund. A player with no ticket who is still aboard at the door-close instant sees the line "Tap your card or step off". The door stays open and the run is cancelled after 120 s, a chosen wait. The coach then stands for the next run. Other people never hold the coach.

### One departure, from tap to arrival

Time zero is the instant the door closes, which is the run's departure time. The lengths of the cover are chosen. The fades use the 0.6 s beat from the direction document.

| Time from door close | What happens |
|---|---|
| Any time before | The player taps and pays. The place starts loading at once. |
| −60 s | A door chime sounds and the line "Leaving in one minute" shows. The reader stops selling tickets. |
| 0 s | Apply the aboard test below. If the player is aboard with a ticket, they are travelling. If not, they are not. The door begins to close and its collider becomes solid. |
| 0 to 1.2 s | The door closes. The player may still walk about inside, sit or stand. Jumping or pushing at the door does nothing. |
| 1.2 to 4.2 s | The engine rises and the player keeps looking and moving freely. |
| 4.2 to 4.8 s | Begin the `travel` action. The view and the outside sound fade to dark. |
| 4.8 s | The trip is committed. Clock, position and scene change under the cover. |
| 4.8 to 7.2 s | The place and the running time are shown for at least 2.4 s. |
| Ready, no earlier than 7.2 s | The cover lifts over 0.6 s and control returns with the first visible frame. |

The shortest transition is 7.2 + 0.6 = 7.8 s after the door closes, of which 7.8 − 4.2 = 3.6 s hides the view. No button is pressed during the cover. A key held through it does not act until it is released and pressed again.

The `travel` action must not begin before 4.2 s, because the activity service refuses looking and moving while it is active. It also refuses to begin while a card, phone or menu has the focus, so close those first. If it still refuses, open the door and refund the fare.

The door-close instant decides everything. The coach sets no `support` on the player, so test the position at the end of the physics step that reaches that instant. In the coach's own frame, with v measured across the coach toward the platform, the player is aboard when `boardingFloor` returns a floor and v is at most 1.846 m, the outer edge of the boarding ramp. The ramp, floor and upper deck count as aboard. The platform does not. `onboardBus` stops at v = 1.326 m and leaves out the ramp, so do not use it.

**The door and the sound are new work in milestone 1.** The coach is one static batch with its two door leaves drawn open, and nothing blocks its doorway. Give the leaves closed and open poses and a doorway collider, as `movingCoach` does for stop 1262. Someone in the doorway at the door-close instant is aboard, and is moved inward to v = 1.05 m, where the floor is level, during the 1.2 s. `src/sound.ts` has no sound for a standing coach, so add an engine loop and a chime through the audio system.

An owner that can drive its vehicle to the edge of the map sends an `edge` event. The player rides normally until then, the fade starts at the event in place of 4.2 s, and the rest of the table keeps its spacing. The standing coach has no such event.

Waiting for the departure is ordinary play. The player can walk away, sit in the coach, or use whatever wait the clock's owners offer. To end any wait at the door-close instant, register a `once` schedule entry of kind `interrupt` there for the ticketed run only, and remove it at door close so that it never stops this item's own skip. While the game clock is held, by a manual minute, a duty run or a QA pin, no departure can arrive. The card then says "No coach while the clock is stopped" and sells nothing.

### Time away

There is one clock change per journey part, made with `game-clock.skip` using owner `places-beyond-the-map`, an absolute `untilMs` and a whole-number ID of trip number × 1,000 + part × 100 + attempt. Parts are 1 for out and 2 for back, and attempts run from 0 to 64, so IDs always increase, as `acknowledge` needs. Repeating an ID with the same arguments returns its receipt, repeating it with others throws `TypeError`, and a target before the present throws `RangeError`. Check the target first.

- To a place with an interior, skip to the arrival time. The 17:15 coach to the family home arrives at 19:10 + 25 min = 19:35, a skip of 140 min.
- To a place without an interior, skip straight to the return arrival.
- For a return from an interior, skip from the moment the player leaves to the return arrival.

A clock owner may interrupt a skip, for example for a phone call. The clock stops there and never continues by itself. An interruption is only a list of text reasons with no kind, so this item answers all of them the same way. The owner that raised it keeps its own result, such as a missed call, and nothing is shown until the player is back. No owner interrupts a skip in ordinary play today, so the test control must raise one. Issue a new skip to the same target with the next attempt number. Each new attempt must begin later than the last or have fewer reasons. If one does neither, or after 64 attempts, stop at the instant reached and follow the rule for a clock refusal. Sixty-four is chosen as more than four stops a day for 14 days.

The city lives through the time away by the clock's own rules. This item never excuses missed classes, shifts, rent or dates.

### Inside a place

The player has every ordinary control in an interior. Time runs at its normal rate. Sitting and talking work today through the room's seats and patrons. Sleeping belongs to `wait-and-sleep-interface` and cooking to its own owner. Until those exist the bed and the kitchen are furniture with named anchors and no prompt.

Each place has its own frame for its tables and for saved positions. In the scene its origin stands at chosen world coordinates (4096, 4096), with the frame's x along east and z along south. World (0, 0) is on central campus and must not be used. The walkable map ends about 1,300 m from its centre and the camera draws to 1,250 m, so no street, resident, tree or outdoor collider is in range. Only one place exists at a time, so all share this origin.

**The family home** has two floors, each 9.6 m along x by 8.4 m along z, with 2.6 m ceilings and 2.8 m from floor to floor. The stairs have 14 rises of 0.2 m and 13 treads of 0.25 m. These sizes are chosen to suit a modest detached house of about 161 m². In the place's frame z runs toward the front door and yaw 0 looks toward the back.

| Ground floor | Upstairs | x | z |
|---|---|---|---|
| Hall | Landing | 3.6–6.0 | 0–8.4 |
| Living room | The player's old room | 0–3.6 | 4.2–8.4 |
| Dining room | Spare room | 0–3.6 | 0–4.2 |
| Kitchen | Parents' room | 6.0–9.6 | 0–4.8 |
| Washroom | (part of the bathroom) | 6.0–7.8 | 4.8–8.4 |
| Laundry, entered from the kitchen | (part of the bathroom) | 7.8–9.6 | 4.8–8.4 |

The bathroom upstairs is one room, x 6.0 to 9.6 and z 4.8 to 8.4. That makes 11 rooms. The stairs stand in the hall at x 5.0 to 6.0 and z 1.5 to 4.75, and rise toward z = 1.5. Doors are 0.9 m wide. The kitchen and parents' room doors are centred at z = 0.75, past the end of the stairs, which leaves a passage 1.5 m deep. The other door centres are chosen: living room and old room at (3.6, 6.3), dining room and spare room at (3.6, 2.1), washroom and bathroom at (6.0, 6.6), and laundry at (8.7, 4.8). The front door is centred at (4.8, 8.4), and the player arrives at (4.8, 7.4) with yaw 0.

Two parents live here. The player can talk only to a standing person in `crowd.selected`, so a figure drawn by this item could never be spoken to. Make the parents the first two `patrons` of the room. Their numeric IDs and resident records come from the room, level and slot, so give each one ground-floor slot and never move them to another floor. From 07:00 to 09:00 and 17:00 to 22:00 one stands in the kitchen and one in the living room. From 09:00 to 17:00 only the second is there. From 22:00 to 07:00 neither is shown, and their bedroom door is locked with the line "They are asleep". These hours are chosen. Talk uses the ordinary resident lines. Gossip carries only the station shove story, so expect no other news from them.

**The airport terminal** is one level. Its lounge is 62 × 30 = 1,860 m², which matches the published 20,000 square feet or 1,858 m². The other sizes are chosen, because no public plan was found.

| Area | x from and to, in metres | z from and to, in metres | Contents |
|---|---|---|---|
| Check-in hall | 0 to 30 | 0 to 18 | 6 counters, 4 kiosks, entrance centred at (15, 18) |
| Security | 30 to 42 | 0 to 18 | 3 lines |
| Departures lounge | 42 to 104 | −6 to 24 | 500 seats, 6 gates, one food counter, washrooms |
| Arrivals hall | −36 to 0 | −1 to 19 | 2 baggage belts, exit centred at (−18, 19) |
| Exit corridor | −3 to 42 | −4 to −1 | One-way door from the lounge centred at (42, −2.5), door to arrivals centred at (−1.5, −1) |
| Six gate vestibules | 2.0 m wide, centred on each gate | −9 to −6 | Closed outer door, no view out |

Ceilings are 4.2 m. Set the seats in 20 rows of 25, two rows side by side and ten deep. At 0.6 m a seat each row is 15 m long, and ten rows at a pitch of 2.4 m take 24 m of the 30 m depth. Put the six gate doors along the wall at z = −6, each 2.0 m wide, with centres every 9 m from x = 50.5 to x = 95.5.

Anyone may enter check-in and arrivals. A security line lets through only a person with a boarding pass for that day, and takes 40 s for each person in it. The lounge and the arrivals hall do not touch, so a one-way door opens into the exit corridor that joins them. The crowd draws at most 43 people on a desktop and 26 on a phone, less any it has reserved, so a busy terminal shows no more than that near the player.

### Flights

Use one daily return flight to Calgary until an owner supplies more. It leaves at 06:05 and lands at 08:15 Calgary time, which is 10:15 in Waterloo, a flight of 4 h 10 min. The flight back leaves Calgary at 13:40, which is 15:40 in Waterloo, and lands at 19:20. The return times are chosen. The player appears in arrivals at 19:35. Calgary has no interior at first, so a flight there is a trip that comes back days later, with 1 to 14 nights.

Buy the ticket at a counter or kiosk. Check-in closes 60 min before departure. A request at 05:05:00.000 is refused and one at 05:04:59.999 is accepted. The gate opens 35 min before and closes 15 min before, at 05:50, both chosen. A player in a gate vestibule, with z below −6, at 05:50 is aboard. The timeline above then starts at 05:50 and skips the remaining 15 min.

A missed flight keeps half its value. Each way costs 18,900, and the rule applies to the way that was missed. The unused way back is moved with it free of charge. The counter moves the ticket to the next flight for 9,450 cents, half of 18,900, or refunds 9,450. Cancelling before check-in closes refunds all of it. The clock shows Waterloo time everywhere on the player's phone, and Calgary times are labelled "Calgary time" on tickets.

### Coming home

Opening the front door of the family home, or the arrivals exit at the airport, shows the return card. It names the next vehicle, its departure and the arrival time in Waterloo. E or a click on the button leaves. Escape or walking away stays. The door does not open onto anything.

From the family home the player leaves 35 min before the coach, 25 min of driving and 10 min of waiting. For the 15:45 coach that is 15:10. At 15:10:00.001 the card offers the 21:45 coach. The booked return is only a plan. The player may leave earlier or stay longer, and the ticket is good for any coach back within 60 days, a chosen limit. After that the return still works and costs nothing, and the card just says that the old ticket has run out.

From the airport the road trip takes 25 min and costs 5,000 cents. If the player cannot pay, a regional bus takes them for nothing in 75 min. Both times are chosen, and the taxi and bus owners replace them.

By coach the player comes back at the platform beside the coach door, at (242.683, −508.368) facing the coach with yaw 0.488. By road from the airport they come back there too, until a taxi owner supplies a better kerb. If the point is blocked, use `landing()` in `src/travel.ts`, which looks for a clear outdoor spot within 110 m, and then the saved position from which the trip began.

## States and edge cases

A trip has one phase at a time: `paying`, `booked`, `leaving`, `there`, `returning`, then `done`, `cancelled` or `failed`. There is one open trip at most. A place without an interior goes from `leaving` straight to `returning`.

- **Refused at the start.** `player-activity-state` decides through `can('travel')`. It refuses a player who is held, down, wanted, in a moving vehicle, carrying a person, books or a household's belongings, or already doing something. It does not refuse a player who is on duty, on a shift or sitting in a parked car, so this item also reads `status.duty`, `status.shift` and `support` and refuses those itself. It refuses anything in the hands unless the caller passes `keep`, so pass that only for an item the hands' owner can keep. An open card would refuse too, so ask before the card opens and again after it closes. The card gives the reason. If this becomes true after paying but before the door closes, the ticket is refunded and the coach leaves without them.
- **Arrested aboard.** An arrest that lands before the door-close instant wins, and the trip is cancelled with a refund. At the same instant the arrest still wins. Afterwards no arrest can start until the player is back. The `travel` action does not cover the first 4.2 s, so `main.ts` must also skip its arrest checks while `state()` reports `leaving`. That phase starts in memory at the door-close instant and is saved at 4.8 s.
- **Loading fails before the door closes.** Try again once. A load that has not finished in 45 s of active browser time, the limit used by the streaming and interior owners, has failed. If the place is not ready at the door-close instant, the coach waits up to 45 s with its door open. Then the run is cancelled, the fare is refunded and the player keeps their place on the coach.
- **Loading fails under the cover.** The place was ready before the cover, so only the commit can fail. The existing `go` cannot undo itself once it has committed. So record the player's place on the coach at 4.2 s, and on failure move back to it before the cover lifts, open the door and refund. If that fails as well, keep the cover up with Retry. The clock has not moved, because the skip comes after the scene is staged and before it is shown.
- **The clock refuses.** Release the staged place and restore the coach as above. If the clock moved part of the way and then stopped, the trip continues. The player cannot be put back into the past, so show the place at the time actually reached and record that time.
- **Return loading fails.** Stay in the interior, or under the cover for a place without one. Show "The way back is not ready" with a Retry button. No fare is charged twice.
- **Startup.** An error thrown by any feature's `setup` stops every feature and the map, and one thrown in `update` removes that feature and all that need it. So this item catches its own errors, and a place or carrier that fails is left off the card and reported once.
- **Slow or failing listeners.** Call `watch` listeners after the save, catch what each throws and never wait for one.
- **Late results.** Every load carries the trip number and part. A result for an older number or part is released and ignored.
- **Page hidden or closed.** The cover's timers stop while the page is hidden. The game clock does not run while the page is closed.
- **Belongings.** Things in bags and pockets travel with the player, and so does one held item if the hands' owner can keep it. A bicycle, car or pet stays where it is under its owner's rules, and the ticket card warns about a pet that is following.
- **People travelling along.** A person travels only if their owner accepted the trip through `companion-residents`, which is not built, so for now the player travels alone. Later, anyone not aboard at the door-close instant stays behind.
- **The player's bed and rent in Waterloo** continue under their owners.
- **Death or injury in an interior.** The recovery owner decides. Its move back to Waterloo goes through `go`, which releases the place. It then calls `closeTrip('moved')`, and this item marks the trip `done` without another skip.

### Saving and reloading

One payload holds everything that must agree: the trip number, place, vehicle, runs, phase, part, attempt, companions, payment serials, the map position where the trip began, the planned return point and the player's position in the interior. Keep the last 8 finished trips for the phone's history, a chosen number.

Write in this order. Writes are synchronous: call `checkpoint()`, then read `snapshot('places-beyond-the-map').status`, and go on only when it is `durable`.

1. Save the trip as `paying`, with the serial and amount it is about to use. The save owner only reports a conflict on a write, so this also finds one before any money moves.
2. Pay through the economy with that serial.
3. Save the trip as `booked`.
4. At 4.8 s save it as `leaving`, with the clock target.
5. Skip the clock.
6. Save it as `there` or `returning`, then `done`.

The game does not save where the player stands. Apart from custody, duty and a few moves in progress, every reload today starts at the first fast-travel place. This item therefore saves the player's position in its own record at each step above and every 5 s of play, a chosen interval, while a trip is open. After `host.start()`, the boot code in `main.ts` asks for custody first, then duty, then this item's starting place, before it falls back to `travel(0)`.

After a reload, compare the record with the other owners.

| Saved phase | What is found | What happens |
|---|---|---|
| None | A payment with this item's name and no trip | Refund it once |
| `paying` | `economy.receipt` finds the saved serial | Save it as `booked` and use the rows below |
| `paying` | No payment has that serial | Drop the trip. Nothing was paid. |
| `booked` | The run has not left | The player wakes at the position saved in this record with the ticket |
| `booked` | The run has left | Refund it |
| `leaving` | The clock is before the target | Repeat the skip with the same ID, then arrive |
| `leaving` | The clock is at or after the target | Arrive |
| `there` | The interior loads | Stand at the saved position inside it |
| `there` | The interior does not load | Stay under the cover with Retry and "Go back to Waterloo" |
| `returning` | Any | Finish the return |

The save owner reports `pending`, `conflict` or `corrupt` states. While a position save is pending the door still closes, because losing the last few seconds is harmless. On a conflict do not sell and do not depart. The save owner leaves a corrupt record in place and ignores later writes to it, so no new trip could be saved. The player starts at the ordinary place, and the reader says "Tickets are not available" and takes no money until that record is reset. If one tab holds a trip, another tab must not start one.

## Interfaces

Put code in `src/things/places-beyond-the-map/`, tools in `tools/things/places-beyond-the-map/` and any export in `public/assets/things/places-beyond-the-map/`. Register a feature module with ID `places-beyond-the-map`, version 1 and scope `world`. It requires `game-clock`, `save-state`, `world-streaming`, `economy` and `player-activity-state`, and the interior runtime once that exists.

### What this item offers

Milestone 1 builds all of these except `registerHolder` and `startHeld`, and the coach and Toronto are the first things registered through them. Milestone 4 adds those two and the `edge` event.

- `registerPlace(place)` takes an ID, a name, a time zone, an optional interior address, an arrival anchor, an exit anchor and the smallest and largest number of nights. It returns a removal function that may be called twice. A duplicate ID is an error. A place in use cannot be removed until the trip ends.
- `registerCarrier(carrier)` takes an ID, a kind (`coach`, `train`, `road` or `flight`), the places it serves, `runs(date, direction)`, `aboard(person)`, `quote(place, person)` and optional `edge` and `arrive` hooks. An unknown kind, or a place ID that is not registered, throws at registration. It is never ignored. It has the same removal rules.
- `plan(request)` returns times and a price without changing anything. `book(plan)` pays and returns the trip. `cancel(id)` refunds what the rules allow.
- `state()` returns a read-only copy of the open trip. `watch(listener)` reports each change of phase after it is saved.
- `leave(id)` starts a return. `closeTrip(reason)` is for the recovery and custody owners.
- `startHeld(owner, plan)` starts a trip that the player did not choose. `src/custody.ts` has no token to prove who is asking, so this item also offers `registerHolder(owner)`. It returns a private object once for each owner name, and `startHeld` accepts only that object as `owner`. The activity service refuses `travel` to a held player, so a held trip begins no `travel` action. It runs the same table under the holder's restraint, pays nothing, and gives control back in the state the holder names.

### Hooks in shared code

These are the only shared changes. The owners' own tests must still pass.

1. **`src/things/world-streaming/index.ts`.** The dependency spec promises an isolated interior with zero exterior pages, but the code does not deliver it. `prepare` uses `target.interior` only in a tag, demands a position inside the map and always selects ground pages, and its commit needs at least one page. Add an `isolated: true` target that takes an interior ID, selects no pages, fetches nothing, and commits an empty key list with the interior's own bounds. While it is current, the `move` made every frame returns without a request, and `supported` stays true, because `main.ts` stops updating when it is false. Ground queries return the room's base height. Today `LocalGround.vertex` throws on a page that is not loaded, and one such throw in an `update` would remove that feature. Preparing a normal target ends the isolated one. World-streaming owns this change and this item needs it in milestone 2.
2. **`src/interiors.ts`.** `scan` picks a room from the building footprint under the player, so it would drop a room beyond the map. Add `isolate(room)`, which makes a room active and stops four parts of `scan` until it is released: choosing by footprint, crossing doors, loading neighbours and unloading. The rest must keep running, because it changes floors on stairs, sets the ceiling and shows the right storey. Both storeys must be in `layers` from the start. A `Room` is made from a `Layout` of a real building, so build a synthetic layout for each place, with its own builder, floor heights of 0 and 2.8 m, ceilings of 2.6 m, and `decks` over the whole floor so that `phys.height` never falls back to the terrain.
3. **`src/main.ts`.** Add `goPlace(address, anchor, token)` beside `go`. It follows the order of `go`: check the activity token, prepare, commit, clear the vehicle, seat and controls, then teleport and render. It skips `terrain.loadStart` and `arrivalY`. While a place is active, skip updates and draws for terrain, sky, weather particles, traffic and trees, and mute outside sound. Keep the crowd updating, because it chooses the people who can be talked to. Clock-driven updates go on. The map screen shows the place's name and no position. `go` itself must release an active place after its own token check and before `session.move`, so every existing caller works. A feature's context has no `go`, so give this item `goPlace`, `go` and the starting-place request through a link in `main.ts`, as `links.set(city, …)` does.
4. **`src/physics.ts`.** Take floors, walls and ceilings from the interior lease while a place is active. Skip the outdoor height field, the `wet` test and the step in `move` that pulls anything beyond the map edge back to it, which would otherwise move the player out of the place on the first step.
5. **`src/bus-interior.ts`.** Give the coach's reader an ID and let this item supply its action. The reader on the route 13 bus, marked `route13`, is not changed. A point with an action and no `repeat` cannot be used again for 1.5 s. Take the coach's door leaves out of its static batch and add the doorway collider.
6. **`src/things/player-activity-state/live.ts`.** Register the owner named under Choosing and paying.

Save positions in the place's own frame with the interior address, so that they can never be read as map positions. The callers of `go` in `main.ts` are fast travel, recovery from an injury, the start-up branches for duty, `?ion` and a carried household, the activity-test reset, and the QA surface through `walk.go`, voice QA and audio QA. Fast travel, recovery, one start-up branch and `walk.go` each need a regression test.

### What this item uses

Built today:

- `world-streaming`: tickets with reasons `start` and `restore`. Hook 1 adds the isolated target, which milestone 1 does not need.
- `game-clock`: `resolve`, `calendar`, `preview`, `skip` and `registerSchedule`.
- `save-state`: one versioned record and its durable status.
- `economy`: `open`, `transfer`, `refund` and `receipt`.
- `player-activity-state`: the `travel` action with `begin`, `commit`, `finish` and `cancel`, after hook 6.
- `relationships`: the parents' ties to the player.

Not built, with what to use until they are:

- `enterable-interior-runtime` has a spec only. It will supply `register`, `prepare`, `anchors`, `at` and `release`, for the addresses `beyond:family-home` / `main` and `beyond:airport` / `main` with recipe version 1. Until then a local adapter builds both interiors through the current `Room` code, and milestones 2 and 3 must work with that alone.
- `population-synthesis` has a spec only. Use the two patrons described above.
- `loading-screens` has no spec. Use a plain dark cover owned here.
- `phone-transit-app` has no spec. The ticket card shows the open trip.

### Who builds on this

- `go-and-intercity-coaches` replaces the coach runs and fares, and adds private and airport coaches. `intercity-trains` and `kitchener-line-train-operations` register trains and send `edge` when the train passes the end of the track. A train that turns back or is cancelled reports that through `runs`.
- `taxi-fleet-and-stands` and `grt-network-and-timetables` register road carriers to the airport. Route 78 is the real bus.
- `flyable-light-aircraft` registers a door from the terminal to its own apron, and uses `state()` and the edge rule when it leaves the map.
- `event-oktoberfest-festhallen` registers its halls as places reached by road.
- `jail-sentences-and-escape` calls `registerHolder` once, uses `startHeld` for the trip to Milton, registers its own interior and decides the sentence. It may end the trip early after an escape.
- `social-holiday-dinners` adds its dinner at the `family-home` dining anchor.
- `daily-routine-planner` may use a registered carrier for residents, without the cover or trip record.

### Tests and scripts to keep

After the shared hooks run `check.mjs` in the `world-streaming`, `game-clock`, `save-state`, `economy` and `player-activity-state` folders of `tools/things/`, and the `*.test.mjs` files in `src/things/economy/` and `src/things/save-state/`. In milestone 1 add `placesQA` to `window.walk`, only with `?qa` on loopback, with `state`, `seed`, `fail(step)`, `hold(step)`, `release(step)`, `clock(instant)` and `refuse(reasons)`, which raises clock interruptions. `seed` sets the bank and cash balances, the student term, a booked shift, an unread message, the trip record and the passengers, each saved through its own owner so that it survives a reload. No saved value of any other owner is renamed or moved.

Register the capture adapter `places-beyond-the-map` with the readiness name `ready` and the target `door`. The harness in `tools/things/capture-harness/` limits what a check can do:

- It waits for named gates only before the first tick. Report `closed`, `covered` and `arrived` as events from the adapter's `observe`, record a first run in full, and use the ticks of those events for the stills of later runs.
- `when` must have 00 seconds and the right Toronto offset, and `pose` must be on the map. Setup holds the clock at that minute, and a held clock never reaches a departure. The fixture must therefore call `placesQA.clock(when)`, which calls `walk.clockQA.live()`, then `pin(instant, sky)` to set the clock service, then `unpin()`.
- The player must be within 0.1 m of `pose` when setup ends. For a check that starts in an interior, keep `pose` at K, let the fixture stage the place, and move the player on the first tick.
- Independent cameras take world coordinates, so add 4096 to both x and z of any interior camera below.
- A tick is 1/60 s, so tests of a single millisecond call `plan`, `book` or `leave` with an instant.
- A page reload stops the harness. Put reload tests in `tools/things/places-beyond-the-map/check.mjs`, a Playwright script that keeps one browser context so that `localStorage` survives.

## Coverage

- The map covers Waterloo and Kitchener: nothing outside is built as an exterior, and the isolated target loads no map pages.
- The airport in Breslau: the terminal interior in milestone 3.
- Trips farther away: `toronto` in milestone 1 and the Calgary flight in milestone 3, both of which come back days later.
- Home for the holidays: `family-home` in milestone 2, with up to 14 nights.
- Short transitions at the map edge: the departure table and the `edge` event.
- A train, coach or flight: coach in milestone 1, flight in milestone 3 and train through registration in milestone 4.
- Detailed interiors with no exterior: milestones 2 and 3.

No train and no road vehicle to the airport exists in the current code. In milestone 4 a scripted train proves the interface, and players get a train when `intercity-trains` registers. The airport is reached in normal play once a road carrier registers. Until then only the QA fixture opens it. Do not add a hidden shortcut.

## Art direction

This item adds no exterior, vehicle or character. Its two interiors use the shared room, furniture and sign kits, whose owners set materials and detail.

- Windows and glazed doors must hide the lack of an exterior. In the home use closed blinds that let light through. In the terminal use frosted film from the floor to 2.2 m, and a plain luminous panel above it. Light both from the clock's sun height, so night looks like night.
- Nothing may show past an open or opening exit door.
- Use invented airline and coach names in the terminal and no real logos.
- The cover is a flat dark blue-grey, sRGB (16, 19, 23), chosen so that a fade never flashes, with the game's ordinary interface type.

## Milestones

```json
[
 {"title":"Leave by coach and come back days later","goal":"The player can board the standing coach at platform 6, choose Toronto and a number of nights, pay once, see its new door close at the real departure time, leave under a short cover and return to the platform days later with the clock, money and trip record correct after a cancel, a failure or a reload."},
 {"title":"Go home to a house with no exterior","goal":"The coach also takes the player to a complete two-floor family home that loads with no map pages, where they can walk, stay, save and reload, and leave by the front door on a real return coach."},
 {"title":"Use the airport terminal and fly","goal":"The Breslau terminal works as an isolated interior with check-in, security, gates and arrivals, and a daily flight takes the player away and brings them back, with closing times and missed flights handled."},
 {"title":"Open the system to trains, taxis and held trips","goal":"Other owners can register places and carriers, end a ride at the map edge and start a held trip, while repeated trips stay inside the frame, memory and save limits."}
]
```

## Acceptance checks

These checks were worked out from the code and data. None has been run. Run them on Ralph with the capture harness, at 960 × 540 pixels and scale 1. Positions are metres east and south, and angles are radians. Yaw 0 looks north and positive yaw turns west.

Shared setups:

- **K** is the platform beside the coach door, pose (242.683, −508.368, 0.488, 0.05). The outer edge of the boarding ramp is 1.75 m ahead, and the level floor begins 2.55 m ahead.
- **KW** is an independent fixed camera outdoors at (253.719, 10.0, −509.249) with angles (1.483, 0.157). It looks west at the coach door from 12.1 m.
- **HF** is the family home hall at (4.8, 7.4, 0, 0.05) in the place's frame, on the ground floor. **HW** is a fixed camera in that frame at (3.9, 2.3, 8.1) with angles (−0.25, 0.25). It sees the hall, the stairs and the arriving player. The stairs hide the kitchen door from it. **HK** is a second fixed camera at (3.9, 2.0, 0.75) with angles (−1.571, 0.2), which looks along the passage at the kitchen door.
- **TF** is the terminal entrance at (15, 17, 0, 0.05) in its frame. **TW** is a fixed camera in the lounge at (43, 3.8, 23) with angles (−1.1, 0.2).
- Unless a check says otherwise, the time is Friday 18 December 2026 at 17:12:00 −05:00, the sky is Clear, the seed is 12345, the player is an enrolled student with 50,000 cents in the bank and 0 in cash, and no trip exists. `placesQA.seed` sets the balances and `placesQA.clock` starts the clock. Wait for `game`, `fonts`, `terrain`, `pose` and `places-beyond-the-map/ready` before the first input.
- No closing door, ticket card, trip or interior described here exists today. Each check names the milestone that delivers it.

1. Milestone 1, player view at K. Hold W until the player is 2.9 m from K, release, turn to face the reader at (240.845, −511.368) and press E. The reader is 3.5 m from K, so at 2.9 m it is about 0.65 m away, inside its reach of 0.989 m. The fare post is beside the path. Record how long W was held and use that time in later runs. Capture the player view and KW before the walk, with the card open, and after paying. Expect the card to show Toronto, 2 nights, back Sunday 20 December at 17:50, and 2,040 cents. After Enter expect one payment receipt, besides the one that opened the till, and a bank balance of 50,000 − 2,040 = 47,960. The player must be able to walk away from the reader at once.

2. Milestone 1, the whole trip. Continue from check 1, remain aboard, and record both cameras from 17:14:50 until 3 s after arrival. Find the ticks of `closed`, `covered` and `arrived` in the first recording and take a still at each in a second run. Expect the door leaves to be shut 1.2 s after the door-close instant, the fade to begin 4.2 s after the door closes, the view to be fully dark at 4.8 s, and the cover to begin lifting no earlier than 7.2 s. Allow one 60 Hz frame, 0.017 s, on each. On arrival expect Sunday 20 December at 17:50, 174,900 s later, a position within 0.05 m of K, and balance still 47,960. KW must show the player standing on the platform with no part of them inside the coach.

3. Milestone 1, wide view of the city changing. Before check 2 use `placesQA.seed` to leave one unread message from a named contact, since no owner was found that sends one on a chosen later day, and to book one shift for Saturday 19 December at minute 1,439. For the shift, set `state.data.employment` from `roster` in `src/shifts.ts`, with the phase `booked`. From KW take a still before departure and after return. Expect `devices.conversations.unread()` to be 1 both times, the shift owner's `misses` to go from 0 to 1, and darker outdoor light than at 17:12, because 17:50 is later after sunset. Compare with a run that reaches Sunday 17:50 through an ordinary clock skip. The two owners' saved records must match except for this item's trip.

4. Milestone 1, edge of the door. Run three times from K with a paid ticket. Use `placesQA.hold('door')` and `release('door')` to match the door-close instant to a chosen physics step. In the first run the player passes v = 1.846 m, the ramp's outer edge, one step before that instant. In the second they pass it on the same step. In the third they would pass it one step later. Expect the first two to stay on the platform with a full refund and a balance of 50,000, and the third to travel. Also step off and back on before departure, and expect one trip and one receipt.

5. Milestone 1, dates. Without drawing, plan 2 nights from 30 October 2026 at 17:15 and expect 178,500 s. Plan 0 nights from the 10:30 coach on Friday 18 December and expect the return at 23:25 with 450 min in Toronto. Plan 0 nights from the 17:15 coach and expect a refusal. Plan 14 nights from 18 December and expect 1 January 2027 at 17:50, because 18 + 14 − 31 = 1. Every real date has a 15:45 run, so register a test carrier whose only run back that day is 21:45 and expect that run, then one with none that day and expect the first run of the day after.

6. Milestone 1, failures. With `placesQA`, fail in turn the first save, the payment, the load before the door closes, the commit and the clock skip. After each, expect the player on the coach or platform, a clock that has run on normally with no skip, a balance of 50,000 after any refund, and no trip in `leaving`. Then run `check.mjs`, which reloads the page after each of the six numbered save steps. After a reload before departure expect the player at the saved position. Expect one payment and one arrival at the same time as check 2. A second reload must change nothing.

7. Milestone 2, player view at HF. From K choose the family home and leave at 17:15. Expect arrival at 19:35, at HF within 0.05 m, and a balance of 50,000 − 1,680 = 48,320. Record the player view and HW from `covered` until 5 s after `arrived`. While inside expect zero live map pages, zero map page requests, no draws from terrain, traffic or trees, and no person drawn except the player and the two parents. The first visible frame must contain the finished hall, with no missing wall or untextured surface. Then walk to the kitchen, stand 1.5 m from the parent there and expect the talk prompt and an answer.

8. Milestone 2, wide view of the house. From HW, HK and one camera in each room, take stills at 12:00 and 21:59 with every light on. At 12:00 walk a scripted route through all 11 rooms of the table, using both floors and every door. Expect no fall, no blocked door, and no pixel showing sky, ground or the clear colour. Set the clear colour to pure magenta for this check and count zero such pixels in the stills.

9. Milestone 2, staying and leaving. Run the reload part in `check.mjs`. In the upstairs room save, reload, and expect the same position within 0.05 m, the same floor and the same time to within 1 s of play. Ask `plan` for a return at 15:10:00.000 on Sunday 20 December and expect the 15:45 coach with arrival at 17:50. Repeat at 15:10:00.001 and expect the 21:45 coach. Then stand at the front door at 15:12:00, open the card and expect the 21:45 coach with arrival at 23:25. Press Escape and expect to stay with no clock change. Then leave and expect to stand at K. Set the balance to 0 before leaving once and expect the same return.

10. Milestone 2, blocked return and hidden page. Use `placesQA.seed({block:true})`, delivered by this milestone, to put a solid box of 1 m on each side over the return point during the time away. Expect a clear outdoor position within 110 m of K. In another run `check.mjs` holds the load with `placesQA.hold('load')`, makes `document.hidden` true and sends `visibilitychange`, waits 60 s of real time and undoes both. Expect the 45 s limit to stand still meanwhile.

11. Milestone 3, player view at TF. Use the fixture to start at TF on Saturday 19 December at 05:00 with 50,000 cents and a clear sky. From then to 05:50 is 50 × 60 × 60 = 180,000 ticks, inside the harness limit of 216,000. Buy a flight with 2 nights for 2 × 18,900 = 37,800 before 05:05, pass security and stand in the vestibule of gate 1 before 05:50. Record the player view and TW from 05:49:30. Expect a balance of 12,200, and arrival in the arrivals hall on Monday 21 December at 19:35. Walk to the exit and choose the 5,000 cent road trip. Expect the platform exactly 25 min after the button is pressed and a balance of 7,200.

12. Milestone 3, late arrival. Call `book` for that morning's flight with the instants 05:04:59.999 and 05:05:00.000. Expect the first to succeed and the second to be refused. In a second run seed a boarding pass and a balance of 12,200, start at 05:49 and stand 0.5 m on the lounge side of gate 1, at (50.5, −5.5). At 05:50:00 expect to remain in the terminal. Rebook at a counter for 9,450 cents and expect 12,200 − 9,450 = 2,750. In a third run set both balances to 0, start 1 m inside the arrivals exit at 06:09 and press the button at 06:10:00. Expect the free bus to reach the platform at 07:25.

13. Milestone 3, wide view at TW. At 05:20 seed 36 passengers as patrons of the lounge and stand the player at (44, 9), since patrons are chosen by distance from the player. Take a still and a 10 s recording. Expect 36 drawn, or the crowd's limit of 43 less any reserved if that is smaller. Count 500 seats, 6 gate doors and 3 security lines in the scene data. Seats must not overlap each other, a wall or a door. Repeat the magenta test from check 8.

14. Milestone 4, a train at the edge. Register a scripted train carrier and place in the test build. Start the player as its passenger at K and send `edge` 8 s after the start. Record the player view and KW. Expect the fade to begin within one 60 Hz frame of 8 s. Cancel the carrier's run before the edge in a second trial and expect no trip and a full refund. Remove the carrier during a trip and expect the removal to wait for the end.

15. Milestone 4, held trips and conflicts. Call `startHeld` with a made-up object and expect a refusal. With an object from `registerHolder`, on a player held by the activity fixture, expect the trip to start, ordinary booking to be refused and no money to move. A second `registerHolder` call for that owner, and a carrier of kind `boat`, must each give an error. Deliver a stale load from an older trip and expect it to be released with no visible change. With `placesQA.refuse` raise 3 clock interruptions during one time away and expect 4 skip requests and one arrival at the planned time. Raise an interruption that never clears and expect a stop with a recorded time, not an endless loop.

16. Milestone 4, performance and memory. With the player at K, at HF and in the lounge at (44, 9), after 10 s of warm-up, time 600 frames in three runs. No frame time at K has been measured, so the builder must first time the unchanged game there in the same way. Use the chosen whole-frame ceilings in [performance-budget](performance-budget.md): 20 ms at the 95th percentile and 50 ms at most. If the unchanged game already exceeds one at K, report that and let this item add at most 0.3 ms. This item's own update must average at most 0.1 ms and stay within 0.3 ms at the 95th percentile, both chosen. Make 10 round trips to the family home. Expect live geometries, textures and physics bodies at K to equal their count after the first trip, and the saved record to stay under 16 KiB with 8 trips of history. With all files cached, expect the place to be ready within 5 s of paying. That target is chosen.

## Out of scope

Each entry names the item that owns it.

- Building or driving vehicles: `go-and-intercity-coaches`, `intercity-trains`, `kitchener-line-train-operations`, `taxi-fleet-and-stands` and `flyable-light-aircraft`.
- Kitchener and Sportsworld stations, which are on the map: `kitchener-go-via-station` and `sportsworld-station`.
- Moving between points on the map: `fast-travel-landing-rules` and `fast-travel-sky-switch`.
- Holiday meals, family conversations and gifts: `social-holiday-dinners` and `relationships`.
- Sentences, escapes and the jail interior: `jail-sentences-and-escape`.
- Sleeping, waiting and phone screens: `wait-and-sleep-interface` and `phone-transit-app`.
- Residents' own trips out of the region: `regional-commuters-and-go-riders` and `offscreen-city-simulation`.
- Walkable parts of Toronto, Mississauga or Calgary, baggage rules, passport checks and flights to other countries: no item yet.
