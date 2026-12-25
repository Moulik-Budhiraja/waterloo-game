# Office worker routines

## Summary

Office workers in Waterloo and Kitchener get complete, personal working days. On a weekday morning they arrive by car, bus, train, bicycle or foot, tap a badge at the staff door, sit at their own desk and start work. Teams walk to booked meeting rooms, people fetch coffee, buy or unpack lunch, a few smoke well away from the door, and most of the building empties in the twenty minutes after 17:00. Hybrid workers stay home on their own two days and join the same meetings from there. Hours and rooms come from each employer. Every plan can be worked out for any person and minute without simulating the hours before it, so a street, a lobby and an office always agree.

## References

I read these on 24 December 2026. No timing below comes from footage. Body timings come from code or dependency specs, or are marked chosen.

- [Kitchener 2021 census profile, Statistics Canada](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530013.1..?format=csv), released February to October 2022. I read the rows from the file. Business, finance and administration jobs are 22,220 people, 15.9%. Of 89,925 commuters, 80.4% drive, 8.1% are passengers, 5.7% take transit, 3.2% walk and 0.6% cycle. Commutes last under 15 minutes for 29.9% and 15 to 29 minutes for 44.9%.
- [City of Waterloo 2021 census report](https://www.waterloo.ca/media/qbgdm5ul/2021-census-report.pdf). The wishlist entry quotes it: professional services 13.6%, education 13.3%, finance and insurance 7.7%. I could not read the file here. Real employers decide who works where.
- [Commuting modes in the ten largest metropolitan areas, Statistics Canada](https://www150.statcan.gc.ca/n1/daily-quotidien/250826/t002a-eng.htm), 26 August 2025. In May 2025 the local area had 87.6% by car, 8.1% by transit and 4.0% by active travel.
- [Labour Force Survey, May 2026](https://www150.statcan.gc.ca/n1/daily-quotidien/260605/dq260605a-eng.htm), 5 June 2026. Across all Canadian jobs, 11.4% worked only at home and 9.8% were hybrid. Office jobs are probably more hybrid.
- [University of Waterloo flexible and hybrid work](https://uwaterloo.ca/human-resources/employee-resources/flexible-and-hybrid-work), rules effective 1 January 2026. One or two remote days a week may be approved. Take two as the ordinary maximum.
- [Breaking down the infinite workday, Microsoft](https://www.microsoft.com/en-us/worklab/work-trend-index/breaking-down-infinite-workday), 17 June 2025. Half of all meetings fall between 9 and 11 or between 13 and 15. Tuesday holds 23% of meetings and Friday 16%.
- [Ontario break laws, Thrive Lawyers](https://thrivelawyers.ca/ontario-break-laws/), 13 June 2026. Nobody may work more than five hours in a row without a 30-minute eating period. Coffee breaks are not required. This is a secondary source.
- [Region of Waterloo smoking enforcement](https://www.regionofwaterloo.ca/government-and-council/by-laws-tickets-and-court/by-laws-and-enforcement/smoking-and-vaping-enforcement/), undated. Smoking is banned in enclosed workplaces, within nine metres of hospital entrances and within 20 metres of playgrounds, school grounds and sports fields. The page gives no distance for an office door.
- [Quitting methods, Physicians for a Smoke-Free Canada](https://smoke-free.ca/2025/CCHS%20Quitting%20methods%202023-2024.pdf), a 2025 paper on the 2023–2024 Canadian Community Health Survey. A search summary gave 11.1% of Ontario adults as smokers. I did not open the paper.
- [Region of Waterloo agency profile](https://waterloo.211centralsouth.ca/detail/73446795/agency/), undated, seen in a search summary. The office at 150 Frederick Street opens Monday to Friday, 8:30 to 16:30, as in [job-catalogue](job-catalogue.md).
- [HID Signo reader data sheet](https://www.hidglobal.com/doclib/files/resource_files/pacs-signo-reader-family-ds-en.pdf), undated, seen in a search summary. A typical card is read at 4 to 10 cm. Take the need to bring the badge close.
- [Following Red Dead Redemption 2 residents for a day, Dexerto](https://www.dexerto.com/red-dead-redemption/what-happens-when-you-follow-a-red-dead-redemption-2-npc-for-an-entire-day-215958/), 10 November 2018. Take the idea that one person can be followed all day and never resets. It gives no motion timing.

## Player experience

I stand outside an insurance office at 8:50 on a Tuesday. People come from the car park and the bus stop. A woman lifts the badge on her hip to the reader, the light turns green and she pulls the door open. The man behind her catches it. By 9:05 the trickle has stopped.

A minute before 10:30, three people stand up from three desks, at slightly different moments, and walk to the glass room. The panel beside the door says In use. One chair stays empty because that teammate is at home today.

Around noon the desks thin out. One person eats at the keyboard. Outside, a smoker stands far from the door. By 17:15 the floor is nearly empty.

I can follow any one of them all day. If I take her chair, she tells me once and works somewhere else. If I ask what she is doing, she names the meeting she is really going to. If I take her badge, she cannot get in, and the front desk has to help her.

**A good version** is uneven, and an ordinary Tuesday differs from Friday. **A bad version** has everyone stand up on the same frame, a full office at 21:00, a smoker in the doorway, a badge tapped at an open public door, somebody appearing while I look, or a meeting room marked In use with nobody expected.

The player gets no prompt, mission marker or new control from this item.

## Behaviour and numbers

All times are Toronto local time unless stated. A shift runs from `S` to `E`. Offsets are in minutes from `S` or `E`. Values marked chosen are game rules.

### Who is covered

| Group | Taken from | Usual hours |
| --- | --- | --- |
| Finance and insurance | Employer profile `insurance` | 9:00–17:00 |
| Government offices | Civic office positions at 150 Frederick Street, both city halls and others | 8:30–16:30 |
| Education administration | Office positions at the universities, college and school boards | 8:00–16:00 |
| Professional services | Employer profiles `professional`, `general`, `small` and `tech` | 9:00–17:00 |

These hours are the defaults in `job-catalogue`. The signed shift comes first, then the employer roster, then those defaults.

A person belongs to this item when `JobCatalogue.forRoutine('office-workers-routines', ...)` accepts the assignment. Until that call is built, take every resident whose `duty` is `office` and whose `shift` is not null. The resident model gives a generated person without a job the default role `office` with no shift. A position claimed by another routine item, such as a teacher, custodian, courthouse worker or tech worker, belongs to that item. No person has two routine owners on one date.

Never rewrite a shift. Today's population has office shifts at 7:00–15:00, 9:00–17:00, 14:00–22:00 and 22:00–6:00. Those people keep their hours until their employer publishes others. Shifts without weekday data run Monday to Friday, chosen. A night shift belongs to the date on which it starts. On public holidays and employer closures there is no office day.

### Draws

Use the planner's draw: the first value of `geo.random` seeded with `seed(JSON.stringify([worldSeed, person, date, 'office', slot, purpose]))`. A stable habit uses `'habit'` instead of the date. `n(k, …)` below means `floor(draw × k)`, a whole number from 0 to `k − 1`. `seed` is the function in `src/things/resident-model/index.ts`, and the world seed is a number. Team draws use the team key as the person. A draw never depends on frame rate or loading order.

The counts in this spec need these exact strings, written slot/purpose:

- Arrival `arrive/habit` and `arrive/jitter`. Leaving `leave/habit`, `leave/jitter`, `leave/late` with `n(100) < 8`, and `leave/late-length`.
- Meetings `meeting/count`, then `order` and `length` in the slot `meeting/<start>`, where the start is minutes after `S`.
- Breaks `coffee`, `cafe` and `start` in the slot `am` or `pm`. Lunch `lunch/length`, `lunch/start` and `lunch/kind`.
- Smoker `smoke/trait`, with `'habit'` as the date.

Read shares in the order written: `lunch/kind` below 45 is packed, below 60 is at the desk, below 90 is bought.

### The shape of a day

| Event | Rule (all chosen unless stated) | Smallest and largest |
| --- | --- | --- |
| Arrive at the desk | `S − 12 + n(13, habit) + n(10, date) − 4` | `S − 16` to `S + 5` |
| Morning break starts | `S + 75 + 5 × n(10)` | `S + 75` to `S + 120` |
| Lunch starts | `S + 180 + 5 × n(13)` | `S + 180` to `S + 240` |
| Afternoon break starts | `S + 330 + 5 × n(13)` | `S + 330` to `S + 390` |
| Pack up | `E − 2 + n(13, habit) + n(9, date)` | `E − 2` to `E + 18` |
| Stay late | On 8% of days, add `30 + 15 × n(5)` | Adds 30 to 90 |

An arrival is later than `S` in 15 of the 13 × 10 = 130 combinations, which is 11.5%. The employer decides whether that counts as late.

If the last meeting ends after the pack-up minute, pack up when it ends. Nobody works more than 300 minutes after lunch ends, which follows the five-hour rule, so cap the pack-up time there. For a 480-minute shift the lowest cap is 210 + 300 = 510, still later than `E`.

A shift under 300 minutes has no lunch and no afternoon break. A shift under 420 minutes has only morning meetings. Any slot that would end after `E` is dropped.

When things collide, this order decides: safety and care, meetings, lunch, breaks, desk work. Bodily needs come from the planner, which may use any desk time.

### Commuting

The planner decides when to leave home, using a real route quote plus 4 minutes for doors and stairs, chosen. `commute-mode-choice` decides how. Until it exists, use the first of these that works:

1. Walk if the route is at most 1,600 m. At 1.28 m/s that takes 20.8 minutes. Every walk by this item passes `pace: 1.28` in its navigation profile, because the built default is 1.33. An edge with a lower limit still slows it.
2. Drive if the household has a free car this person may use and `n(100, habit) ≥ 10`.
3. Take the best `GRT.journeys` result that arrives by the target and lasts at most 45 minutes, then `accept` it.
4. Drive the free household car if step 2 only failed on its draw.
5. Record an unseen ride as a passenger.

A driver reserves a stall through the building's parking record and walks from it to the entry. A transit rider walks from the stop where the vehicle really let them off. A missed bus moves the arrival, and every later block that has already started is joined late, never replayed.

A body may only appear where the player cannot see it. It needs a blocked line of sight or at least 60 m of distance, and it must be at least 40 m from the player in every case. If neither holds at the stall, move the appearance back along the route to the first hidden point. If there is none within 60 s, enter from the edge of the loaded area. The same rule applies to leaving.

### Badge and door

Only a door that the access owner marks as controlled needs a badge. The public door of a government building during opening hours does not. The staff corridor behind its counter does.

| Time from the stance | What happens |
| --- | --- |
| 0 ms | The worker already faces the reader. The arm starts to rise |
| 350 ms | The badge touches the reader. The access owner decides now |
| 350 ms, accepted | Green light and one short sound from the reader's owner. The door releases |
| 350 ms, refused | Red light for 500 ms. The door stays shut |
| 700 ms | The arm is down again and the worker reaches for the door |

The built card code reaches for 350 ms and withdraws for 350 ms, which gives 700. The 500 ms light is in [building-access-and-locks](building-access-and-locks.md). Before 350 ms a shove, a blocked arm or a lost badge cancels the tap with no decision. After it, the decision stands. The turn towards the reader comes before 0 ms and has no fixed time.

**The card code today.** `src/things/door-handling/card.ts` fits only the flat pads on the PAC desk: a horizontal face on the level `SLC/1`. `admission.ts` has one `authorize` policy, and without it every actor except the player is `missing`. Milestone 1 extends both with a wall reader, its own level, a policy for each reader and a red and green lamp. Keep the limits: feet within 0.30 m of the reader's level, at most 1.2 m away, at most 0.85 m from shoulder to reader, and a clear line. PAC taps must stay as they are.

A tap accepts one credential item, matched by its own ID, holder, building and dates. A similar card never passes.

- **Following.** A coworker with the same workplace who is at most 1.5 m behind may walk through the held door in 35% of cases, chosen. Otherwise the coworker taps too. The holder waits at most 3 s, chosen. The built `residents.ts` holds a leaf for at most 2 s, for a routed resident in sight within 2 m, so the longer hold is new work. Ask `AccessHours.decide` for the follower before the hold starts. If it refuses, everyone taps. `followedIn` is only the event that records it.
- **The player behind a worker.** A worker never holds the door for the player on purpose. A slow door may still let the player through, and the access owner records it.
- **Forgotten badge.** On 1% of office days, `n(100) = 0`, the badge is at home. A missing, stolen or refused badge follows the same path. The worker goes to a staffed reception, waits `60 + n(121)` seconds and gets a one-day credential. Without reception, the worker calls a teammate who is on site, and that person walks to the door. If nobody can help in 15 minutes, chosen, the worker goes home and counts as remote for the day.

### At the desk

The place is `OfficeInteriors.positions` with the person assigned by the employer. Someone without a fixed place takes the free open position with the lowest address. If all places are taken, use a phone booth, then a staff room seat, then a remote day.

Sitting down uses the smart-object timeline: 300 ms to align, contact at 550 ms and settled at 750 ms. The screen unlocks 2 s after that, chosen. Standing up from a seat takes 350 ms. Loose things stay on the desk. The screen locks through its own rule after 5 minutes.

While working, change what the hands do every `40 + n(101)` seconds, so between 40 and 140 seconds. Choose typing 50%, reading the screen 25%, mouse 13%, phone call 5%, writing on paper 4% and stretching 3%. Two neighbours must not start the same loop within 0.5 s. Shift the second one by 0.5 s. The same rule holds for sitting down and standing up in one room: the person with the later address waits until 0.5 s after the other, chosen. The clips come from `everyday-motion-library`. Until it exists, all of these use the built `study` pose with a different phase. A resident guided by `crowd.guide` can only walk today, so sitting needs the `action` and `settle` fields that `smart-object-actions` adds.

Printing and visits give a reason to walk. Each person gets one errand per half day with a chance of 40%: 50% to a teammate's desk for 2 to 5 minutes, 30% to a printer or file cabinet for 1 minute and 20% to refill water for 1 minute. An errand that would overlap another block is dropped.

### Teams and meetings

Use the employer's team. Without one, sort the workplace's positions by address and cut them into groups of `min(6, seats in the largest meeting room)`. A leftover person has no team meetings.

Only teams whose shift starts from 6:00 to 10:30 and lasts at least 300 minutes hold ordinary meetings. Every other team has one 15-minute handover at `S + 30`.

1. The expected number of meetings is `1.5 × weekday share ÷ 20`. The shares are 23 on Tuesday and 16 on Friday from Microsoft, with the remaining 61 split evenly. The results are 1.525 on Monday, Wednesday and Thursday, 1.725 on Tuesday and 1.2 on Friday. Hold the whole part, and one more if a draw is below the fraction. The base of 1.5 is chosen.
2. The possible starts are `S +` 30, 60, 90, 120, 240, 270, 300, 330, 360, 390 and 420. Order them by one draw each and take them in that order.
3. The length is 15 minutes for 15%, 30 for 55% and 60 for 30%, chosen.
4. Skip a start that would overlap an accepted meeting or end after `E`.

For a 9:00 start, a script over 4,000 invented teams for one week put 63.6% of meetings in Microsoft's two busy windows. That is above 50% because these offices close at 17:00.

**Rooms.** At 6:00 on the day, book each meeting in order of start and then team key. Ask for the smallest free room that seats everyone who will be on site. An earlier booking by the player or anyone else wins. If no room is free, the meeting becomes a call at the desks. A meeting with fewer than two people on site is also a call. The first of them takes a phone booth if one is free.

**Going in.** Each person aims to reach the room at the start minus 60 s plus `n(121)` s, so from 60 s early to 60 s late. They leave the desk by their own route time. Nobody waits for the others. During the meeting one person talks at a time in turns of `8 + n(23)` seconds. The others look at the speaker for 70% of the time and at the screen or their notes otherwise, chosen.

**Going out.** At the end people stand over `n(9)` seconds each. If another booking starts at once, the next team waits outside, not in the doorway.

### Breaks

| Break | Chance | Whole gap | Limit |
| --- | --- | --- | --- |
| Office kitchen or staff room | Morning 60% and afternoon 35% of non-smokers take a break. 70% of those use the kitchen | 8 min | Three people waiting at most |
| Café | The other 30% | 15 min | Route at most 380 m |
| Smoke | Every smoker, once per half day | 12 min | Route at most 80 m |

All values are chosen, because the law sets no coffee break. A break that meets a meeting moves to the end of that meeting. If this makes it more than 45 minutes later than its latest ordinary start, it is skipped.

The café limit fits: 380 m at 1.28 m/s takes 297 s, so two ways take 9.9 minutes, and 5 minutes at the counter makes 14.9. A café must be open and reachable. If it is not, use the kitchen. If the kitchen has nothing, the person fills a cup with water in the staff room, and without a staff room stays at the desk. The office generator gives an open kitchen only to the `tech` profile. Other profiles get an empty staff room outline until `back-of-house-rooms` furnishes it. Until then those breaks are spent at the desk.

- In an open kitchen the worker calls `OfficeInteriors.brew`. Contact is at 450 ms and the drink is ready at 20,950 ms. The worker then takes the cup with a second action, whose contact comes 450 ms after it starts. Then 60% carry the cup to the desk and 40% drink it there for 3 minutes, chosen.
- A worker who goes out asks one free teammate with a break in the same 15 minutes to come along, in 40% of cases, chosen. They walk side by side.
- Orders, prices, stock and payment belong to the café.

### Lunch

The length is 30 minutes for 50% of days, 45 for 15% and 60 for 35%, chosen. If the employer publishes a break plan, use its times. Otherwise this item supplies the plan to `job-catalogue`, whose own default is 30 unpaid minutes starting four hours after arrival. Only one of the two may be active for a shift. The start is the draw above, moved into this window:

- Not before `S + 180`, the end of the last morning meeting or the end of the morning break.
- Not after `S + 240`, and early enough to finish before the first meeting that starts at or after `S + 240`.

The window always exists. The last morning meeting ends by 120 + 60 = 180, a delayed break by 165 + 15 = 180, and a 60-minute lunch before a meeting at 240 must start by 180. A script over 60,000 invented days found no empty window and no overlap.

| Kind | Share | Where |
| --- | --- | --- |
| Packed | 45% | Staff room, open kitchen or lounge |
| At the desk | 15% | Own desk, screen on |
| Bought | 30% | An open food place, eaten there or in the kitchen |
| Bench | 10% | `bench/lunch`, from 11:00 to 14:00 at 5 °C or warmer, on a dry or covered seat, for at most 40 minutes. The rest of a longer lunch is spent at the own desk |

The longest route for a bought lunch is `min(1000, (length − 16) ÷ 2 × 60 × 1.28)` metres. The 16 minutes are 6 for buying and 10 for eating. This gives 537.6 m for 30 minutes, and 1,000 m for 45 and 60 minutes. If the food place or bench does not qualify, use packed. If there is no staff room seat, use the desk.

Go outside for coffee or lunch only if it feels like −15 °C or warmer and rain or snow falls at less than 2.5 mm per hour, chosen. The felt temperature is `apparent` from the built `src/things/temperature-and-comfort/resident.ts`. An outdoor break already under way ends at the next sensible place.

### Smoking

`personality-traits` or `smoking-and-vaping` decides who smokes. Until one exists, a person aged 19 or older smokes if `n(1000, habit)` is below 111, which is the survey's 11.1%. This item registers that condition with `SmartObjects.provide`, only for the people it covers, and removes it when the owner connects.

The spot must be outdoors, on walkable ground outside traffic lanes, at least 9 m from every door, opening window and air intake, and at least 20 m from a playground, school ground or sports field. The 9 m is chosen, copied from the hospital rule. The 20 m is the enforcement page's rule. Prefer an existing ash receptacle, then shelter if it is wet, then the shortest route. If no spot lies within 80 m, there is no smoke break and the person takes a kitchen break.

Use `outside/smoke`. Its shortest, preferred and longest stays are 4, 6 and 9 minutes, with at most three people within 25 m. Ask for 6. It answers `unsupported` until the smoker condition above is provided. The gap of 12 minutes holds 6 minutes there and two walks of up to 62.5 s, which leaves 3.9 minutes for lifts and doors. If the time runs short, cut the stay to 4 minutes. Below −15 °C or in heavy rain the stay is always 4 minutes. The look, the smoke cloud and the butt belong to `smoking-and-vaping`. Until it exists, use the smart-object fallback pose with empty hands.

### Working from home

The employer's published remote days come first. Without them, use `HomeOffices.homeDay(person, date)`. Never draw a second hybrid rule here. In the current data 127 of 338 office workers are hybrid.

On a home day the person never commutes. Register one provider with `HomeOffices.setSessions(owner, provider)`. The home-office item calls it with a person and a date, and it returns that person's sessions, each with `person`, `place`, `start`, `end` and `page`. The working blocks run from `S` to lunch, and from the end of lunch to pack-up. A team meeting is a separate session with the call page. Breaks stay inside the home, and a café break becomes a kitchen break. A smoker goes to the home's own outdoor place. The 149 people whose duty is `remote support` keep the home-office item's own times.

A remote teammate is listed as a participant in the meeting, and appears on the wall screen if its owner supports calls.

### Leaving

At pack-up the person locks the screen, stands, takes the bag, and walks out the way the route requires. The clothing target of `temperature-and-comfort` decides whether a coat goes on. Leaving needs no badge unless the access owner says so. On 10% of days the person first says goodbye to the nearest teammate for 3 s, chosen. The office switches its lights off itself after 20 minutes. The way home uses the same mode as the way in.

### What people say

Today the player can only talk to somebody in `crowd.selected`, and `Connections.talk` needs that person's numeric city ID. Its existing choice "What are you up to?" calls `ask`, which picks a fixed student line from the pose, so a worker at a desk would talk about a lab report. Bodies staged by the office generator are not in that list.

Milestone 4 changes this in three steps:

1. One optional hook, `crowd.guests`, returns nearby workers in the same form as room patrons. `find` adds them before it ranks people, so they count towards its limit. If `personal-records` has already built this hook, use that one.
2. Each worker gets a numeric city ID through `residents.alias(number, id)`. This lives in memory, so repeat it after every load.
3. `ask` first calls `topic` for a covered person and uses the fixed lines only when it returns nothing.

New lines, including "That's my desk.", are rows in `src/things/localized-text-system/messages.ts`, with French entries in `tools/things/localized-text-system/fr-CA-pending.json`. This item uses no gossip and writes no resident memories.

`topic(person, instant)` returns true facts: the current block, the next one, the team, the place and how long it lasts. A worker who has less than 2 minutes says so and keeps walking. A worker at a desk may talk for up to 5 minutes and then returns to work, chosen.

## States and edge cases

States are `away`, `commuting`, `entering`, `desk`, `errand`, `meeting`, `call`, `break`, `lunch`, `packing`, `home-work` and `disrupted`. The state at any instant follows from the plan, the recorded exceptions and the confirmed arrival. A plan alone never counts as being there.

**One change of block.** The decision happens at the block's leave time. The seat is released when the exit ends, 350 ms after it starts. The new place is claimed when the route is at most 60 m, as smart objects require. Contact makes the new state visible to other items. If the claim fails before contact, use the next place in that rule's list. If the walk fails, retry the route once after 5 s, then skip the block and return to the desk.

| Situation | Result |
| --- | --- |
| Player sits in the worker's chair | The worker stops 1 m away and says "That's my desk." once. After 20 s, chosen, the worker takes the next free place for the rest of the block |
| Player stands in the way | The normal walking rule goes around. After 10 s of a blocked route, the block is skipped |
| Player is in the booked room | The team comes in and holds the meeting if seats remain. If not, it becomes a call |
| Player walks into a meeting | People look up for 2 s and go on. Trespass belongs to the access owner |
| Player steals a badge | The worker discovers it at the next reader and follows the forgotten badge path |
| Worker is hit, threatened or arrested | The safety or police owner takes the body. The routine is `disrupted` until that owner releases it |
| Worker is injured or dead | The employer records an absence. Meetings go on without the person. No replacement is made up |
| Fire alarm or damage to the office | Everyone follows the evacuation owner. They return if the office reopens at least 60 minutes before `E`. Otherwise they go home |
| Power failure | People stay 15 minutes, then the remaining day becomes remote, chosen |
| Desk destroyed | Take another place as above. The employer gets the change |
| Café shuts or sells out on the way | Kitchen for coffee, desk for lunch, with the time already used counted |
| Heavy snow or late bus | Arrival moves to the real time. If it is later than `S + 180`, the day becomes remote |
| Employer changes the shift today | Finish the current block, then use the new plan. A shift already begun never moves its start |
| Several floors and lifts | The route includes the lift. A stuck lift uses the stairs up to six floors, then waits |

**Waiting or fast travel.** Work out the state at the new instant directly. Send each skipped arrival, break and departure once, in time order, so work hours and coffee stock agree. People in view are never moved visibly.

**Clock changes.** Blocks are stored as real instants worked out from local time. Both changes fall on a Saturday night, so they matter only when an employer publishes a weekend shift. Such a 22:00–6:00 shift lasts 7 hours on the night of 13 March 2027 and 9 hours on the night of 31 October 2026.

**Loading.** When a building loads, each person starts in the pose of the current block. Someone between places starts on the route at the right distance. If a body cannot be prepared, keep the abstract state and try at the next load. If a result arrives after the building unloaded, or from an earlier start, throw it away and release its claims.

**Failure and restart.** A failure while planning one person marks only that person `unavailable` with a reason. A failed booking uses a call. An error thrown from `setup` stops every feature and the map, so `setup` catches its own errors, reports them through `audit` and carries on with no plans. An error thrown from `update` releases this item and everything that requires it, so catch errors for each person there too. On stop, end smart-object claims with the cause `owner-stopped`, cancel this item's future bookings, remove the session provider and the condition, and drop pending work. A second stop does nothing. A restart produces the same plans.

**Saving.** Save one world record, version 1. It holds only exceptions: person, date, block, result and instant, plus one-day credentials. Keep 14 days, chosen. Plans, poses and teams are recomputed. Bookings, stock, badges and money are saved by their owners. An unknown version leaves the saved bytes alone and starts with no exceptions. The feature store then writes nothing new, so new exceptions last until the next reload.

**Season.** Winter coats and boots come from the clothing owner. The hours do not move with the sun.

## Interfaces

### Provided

The service is `OfficeRoutines`. The code lives in `src/things/office-workers-routines/`.

```ts
type Block={id:string;kind:'commute'|'desk'|'meeting'|'call'|'coffee'|'smoke'|'lunch'|'errand'|'pack';
 start:number;end:number;place?:string;with:string[];reason:string}
type DayPlan={person:string;date:string;where:'office'|'home'|'off';workplace?:string;blocks:Block[];revision:number}
interface OfficeRoutines{
 plan(person:string,date:string):DayPlan|{unavailable:string}
 state(person:string,instant:number):{state:string;block?:Block;confirmed:boolean}
 next(person:string,after:number):Block|undefined
 team(person:string):string[]
 presence(workplace:string,instant:number):{person:string;state:string;confirmed:boolean}[]
 topic(person:string,instant:number):{now:string;next?:string;until?:number;place?:string}
 connect(owner:string,adapter:{kind:'weights'|'appointments';value:object}):()=>void
 on(event:'planned'|'arrived'|'badged'|'moved'|'skipped'|'disrupted'|'left',f:(e:object)=>void):()=>void
 audit(city?:string):object
 stats():{plans:number;cached:number;updateMs:number;frames:number}
}
```

`start` and `end` are UTC milliseconds. Each event has a stable key made of person, date, block and revision, and is sent once. `connect` throws on an unknown adapter kind, and on a second adapter for the same owner and kind. Events are put in a queue and sent after the state change is finished. A listener that throws is removed and reported, and the others still get the event. Send at most 32 events per frame, chosen, so a slow listener cannot hold up a change.

| Later item | Hook |
| --- | --- |
| `tech-workers-and-startups` | `connect` with other weights for hours, stand-ups and breaks. It then owns those people |
| `insurance-head-offices`, `sun-life-king-south-campus`, `waterloo-corporate-campus` | `presence` and `plan`. Remote days come from the employer, so an employer's fixed office days need no code here |
| `region-of-waterloo-headquarters` | Staff at 8:30–16:30. Council evenings are employer duties |
| `marsland-centre`, `the-tannery`, `breithaupt-block`, `innovation-arena`, `blackberry-campus`, `research-technology-park`, `north-waterloo-business-parks`, `laurier-house-offices-and-northdale` | `presence`, `team` and the arrival and leaving events for lobbies, lifts and paths |
| `downtown-kitchener-street-life` | `next` and the lunch and coffee blocks, so the street gets the real people |
| `independent-professionals` | `connect` for appointments that replace desk blocks |

### Used

**Built today:** `resident-model`, `navigation`, `door-handling`, `game-clock`, `temperature-and-comfort`, `localized-text-system`, `held-props-and-grips`, `level-of-detail`, `inventory-and-ownership` and `capture-harness`. This item reads the time from `ctx.clock.current()` and walks people through the navigation service. When a walk finishes, navigation removes its guidance of that person, so claim the next place or start the next walk in the same frame.

**Not built today:** every item in the table below. Each has a spec, except `mid-rise-office-buildings`, `smoking-and-vaping`, `commute-mode-choice` and `queues-and-waiting`. Work here cannot start before `daily-routine-planner` and `smart-object-actions` are built. The names below come from specs, so compare them with the real code before use.

| Dependency | Use | If it is missing or has no provider |
| --- | --- | --- |
| `daily-routine-planner` | `Routines.register` for duty segments, breaks and errands. Uses `depart`, `progress`, `interrupt` and `completion` | Declared dependency, needed first |
| `smart-object-actions` | `offers`, `claim`, `start`, `end` and `provide` | Declared dependency, needed first |
| `office-interiors-generator` | `positions`, `rooms`, `reserve`, `cancel`, `enter`, `leave`, `brew`, `kitchen` and `on` | A unit that is not ready keeps abstract state |
| `employers-and-workplaces` | `assignments`, `roster`, `nextChange`, and arrival, break, return, departure and absence operations | The old `duty`, `shift` and `work` fields |
| `job-catalogue` | `forRoutine`, `at` and the calendar | `duty` is `office`, Monday to Friday |
| `grt-network-and-timetables` | `journeys`, `accept`, `cancelIntent` and boarding, missed and arrival events | The next step of the commute list |
| `suburban-office-buildings` | `forUnit`, `entries`, `zones` and `parking` | The nearest mapped parking |
| `mid-rise-office-buildings` | It has no spec yet. Needed: an entry list, lobby desk, lift landings and the unit for each floor | Abstract state for people above the ground floor, listed by `audit` |
| `building-access-and-locks`, `building-access-hours` | `BuildingAccess.decide`, `AccessHours.decide` and the `followedIn` event | The `access` and `authorize` hooks of the built `door-handling`, extended as described under Badge and door |
| `property-access-and-keys` | The badge as a credential held in `inventory-and-ownership` | A badge item whose owner is checked by the policy above |
| `home-offices-and-study-rooms` | `homeDay` and `setSessions` | The person is abstractly at home |
| `back-of-house-rooms`, `everyday-motion-library`, `smoking-and-vaping`, `commute-mode-choice`, `queues-and-waiting` | Staff room, clips, smoking look, travel mode and lines | The fallbacks above. When a line is refused as `occupied`, wait 1 m away for up to 2 minutes |

List only features that are really registered in `requires`, because an unknown ID there stops the whole game.

**Who decides.** The planner decides whether a block is carried out, and this item what blocks exist and where. The employer decides shifts, places and remote days, the access owner every door, and the office booking conflicts. A safety event beats all of them.

### Existing code

- **Keep** `public/assets/population.json` and `src/neighbours.ts`. This item reads `duty`, `shift` and `work` and never writes them.
- **Keep** `working()` and the household scene in `src/household.ts`. Ivo, `p0001`, is remote support, so he is not covered here.
- **Keep** the fixed campus people in `src/crowd.ts`. They never become office workers.
- **Change** `src/things/door-handling/card.ts` and `admission.ts` for a wall reader, its level, a policy for each reader and the lamp. Do not make a second card reach. Change `residents.ts` there for the 3 s hold.
- **Change** `src/crowd.ts` by the optional `guests` hook, if it is not there yet.
- **Change** `src/connections.ts` so that `ask` calls `topic` first, with the message files named under What people say.
- **Change** `src/main.ts` by one getter for the test controls in the `walk` object, next to the other QA getters, and by the wiring of the two hooks above.
- **Tests.** Add `tests/office-workers-routines.test.mjs`. Run `tests/resident-model.test.mjs`, `tests/feature-modules.test.mjs`, `tests/localized-text-system.test.mjs` and the door-handling tests after each change. The first lists every file that constructs a `Person`, so do not construct one here.
- **Replace and delete** nothing. No existing saved format changes. PAC taps, `ask` lines for other people and existing replays stay the same.

## Coverage

The item applies to every office position that the employers owner publishes in Waterloo and Kitchener. No person is made up to fill a desk. `audit` lists each position as active, remote, vacant, owned by another routine or waiting for a named provider, and the five counts must add up to all positions.

I read the current files with a script. `population.json` has 2,493 people, and 338 have the duty `office`:

| Shift | People | On site, Mon / Tue / Wed / Thu / Fri |
| --- | --- | --- |
| 7:00–15:00 | 75 | 64 / 63 / 62 / 60 / 66 |
| 9:00–17:00 | 96 | 81 / 76 / 79 / 83 / 77 |
| 14:00–22:00 | 80 | 71 / 72 / 69 / 73 / 69 |
| 22:00–6:00 | 87 | 75 / 75 / 73 / 76 / 72 |
| All | 338 | 291 / 286 / 283 / 292 / 284 |

The days are those of 15 to 19 June 2026. The rest work at home: 47, 52, 55, 46 and 54. Among the 324 who are at least 19, the fallback draw gives 31 smokers, which is 9.6%.

For the 76 people on site on Tuesday with the 9:00 shift, the arrival and pack-up rules without meetings or the 300-minute cap after lunch give this curve with world seed 1:

| 8:50 | 8:55 | 9:00 | 9:06 | 16:58 | 17:00 | 17:05 | 17:10 | 17:15 | 17:30 | 18:30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 13 | 43 | 68 | 76 | 75 | 72 | 48 | 17 | 5 | 3 | 1 |

All 338 work at the place `offsite`, so none has an office on the map today. The map of 13 December 2026 has 2,391 blocks, and none of them is 150 Frederick Street. This item covers offices without a change as `employers-and-workplaces`, `population-synthesis` and the building items fill the two cities.
## Art direction

This item adds three small objects, made in Blender by a script in `tools/things/office-workers-routines/` and exported to `public/assets/things/office-workers-routines/`.

| Object | Size | Look | Triangles |
| --- | --- | --- | --- |
| Badge on a lanyard | Card 54 × 86 × 1 mm, band 15 mm wide, hanging 420 mm | White plastic in a clear holder, woven band | 180 |
| Badge on a hip reel | Same card, reel 32 mm across | Black plastic reel with a short cord | 140 |
| Lunch bag | 240 × 160 × 210 mm | Padded woven fabric with a zip and a handle, slightly sagging | 300 |

The card size is the standard one. Other sizes are chosen. Lanyards go to 45% of workers and reels to 35%. The other 20% keep the badge in a pocket and show it only at a door. Use fabric and plastic from the material library, with small scratches on the badge and worn corners on the bag.

**Text.** The card shows a drawn portrait silhouette, the first name and the employer's name from its public record, as part of the card's texture. Do not copy a real company's badge or logo.

**Atlas.** One 1,024 × 512 texture holds 30 card faces of 96 × 152 pixels in ten columns and three rows. That area is 960 × 456. The strip of 1,024 × 56 below it holds the fabrics. As KTX2 transcoded to a format of 1 byte per pixel with mipmaps, it uses 1,024 × 512 × 4 ÷ 3 = 0.67 MiB.

**Budget.** The crowd in `src/crowd.ts` draws at most 43 people on a desktop and 26 on a phone, less any places it has reserved, and everyone in view shares them. Office workers never raise that limit. With 43 badges and 15 lunch bags the three objects add at most 43 × 180 + 15 × 300 = 12,240 triangles. On the phone 26 × 180 + 9 × 300 = 7,380. The bag counts are chosen. Use one instanced draw for each object, so at most 3 calls, or 6 with shadows. This is arithmetic, not a measurement.

**Distance.** Keep the full object until its height covers less than one pixel. With the 56° lens at 540 pixels, an 86 mm card reaches that at 0.086 × 540 ÷ (2 × tan 28° × 1) = 43.7 m. At 1,080 pixels it is 87.3 m. Compute this from the current view.

Render the badge and bag beside the approved held props in `public/assets/things/held-props-and-grips/`, under the same light.

## Milestones

```json
[
  {
    "title": "One worker's day",
    "goal": "Build seeded day plans, the commute hand-over, the badge at a controlled door, desk work and leaving, with the three small objects and the test controls."
  },
  {
    "title": "Teams and meetings",
    "goal": "Form teams, book rooms without conflicts, walk people in and out of meetings at their own moments and fall back to calls at desks."
  },
  {
    "title": "Coffee, lunch and smoke breaks",
    "goal": "Add kitchen and cafe breaks, four kinds of lunch and smoke breaks at a legal distance, each limited by route, weather, stock and opening hours."
  },
  {
    "title": "Home days and disruptions",
    "goal": "Add hybrid days at home with calls, lost badges, taken desks, evacuations, reactions to the player, true conversation facts, saving and restart."
  },
  {
    "title": "Every office in both cities",
    "goal": "Connect every published office position in Waterloo and Kitchener, audit them all, and meet the time, drawing and reduced-detail limits."
  }
]
```

**Between milestones.** A block whose milestone is not built yet is spent at the desk. Until milestone 4, a person on a home day is abstractly at home, and a worker whose badge is refused waits 10 s at the door, chosen, and goes home. So every milestone leaves complete days.

## Acceptance checks

I ran none of these checks. Expected values come from the rules above, the dependency specs and a script. Milestone 1 delivers `node tools/things/office-workers-routines/check.mjs N OUT` for milestone N and the output folder OUT. It also delivers `walk.officeWorkersQA`, only on localhost with `?qa`: `stage(name)`, `workers(count, team)`, `force(draw, value)`, `clock(instant)`, `advanceTo(instant)`, `play(seconds)`, `walkFrom(person, pose)`, `weather(values)`, `plan(person, date)`, `trace()`, `events()`, `camera(pose)`, `cost(on)`, `reload()`, `stop()`, `snapshot()` and `dispose()`. An unknown name throws.

None of this exists today. No check can be set up before `daily-routine-planner` and `smart-object-actions` are built, and staged checks also need the test floor of `office-interiors-generator`.

**Moving time.** The built clock gains 1 s for each simulated second, so half an hour in steps of 1/60 s is 108,000 steps. How long that takes on Ralph has not been measured. So `advanceTo` works out the state directly, by the loading rule, and puts each body there. `play(seconds)` simulates in steps of 1/60 s, moving the clock with each step, only for the short parts named below. Measure 60 s of `play` on Ralph in milestone 1 before relying on longer ones.

**Common setup.** Use the test floor O of [office-interiors-generator](office-interiors-generator.md): 24 × 24 m, top at 65.6905 m, centred at 17.65 E, 66.70 S. The unit point (x, z) is at 9.65 + x east and 76.70 − z south. Yaw 0 faces north and positive yaw turns west. The public door is at (17.65, 76.70). The staff door is at (23.65, 56.70), and this item's stage adds a reader to it with a fixture policy. The date is Tuesday, 16 June 2026, the sky is Clear, the harness seed is 421, the world seed is 1 and the image is 960 × 540. Set the time through the harness case field `when`, in whole minutes with the offset, such as `2026-06-16T08:40:00-04:00`, with `sky` and `seed` in the same case. Replacing `Date.now` alone does not set the game clock. The wide camera is independent of the player at (17.65 E, 82.70 S), height 16.0, yaw 0, pitch 0.760, with a 56° lens and the stage option `open`. That point is off the floor. For wide checks the player stands at (28.90, 77.90), because the harness fails a case whose player is more than 0.10 m from the pose. The harness gives no weather report, so `weather` attaches an environment fixture when a check needs a felt temperature.

**Coming and going on the stage.** The floor is only 24 m across. This item's stage adds flat ground and a straight walking route from the staff door east to (88.90, 55.90), where the loaded area ends. That point is hypot(60.00, 22.00) = 63.9 m from the player's place and outside the wide view, so workers can appear and disappear there. Wait for the events `ready` and `planned` before each check. Freeze all other residents and traffic. Unless a check says otherwise, switch off errands, goodbyes, forgotten badges and the planner's bodily needs with `force`, because they would change the counts.

The stage `insurance` has 21 places. `workers(21)` assigns `owr-01` to `owr-21` in address order with a 9:00–17:00 shift. The largest room has 4 seats, so the teams are 1–4, 5–8, 9–12, 13–16 and 17–20 with keys `owr-team-1` to `owr-team-5`. Person 21 has no team. On this date 04, 12, 14 and 21 work at home, so 17 are on site.

`workers` registers these people in one call to `residents.register('owr-fixture', 1, batch)`, with full profiles, age 30, the literal IDs `owr-01` to `owr-21` and an alias row for each ID. `residents.role` would give other IDs and so other draws. The batch also needs its households. All of this vanishes on a page reload. Register again with revision 2 and the same alias rows.

1. **Milestone 1, player camera, badge.** Stage `insurance`, with the fixture reader on the outside of the north wall at (23.00, 56.70), 1.10 m above the floor. Put the player at (20.65, 55.60), yaw −1.922, pitch 0.10. Start `owr-07` at (29.40, 56.20) and walk to the stance at (23.00, 56.20). The route is 6.400 m, so arrival is at 6.4 ÷ 1.28 = 5.000 s, within 0.10 s for starting and stopping. The stance is 0.50 m from the wall, so the reader is inside the 0.85 m arm limit. Take the event that says the worker faces the reader as zero. Expect contact and one accepted decision at 0.350 s and the arm down at 0.700 s, each within 0.034 s. The badge touches the reader within 5 mm. The door opens only after the decision. Repeat with the badge refused. Expect a red light from 0.350 to 0.850 s and a shut door. Then repeat a tap on a PAC desk pad and expect the same result as before this milestone.
2. **Milestone 1, wide camera, arrival.** Stage `insurance` with `workers(21)`. Use `advanceTo` for 8:55, 9:00 and 9:05 and count the arrivals due in the plans. Expect 9, 15 and 17, because `owr-16` is due at 9:01 and `owr-18` at 9:04. Then go to 8:52 and `play(240)`, which is 14,400 steps. The people due from 8:53 to 8:55 are 11 and 13, then 10, 15 and 17, then 02. Each of the six touches the seat within 60 s of the due minute. No two seat contacts are less than 0.5 s apart, and nobody appears inside the camera's view.
3. **Milestone 1, wide camera, leaving.** Use the same stage with meetings and breaks switched off. With `advanceTo` expect 17 people on site at 16:58, 10 not yet packing at 17:05, 1 at 17:15 and 0 at 17:30. At 17:05 the seven who have started to leave are 03, 06, 07, 09, 13, 17 and 20. Then go to 17:04 and `play(120)`. Expect 13, 06 and 20 to stand, with 06 and 20 at least 0.5 s apart although both are due at 17:05.
4. **Milestone 1, edge cases, plans.** Test the rules without the stage. With both arrival draws at their lowest and then highest values expect 8:44 and 9:05. With both pack-up draws expect 16:58 and 17:18, and with the longest late stay 18:48. A lunch that ends at 12:30 with that late stay is capped at 17:30. A shift of 299 minutes has no lunch. Plan 21 people in forward, reverse and repeated order and expect identical bytes.
5. **Milestone 1, player camera, appearing.** Put the player at (13.65, 78.00), yaw −1.5708, pitch 0.05, with a fixture parking stall in plain view at (28.65, 78.00), 15 m away. The fixture adds flat ground and a straight walking route from the stall east to (73.65, 78.00), 60 m from the player, where the loaded area ends. Bring a driver to that stall. Expect no body to appear at the stall. The ground is open and hides nothing, so the first allowed point is the edge at (73.65, 78.00). `trace` reports a distance of 60.0 m from the player, within 0.1 m, at that moment. Then add a fixture wall 4 m wide and 3 m high at x = 58.65, across the route, with a way around it. The worker now appears behind it, hidden, at least 40 m from the player.
6. **Milestone 2, player camera, going to a meeting.** Stage `insurance` with `workers(21)`. Put the player at (17.95, 69.00), yaw −1.5708, pitch 0.05. This is unit point (8.30, 7.70), facing the west room at 2.90 m. Force every arrival to 30 s early. Go to 10:28 and `play(180)`. Expect `owr-09`, `owr-10` and `owr-11` in the west room and the panel In use. Their seat contacts are at least 0.5 s apart. `owr-12` is listed as a remote participant and no one sits in that seat.
7. **Milestone 2, wide camera, both rooms.** Go to 10:45 with `advanceTo` and expect six people in meetings: 09, 10 and 11 in the west room and 13, 15 and 16 in the east room. The bookings are 10:30–11:30 and 10:30–11:00. With breaks switched off, the other 17 − 6 = 11 are at their desks. At 11:01 the east room is Free.
8. **Milestone 2, edge case, no room.** Start the case at 5:55, before this item books anything, and book both rooms from 10:30 to 11:30 for the player. Expect `taken` for both teams, no change to the player's bookings and two calls at the desks. Cancel one booking at 10:20. The calls stay calls. Then plan 4,000 fixture teams, `t0` to `t3999`, for 15 to 19 June. Expect 1.525, 1.714, 1.519, 1.516 and 1.197 meetings per team, to 0.001, and no overlap within a team.
9. **Milestone 3, player camera, coffee.** Stage `tech` with one worker, 40 cups in stock, and the morning break forced to the kitchen at 10:30. The worker uses the machine from (11.25, 58.00), facing north. Put the player at (12.65, 60.00), yaw 0.528, pitch 0.05, which looks past the worker's right side. Confirm first that this point is free in the generated plan. Otherwise take the nearest free point with a clear view. Play from 10:30:00 until the cup is taken. Take the machine contact as zero. Expect the spout at 500 ms, which is 950 − 450, and the drink ready at 20,500 ms, which is 20,950 − 450. The hand touches the full cup 450 ms after the second action starts, so not before 20,950 ms. Expect exactly one cup less in stock and the worker back at the desk by 10:38, 8 minutes after the start.
10. **Milestone 3, player camera, smoking.** Stage `insurance` with fixture spots at (12.65, 77.70) and (7.15, 66.70). Put the player at (8.40, 70.20), yaw 0.343, pitch 0.05. The first spot is hypot(5.00, 1.00) = 5.10 m from the public door and is refused. The second is hypot(10.50, 10.00) = 14.50 m from the public door and hypot(16.50, 10.00) = 19.29 m from the staff door, and is accepted. The fixture marks the unit's windows as fixed shut and has no air intake. At 11:00 `owr-13` leaves the meeting and goes there. Use `play(180)` from 11:00 to see the walk and the arrival. Then go to 1 minute before the stay ends and use `play(180)` again. Expect a stay of 6 minutes and a return to the desk by 11:12.
11. **Milestone 3, wide camera, the whole break period.** Stage `insurance` with `workers(21)` and a fixture café 150 m of route away, off the stage. The staff room of this stage is empty until `back-of-house-rooms` is built, so this item's stage adds six plain seats and a water tap there. Compare at three moments with `advanceTo`. At 10:45 expect 7 at desks, 3 in the staff room (03, 08 and 19), 6 in meetings and 1 at the café (20). At 12:30 expect 7 working at desks, 2 eating at desks (11 and 19), 4 with packed lunches and 4 out buying. At 14:30 expect all 17 at desks. People on their way between two places count for the new block.
12. **Milestone 3, edge cases, limits.** A café at a route of 380 m is accepted and one at 380.1 m is refused. A 30-minute bought lunch accepts 537 m and refuses 538 m. At −15.0 °C felt temperature a worker goes out, and at −15.1 °C stays in. At 4.9 °C a bench lunch becomes a packed one. At 5.0 °C on a dry seat, a 60-minute bench lunch lasts 40 minutes at the bench and the rest at the desk. The staff room uses the six fixture seats of check 11. Sold-out coffee, a shut café and a full staff room each lead to the next choice in the rule, with no person stuck after 60 s.
13. **Milestone 4, wide camera, home day.** Stage the home office fixture of [home-offices-and-study-rooms](home-offices-and-study-rooms.md) with `owr-04`. This person draws 25, which is below 35, and `k = 1`, so the home days are Tuesday and Thursday. Expect sessions at 9:00–12:30, a call at 13:00–13:30, then 13:30–15:00, a call at 15:00–15:30, and 15:30–17:13. On Wednesday 17 June expect no home session and an office arrival. `owr-15` draws exactly 35 and is never hybrid.
14. **Milestone 4, player camera, taken desk.** Stage `insurance`. Seat the player in the chair of `owr-01` at 8:50, then go to 8:55 and `play(180)`, because this person is due at 8:56. Expect the worker to stop 1 m away, say "That's my desk." once, and leave after 20 s for the free place of `owr-04`. The bodies never overlap. Stand up. The worker returns to the own desk at the next block and not before. Then talk to that worker and choose "What are you up to?". Expect the current block from `topic`, not the lab report line. A person outside this item still gets the old line.
15. **Milestone 4, edge cases, disruption.** Take the badge of `owr-07` before arrival. The stage adds a staffed reception point inside the public door for this check. Expect one refusal, a walk to reception, a wait forced to 60 s and one accepted day credential. Then `reload()`, stage the same floor and register the same people again as described above, because fixtures do not survive a reload. Expect the same credential and no second wait. Raise the alarm at 14:00 and reopen at 15:59, 16:00 and 16:01. The first two are at least 60 minutes before 17:00, so people return. After 16:01 they go home. Stop the feature in the middle of a coffee break, stop it again and restart. Expect no claims left behind, no duplicate events and the same plan.
16. **Milestone 5, player camera and wide camera, a real office.** Ask `audit` for the first active office in address order with at least 10 people on site and a ready building. Put the player 6 m outside its main entry, facing it, at 8:50 on Tuesday, 16 June 2026, and place the wide camera 25 m back and 12 m up. Go to 8:52 and record `play(240)`. Every arrival matches a name in `presence`, uses the real entry and goes to an assigned place. No office qualifies today: every office person works at `offsite`, and none of the 26 blocks in `suburban-office-buildings` has a working door. If that is still so, run the same recording on stage `insurance` with `workers(21)`, with the player at (20.65, 55.60), yaw −1.922, pitch 0.10, looking at the staff door that the workers use, and then again with the common wide camera, and list the missing provider of each waiting office in the result.17. **Milestone 5, edge case, whole cities.** Run `audit('Waterloo')` and `audit('Kitchener')`. The five states add up to the published positions, no person has two owners and no team spans two employers. With today's population file and no employers, expect 338 people, 0 active places on the map, and 291, 286, 283, 292 and 284 on site from Monday to Friday. A holiday, 1 July 2026, gives 0, using the calendar of `job-catalogue`. The list of waiting positions names each missing provider.
18. **Milestone 5, performance.** Stage `tech`, which has 32 places, with 43 workers: 32 at desks and 11 walking the aisles. That is the most the crowd draws at once. `force` gives all 43 a lanyard and 15 of them a lunch bag. The clock is at 9:00, at 1,280 × 720 on Ralph. First record 600 frames of the same view without this item, because no baseline has been measured. Then record 600 frames with `cost(true)`. The feature adds its own update times in `stats().updateMs`. The browser may round `performance.now()`, so judge only the sum. Expect a total of at most 120 ms, a mean of 0.2 ms per frame. Expect at most 12,240 added triangles and 6 calls from `walk.info()`, compared with the same frozen view without the three objects. Planning 338 people takes at most 100 ms in total, spread over frames of at most 1 ms. These limits are chosen, not timed.
19. **Milestone 5, reduced detail.** On stage `insurance` freeze ten workers in one row along z = 77.70, from x = 13.15 to 22.15 at 1.00 m apart, facing south, and hide everything but them and the floor. The floor is too short for one picture of all distances, so place an independent camera at x = 17.65, 1.20 m above the floor, looking north, at 5, 15, 30, 43 and 45 m south of the row, 960 × 540 with a 56° lens. Distances are measured along the view. At each place capture once with the distance rule and once with full detail forced. Expect at most 0.1% of the pixels to differ, and no pixel by more than 8 of 255 in any channel. At 43 m the badge is still drawn, and at 45 m it is not, because the limit is 43.7 m.

## Out of scope

- Employers, contracts, wages, absence and teams: `employers-and-workplaces` and `work-shifts-and-pay`.
- Rooms, furniture and booking panels: `office-interiors-generator`. Buildings, travel modes, transit, smoking looks, clips and lines: their owners in the table above.
- Other workers: `tech-workers-and-startups`, `school-children-and-teachers`, `faculty-and-researchers`, `campus-operations-staff`, `courthouse-staff-and-visitors`, `independent-professionals` and `municipal-and-parks-workers`.
- The player's own office job: `job-office-worker`.
