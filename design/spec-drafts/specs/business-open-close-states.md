# Businesses that open, close and change by the hour

## Summary

Every shop, restaurant and counter in Waterloo and Kitchener looks and behaves open only while it really is. In the morning a worker lifts the grille, takes the chairs down and switches on the lights before the OPEN sign comes on. At closing the sign goes off first, the last customers leave, the chairs go up on the tables, and the shop is left locked with a few night lights burning. At 2:30 on a weekday morning the late takeout places by the university still glow while their neighbours are dark. Holidays, exam weeks and the summer term change those hours wherever the real ones change.

## References

I read these sources on 23 December 2026 and viewed no video. Each posted timetable needs its own effective date in the tenancy records.

- [Aunty's Kitchen](https://www.auntyskitchen.ca/contact) posts 11:00 to 03:00 every day at 160 University Avenue West. The page is undated. This is the main late-night control.
- [Cluck Clucks' guide to halal restaurants in Waterloo](https://www.cluckclucks.com/blog/best-halal-restaurants-waterloo), dated 22 October 2026, gives its own counter at 160 University Avenue West as 11:00 to 03:00, Lazeez at 170 University Avenue West as 11:00 to 24:00, and Highland Halal Shawarma at 200 Highland Road West in Kitchener as 10:30 to 02:00. It ranks below a shop's own page.
- [Explore Waterloo's late-night list](https://explorewaterloo.ca/2024/10/11-places-to-grab-a-late-night-bite-and-beverage/), from October 2024, has Royal Paan on University Avenue open 24 hours and Raja Chettinad in Kitchener open until 03:00. Both are leads to confirm.
- [Campus Pizza on Yellow Pages](https://www.yellowpages.ca/bus/Ontario/Waterloo/Campus-Pizza/2153585.html) says 11:00 to 23:00, while other directories say 04:00 or 05:00. Leave its hours unknown until someone reads the door.
- [UW Food Services](https://uwaterloo.ca/food-services/locations-and-hours) lists the winter break outlet by outlet. Brubakers is closed December 23 to January 3, and its Subway alone opens 10:00 to 16:00 on January 4 to 8. Mudie's runs 07:30 to 20:00 on December 22, closes December 23 to January 3, and returns 16:00 to 22:30 on January 4. This page is newer than the one in [business-hours-and-staffing](business-hours-and-staffing.md), which closes the whole court through January 10.
- [UW library hours](https://libcal.uwaterloo.ca/hours) show the exam pattern. Davis closes at 24:00 on ordinary teaching weekdays and at 03:00 during exams. Porter closes at 21:00 on the teaching weekdays I read and at 24:00 during exams. I use weekdays only, because the page's weekend columns did not extract cleanly.
- The library's [spring 2025 notice](https://uwaterloo.ca/lib/news/changes-library-building-hours-spring-term), dated 8 April 2025, closes Porter at 22:00 and Davis at 23:00 in the summer term. It proves that summer hours differ, but it is not a rule for 2027.
- [Conestoga Mall's holiday post](https://www.threads.com/@conestogamall/post/DhNpgH1FqKm/the-holidays-are-almost-here-planning-a-visit-to-conestoga-mall-over-the-next/), from December 2026, gives December 24 as 09:30 to 17:00, December 25 closed, December 26 as 08:00 to 21:00, December 31 as 10:00 to 17:00 and January 1 closed.
- [Wayne Dalton's security grille sheet](https://waynedalton-prod-assets-new.azureedge.net/assets/docs/default-source/commercial/rolling/security-grilles-full-line-specs3d07ed3d-53be-4dd1-a1d7-913698a45b9a.pdf?sfvrsn=39afd874_7), dated September 2025, gives a powered speed of 152 to 305 mm/s, rods at 38, 51 or 76 mm centres, links 229 mm apart, a hood, a reversing edge and an emergency egress operator.
- [Overhead Door's 676 grille sheet](https://www.overheaddoorcompanyofhuntsville.com/wp-content/uploads/2020/11/security-grilles-676-specs.pdf) gives 7.8 mm rods at 51 mm centres and a closing speed of at most 12 inches per second, which is 0.305 m/s.
- [Xenia's restaurant closing checklist](https://www.xenia.team/articles/restaurant-opening-closing-checklist) wipes tables and chairs before sweeping and mopping, and locks the front last.
- For game references I use *Red Dead Redemption 2*, where shops keep hours and the town visibly shuts, and *Grand Theft Auto V*, where night storefronts light the street. Both are from memory, with no timings taken.

## Player experience

You are walking home along University Avenue at half past two on a Friday morning. Most of the plaza is dark. Through one window you see chairs upside down on the tables and a lamp over the till. Two doors on, Aunty's Kitchen is bright, its OPEN sign is lit and somebody is waiting for food. You can go in and eat.

At three the sign goes off while you are still at the table. Nobody throws you out. The worker puts chairs up on the empty tables and leaves yours alone until you stand. When you go, the door locks behind you, the lights drop, and in a shop that has one, the grille rattles down. Before opening it all happens the other way round.

A dark sign, a lowered grille and raised chairs all mean closed, and you can read each of them from across the street. No message announces a shop's state. The late places are worth knowing, because they are bright and populated when little else is.

You can interfere. Stand under a falling grille and it goes back up. Punch a grille enough times and it jams, and the shop cannot open in the morning. Hide inside at closing and you are alone in a dim room with a release beside the door.

## Behaviour and numbers

### What this system decides

This system joins facts that other owners already hold. [Business-hours-and-staffing](business-hours-and-staffing.md) says which phase a service is in and who is working. [Building-access-and-locks](building-access-and-locks.md) says what is actually locked. This system turns those into lamp levels, sign facts, grille movement and chair arrangements. Neither owner is built yet, so Milestone 1 also ships a small stand-in, described under Interfaces. Apart from that stand-in it keeps no timetable, lock, payroll or tenant record of its own. It owns the storefront security grille and the chairs-on-tables arrangement, because no other item does.

Distances are metres and angles are degrees unless a line says otherwise. Service minutes count from midnight of the service date, so 03:00 the next day is 1620. One effective second of play is one game second. "Chosen" marks a value I picked, with the reason beside it.

### The day at one shop

Take the phase from `BusinessHours.presentation(zone, instant)`. Aunty's Kitchen on the service date of Thursday 17 December 2026 runs like this.

| Service minute | Clock | What changes |
| --- | --- | --- |
| 645 | 10:45 | The worker reaches the door. The grille, if there is one, rises. Work lights come on at 0.35 and the customer area at 0.10. Chairs start coming down. |
| 660 | 11:00 | Trade starts. The door is unlocked by its own owner, all lights go to 1 and the OPEN sign lights. |
| 1620 | 03:00 Friday | Trade ends. The sign goes off and new customers are refused. Lights go to cleanup, 0.35 at work and 0.10 for customers. Chairs start going up on free tables. |
| 1635 | 03:15 Friday | The last worker is outside and the door is seated and locked. Night lights take over and the grille, if any, comes down. |

The 15-minute preparation and cleanup and the light levels belong to the hours spec and are read from it. If a surveyed shop has a longer cleanup, use that shop's roster. Trade lasts 1620 − 660 = 960 minutes.

A shop that trades around the clock never enters cleanup, so its lights, sign, grille and chairs never change on the clock. A split-day restaurant closes its sign between services and keeps its grille up. A shop with an unknown timetable stays unknown. Leave its sign off, its grille up, its chairs down and its lights at the existing room level, make no opened or closed event, and list it in the audit.

### When real hours change

Holidays, exams, reading week and summer all reach this system as dated rows in the tenancy and hours records. An exact date beats a holiday, which beats a weekday. Never shift a shop's hours because the calendar says "exam season". Require a posted row for that shop. Where none is posted, keep ordinary hours and report the date as unconfirmed.

Use these rows as survey evidence and as test vectors.

| Service and date | Trading window in minutes |
| --- | --- |
| Aunty's Kitchen, ordinary day | [660,1620) |
| Cluck Clucks, 160 University Avenue West, ordinary day | [660,1620) |
| Lazeez, 170 University Avenue West, ordinary day | [660,1440) |
| Highland Halal Shawarma, Kitchener, ordinary day | [630,1560) |
| Mudie's, December 22, 2026 | [450,1200) |
| Mudie's, December 23 to January 3 | none |
| Mudie's, January 4, 2027 | [960,1350) |
| Brubakers Subway, January 4 to 8, 2027 | [600,960) |
| Conestoga Mall, December 24, 2026 | [570,1020) |
| Conestoga Mall, December 25 and January 1 | none |
| Conestoga Mall, December 26 | [480,1260) |
| Davis library, teaching weekday, winter 2027 | [480,1440) |
| Davis library, exam weekday, winter 2027 | [480,1620) |

Exams add 1620 − 1440 = 180 minutes to a Davis weekday. At 02:30, which is 1590, Aunty's and Cluck Clucks are open, Lazeez has been shut for 150 minutes and Highland for 30. Summer 2027 hours were not posted when I looked. Collect them for the spring term, May 10 to August 5, before marking that season complete. Until then a forced summer row tests only the mechanism.

### Lights

Give each interior zone a target t from 0 to 1. Trade is 1. Preparation and cleanup are 0.35 where people work and 0.10 for the customer area. Empty is 0.10 everywhere. Multiply by power, which is 0 or 1. Leave emergency and exit lights out of the zone. They follow their own circuit.

During preparation and cleanup, dim every ordinary fixture in the zone evenly. A real empty shop leaves a few lamps on instead, so keep the room's total light the same and concentrate it. Treat all the zones on one room circuit as a single pool for this step, so a work area can end above 0.10 and a customer area below it. With N ordinary fixtures in the room, the number left on is n = ceil(N / 10), worked in whole numbers as floor((N + 9) / 10). Each burns at N / (10 n) and the rest are off.

| N | n | Level of each lit fixture | Sum |
| --- | --- | --- | --- |
| 0 | 0 | none | 0 |
| 1 | 1 | 0.10 | 0.10 |
| 5 | 1 | 0.50 | 0.50 |
| 10 | 1 | 1.00 | 1.00 |
| 11 | 2 | 0.55 | 1.10 |
| 20 | 2 | 1.00 | 2.00 |
| 24 | 3 | 0.80 | 2.40 |

The level never passes 1 because n is at least N / 10. Pick the fixture nearest the till first, then the one nearest the main door, then the nearest unused fixture to the till. Measure on plan. Break ties by the stable fixture key. A room without a till starts at its door. Survey evidence of a real night light replaces this choice.

Aunty's room publishes 24 lamps today, counted by building it from the source: 20 ceiling downlights in a 5 by 4 grid, a strip under each of the 2 counters and a strip in each of the 2 glass hoods. In room coordinates its register is near (−1.14, 3.54) and its first door is at (−3.806, 10.08). The three night lamps are therefore the downlights at (0, 4.18), 1.31 from the till, (−4.864, 8.64), 1.79 from the door, and (−2.432, 4.18), 1.44 from the till.

A lamp switches on the phase boundary with no fade, chosen because shop lamps work by a switch. A fixture shared by two services takes the higher request. At a combined counter such as Aunty's and Cluck Clucks, the dining room stays lit while either one trades.

While any worker or visible visitor is still inside after cleanup ends, hold the 0.35 and 0.10 cleanup levels. Go to the night lights when the last of them leaves.

Today the people in a shop are fixed figures. `Room.patrons` places them when the room is built, `Crowd.find` and perception's `population` both read that list at every hour, and nothing walks them out. Aunty's has eight: four at the counters, one of them the cashier's place, three diners and one pickup place. Left alone they would hold the shop in cleanup for ever. Milestone 1 therefore adds one shared test, `present(building, level, index)`, read by both of those callers. At the end of trade a customer who is out of the player's sight is absent at once. One in sight stays, and holds the seat, until out of sight. A customer never vanishes in view. In preparation and cleanup only rostered workers are present. Until Milestone 2 gives workers a walking route, the counter figure follows the same out-of-sight rule at the end of cleanup, and the shop stays at cleanup light until then.

The existing lamp above each doorway is on all night at every building, not only at shops. `src/atmosphere.ts` adds it 3.1 above the base of every door. For a door that belongs to a shop, bind it to the shop's customer-area target, so after dark it runs at 1 during trade and 0.10 when empty. Keep its present daylight gate, so it stays off by day. Landlord lighting such as canopies, car parks and shared halls does not belong to a shop and does not change here.

### OPEN signs

Send trading, access, closure and suspension facts to `BusinessSigns.setService` once per committed change. The signage owner draws the sign. An OPEN face lights only while its bound channel accepts customers.

These faces give no light today. `sign` in `src/graphics.ts` draws them as ordinary posters, and only sign lettering, exit signs and screens publish light records. Milestone 1 must add one explicit light record for each lit face, at 40 cd with a 5 metre range. Those are the values `night-light-rendering` already gives an ordinary sign, chosen here for lack of a measured one. It must also darken the face itself, because the picture does not follow the record. Closing takes both from full to 0 in one step.

A sign bound to several channels, such as dining and takeout, stays on while any of them admits people at that door. Online ordering alone never lights it. Printed promotions such as NOW OPEN, OPEN DAILY and OPENING SPECIALS are ordinary artwork and never switch. So are OPEN 24 HOURS in `src/arcade.ts` and OPEN LATE in `src/plaza-east-front.ts`. One real lit sign exists already: the tube-lettered OPEN at Lazeez, `openNeon` in `src/storefront.ts`, whose glowing parts are published as lights. Gate those same records and its glow. Do not add a second light there. A closed service can keep its illuminated name sign, because that has its own circuit.

### Security grilles

Give a shop a grille only on evidence. In order of rank, use a dated photograph or field note showing its hood, guides or lowered curtain, then an owner's plan. Where neither exists, apply a chosen trade rule, because these are the trades that commonly hold small valuable stock: convenience, pharmacy, phone, jewellery, cannabis, vape and currency exchange shops, units opening onto an enclosed mall, and food-court counters. Mark every such grille inferred. Restaurants with their own street door get none by default. Recorded evidence of no grille always wins.

Use a rolling open grille for shop doors and mall fronts. Use a solid slatted shutter for a food-court counter, closing onto the counter top. The numbers below are for the reference opening, which is Aunty's first door at 1.004 wide by 2.143 high. `portal` in `src/buildings.ts` gives that lower height to Aunty's, Shaw and Rooster, and 2.284 to other surveyed fronts. Read the height for each door from there.

- Rods are 0.0078 in diameter at 0.051 centres. That gives ceil(2.143 / 0.051) = 43 rods.
- Vertical links are 0.229 apart and 0.012 wide. The width is chosen so that they still read at the doorway. There are ceil(1.004 / 0.229) = 5 columns.
- The curtain passes (1 − 7.8 / 51) × (1 − 12 / 229) = 0.80 of the light behind it. A solid shutter passes none.
- Guides are 0.06 wide on each jamb. The hood is 0.30 high and 0.30 deep above the head. Both are chosen to hold a small coil. The room therefore needs 2.143 + 0.30 = 2.443 clear height at the door.
- The curtain hangs 0.20 behind the closed glass, inside the shop. The door's lintel box reaches 0.145 inwards, so the gap is 0.20 − 0.145 − 0.0039 = 0.051. The deepest inside pull on any present door reaches 0.094 from the leaf centre, which leaves 0.102. Require at least 0.05 from both.
- The hood runs from 0.15 to 0.45 inside, just behind the lintel, and from 2.143 to 2.443 high. At Aunty's that is 0.117 below the shell band at 2.5605 and 0.176 below the exit sign at 2.619. The ceiling is at 3.195.
- The current shop doors swing towards the street, so an inside curtain never meets the leaf. If a door sweeps inwards through that plane, or the hood does not fit, mark the site unsupported, keep the door without a grille and list it.

Move at 0.305 m/s in both directions, the top of the published range and the published closing limit. A full stroke takes 2.143 / 0.305 = 7.03 seconds. The same speed is chosen for a hand-worked grille. Displayed height is start height plus or minus speed times elapsed time, clamped between 0 and 2.143. It never depends on frame rate.

Lower the grille only when all of these hold. The service is empty, the door leaf is seated and locked, the last worker has crossed outside, and no person known to staff is inside. The worker turns a key switch on the outside jamb. If the shop has a powered grille and no worker was rostered, it waits. Grilles never run on a bare timer.

Raise it when the first worker arrives for preparation. The worker waits 7.03 seconds outside, then goes in. No worker can walk to a door today. Milestone 2 gives the opening and closing worker a real route through the `navigation` service, which already joins rooms to the street, and hands over from the fixed counter figure without showing two bodies. If no route is found, the worker's order acts on time only while the player cannot see the door, and the site is listed.

#### Bodies, exits and damage

Sweep the bottom bar against people, animals, carried objects and loose props before each step. Stop 0.05 above the highest one in the opening. For a person 1.74 tall that is 1.79. From fully up, the bar reaches it after (2.143 − 1.79) / 0.305 = 1.16 seconds. Hold for 0.5 seconds, return fully up in another 1.16 seconds, and try again after the opening has been clear for 5 seconds. The hold and the retry are chosen. The grille applies no force, so nobody is moved or hurt.

A body moving into a lowered curtain stops against it, as against a wall. The curtain does not swing. A person's radius is 0.30. A vehicle strike goes to [damage-model](damage-model.md) as a hit on the curtain.

Inside, a release beside the guide is always usable by hand and needs no key or power. It raises the curtain to 1.84, which is a standing person plus 0.10, in 1.84 / 0.305 = 6.03 seconds. It then holds there while anyone is within 1 metre and lowers 5 seconds after the opening clears, if a worker's closing order still stands. A fire alarm or emergency egress request raises it completely and holds it up until the request ends. These always win over a closing order.

Register the curtain with the damage model as a removable fixture of profile `metal`, which loses half the points of each hit, rounded down. Condition starts at 100 and loses 15 for each 30 DP hit. Five hits leave 100 − 75 = 25 and it still works. Six leave 10 and it jams where it stands. Seven would pass zero, so it stops at 0 and is broken. The player has no kick at objects today. A click swings a fist worth 20 DP, which takes 10, so the eighth punch leaves 20 and jams it and the tenth breaks it. A broken curtain comes off its lock and can be pushed up from either side by hand at the same speed. A repair is a job that is booked, worked and finished. A finished job adds its amount, up to 100. From 0 it is accepted only as a replacement with the opening clear.

A grille jammed down at opening time keeps the shop from trading. Send a suspension with the reason "entrance blocked", leave the sign dark and keep the worker outside or on other duties. A grille jammed up at closing changes nothing else. The door still locks, and the lights and sign follow the normal course.

### Chairs on tables

Put chairs up in a staffed indoor dining room with loose chairs and a hard floor. Leave out booths, fixed seats, stools, patios, carpeted rooms, tables laid with cloths, and any shop with evidence that it stacks chairs or leaves them down. Nobody has measured how many Waterloo shops do this, so mark it chosen wherever nobody has checked.

Do it only in cleanup, and only when the next opening is at least 240 minutes away. That threshold is chosen to leave out the gap between lunch and dinner. Exactly 240 qualifies and 239 does not. If the next opening is unknown or there is none, treat the gap as long.

A worker handles one chair every 4 seconds, chosen as an unhurried lift, turn and set-down, and walks between tables at their ordinary pace. Aunty's has 28 chairs, so the chairs alone take 28 × 4 = 112 seconds. The largest floor in the building survey, bb.q Chicken Village with 162, takes 648 seconds. Cleanup lasts 900 seconds, and 900 / 4 = 225 chairs is the ceiling for one worker before walking. Two workers take separate tables. If cleanup ends first, the remaining chairs stay on the floor and the worker goes home on time.

Work table by table. Start with the free table farthest from the door, then always take the nearest one left. At Aunty's that walk is 6.9 from the till to the first table and 17.3 between the six tables, about 24.2 in all, measured as straight lines. The worker needs a `navigation` route and hand poses for the lift, turn and set-down. Neither exists for this task today, so Milestone 3 makes them.

Three fixed diners sit at Aunty's now, one at the table at (−5.143, 6.246) and two at the table at (0.149, 8.686). Only 25 of the 28 chairs are free until Milestone 1's `present` test removes those diners.

Skip any table where someone is sitting, where the player has left something, or where dishes have not been cleared. Come back to it once it is free. A raised chair offers no seat and a table with raised chairs takes no order. In preparation the workers on duty take them down at the same rate. Each chair returns to its own original place and turn, because `dinerTable` in `src/dining.ts` sets every chair up to 0.1055 radians off square.

#### How a raised chair sits

Turn the chair upside down and rest its seat on the tabletop with its back hanging outside the edge. These numbers use Aunty's side chair and its 0.755 high table.

- The seat top is 0.4735 above the chair's feet, so the raised feet end at 0.755 + 0.4735 = 1.2285 above the floor.
- The back is 0.915 high upright, so upside down it hangs to 0.755 − (0.915 − 0.4735) = 0.3135 above the floor.
- From the inner face of the back to the front of the seat is 0.386. Add 0.015 clearance at the table edge for 0.401 of tabletop per side. Half the 0.817 deep table is 0.4085, so opposite chairs clear each other by 2 × (0.4085 − 0.401) = 0.015.
- The four-seat table is 1.277 long, so neighbouring chairs are 0.6385 apart. Each is 0.464 wide, leaving 0.1745 between them. The six-seat table leaves 1.941 / 3 − 0.464 = 0.183.

The condiment box, bottle and small steel pot sit where the end chairs land. The box is 0.201 long, 0.092 deep and 0.138 high. Turn it a quarter turn and move all three into the gap between two chairs. The box is then 0.092 wide and fits in 0.1745 or 0.183. Box, bottle and pot in line take 0.201 + 0.092 + 0.052 = 0.345 of the table's 0.817 depth.

For any other chair and table, run the same three tests: seat depth against half the table, chair width against spacing, and hanging back against the floor. If opposite chairs would touch, raise only one side. If a single side does not fit, leave the chairs down and report the model.

A person who walks into a raised chair slides along the table and the chair stays put. A body arriving at 1.5 m/s or more, or a 30 DP hit, knocks one chair off. Both thresholds are chosen. They apply to falls, throws, tackles and loose objects, never to walking contact. The chair becomes one loose 4.2 kg object and the body loses the momentum given to it. It keeps its identity, and staff put it back in the next preparation.

### Who decides when rules overlap

Apply the first matching line.

1. Emergency egress and alarms open grilles and leave exits usable.
2. Physical fact wins over a plan. A jammed grille stays jammed and a broken door stays open.
3. A person or object in the way stops a grille or a chair move.
4. A dated closure or suspension from the hours owner ends trade.
5. The timetable phase sets the ordinary targets.
6. On a shared lamp the highest request wins. On a shared grille, it stays up while any service behind it is preparing, trading or cleaning.

## States and edge cases

- Closed with no roster means the sign is off, the lights are at night level and the grille and chairs stay as they last were. Nobody appears to move them.
- If the opening worker is late or missing, the hours owner decides whether trade starts. The grille and chairs wait for a worker. A shop whose grille is still down cannot be trading, so publish the blocked reason.
- A short suspension, such as a cashier leaving the counter, turns the sign off and leaves lights, chairs and grille alone.
- A power cut sets every ordinary lamp to 0, turns the sign off and freezes a powered grille where it is. The hand release still works. When power returns, take the present phase directly without replaying missed steps.
- A player or resident still eating at closing keeps that seat, table and light. New orders and new visitors are refused. The grille waits for as long as they stay. Being asked to leave and trespass belong to the hours and access owners.
- A person hidden from staff does not hold the grille. They can use the release. The access owner will record an unauthorised exit once it is built. Until then publish nothing. No resident talks about it, because gossip carries only the station shove story. The player never gets a message.
- A broken window or forced door does not change the hours. The sign and lights stay in their closed state until a worker, owner or officer turns them on.
- A vacant unit has no phase. It has no OPEN sign, no moving grille and no raised chairs. On turnover, drop the old tenant's plan at the committed revision. A physical grille stays with the unit, with its damage.
- When the timetable changes during cleanup and the shop should now be open, finish the chair in hand, reverse the rest and light the sign only when the hours owner reports trade.
- Closing at one service boundary and opening at the same instant for another leaves shared lights and the grille unchanged. Ends run before starts, but only the committed result is drawn.
- On daylight-saving nights use the clock's resolved instants. Do not add minutes here.
- During a time skip, resolve every boundary in order and show only the result. Play no missed grille, switch or chair sounds.
- An unloaded shop keeps its phase as data. On loading it appears finished: grille at its end position unless jammed, chairs in the arrangement that the completed work gives, and lamps at their target. If the room was unloaded while the work went on, count floor(elapsed seconds / 4) chairs moved per worker, less those on held tables. If the game was saved with the room loaded, restore the saved arrangement and continue from it.
- If a worker is hurt, called away or killed mid-task, a chair in hand goes to the floor beside the table and the grille stops. Another rostered worker continues. Otherwise the scene stays half done.
- Stopping this system mid-stroke disposes its whole lamp registration, collision and event subscriptions. Removing single lamp records is not enough, because the inferred lamp stays hidden until the owner is disposed. The grille's height is saved. Restarting reads the current phase and continues from there. Ignore any answer carrying an older revision or a cancelled task.
- If an update fails before commit, catch the error inside this feature and keep the previous complete arrangement. Never show a lit sign with the new grille state, or half a fixture list. Retry on the next committed change and record the failure. Never let the error reach the clock: a throw from any `GameClock` participant fails that whole tick or skip, and time stops for every feature.
- An error during setup stops every feature and the map. A missing asset, lamp, door or record is therefore a listed site with no effect, never a throw. An uncaught error in `update` releases this feature and everything that depends on it until the host restarts.

## Interfaces

Create the feature in `src/things/business-open-close-states/`, with grille and shutter sources in `tools/things/business-open-close-states/` and built assets in `public/assets/things/business-open-close-states/`. Run it on the feature host with city scope.

### What exists today

These owners are specs with no code: business-hours-and-staffing, building-access-and-locks, commercial-unit-tenancy, business-signage-family, storefront-kit and restaurant-seating. Commercial-night-lighting and sandwich-boards have no spec either. Built and usable are `night-light-rendering`, `door-handling`, `damage-model`, `navigation`, `perception` and the game clock.

Do not name an unbuilt owner in `requires`. A missing ID there stops startup, and `ctx.get` throws for any ID not listed. Give each unbuilt owner an optional binding that it calls when it arrives.

Until the hours owner is installed, use a small phase provider made from dated, sourced rows for the shops this feature has evidence for. It resolves the phases above and is switched off, shop by shop, when the hours owner binds that shop. A shop with no row is unknown. Two bindings for one service are refused and listed.

### What it reads

- When installed, `BusinessHours.presentation`, `status`, `roster`, `duties`, `windows`, `attendance` and `subscribe` for phases, lights, work areas, grille requests and people on duty. Map each public door, counter and room zone through its `attach` bindings.
- When installed, `BuildingAccess.points`, `view` and `subscribe` for the physical door and for breach, crossing and repair. The grille lock is one more access point, registered through `bind`, and access stays its only lock owner. Report the curtain's position through `apply` as a physical observation. Its inside release always allows egress.
- When installed, `CommercialTenancy.branch`, `unit`, `publicView` and `subscribe` for the present tenant, trade and evidence.
- `ctx.clock.current()` for the time on show. `GameClock.participate(owner, {due, snapshot, nextBoundary, advance, reduce, validate, commit, restore})` for ticks and skips. The owner name must be unique, and none of these calls may re-enter the clock. Give `due`, so the clock does not copy this feature's state every tick.
- `clockQA.pin` moves only the time on show and runs no participant. Treat any difference between the time on show and the last committed time as a jump: show the finished state for the new time and publish no event. Real play never goes backwards, but a pin can.
- `DoorWorld.read(key)` from `door-handling` for the live shop leaf: its angle `q`, `locked`, `pendingLock` and geometry. Never command a leaf from here. Do not use `ExteriorDoors`, which only its own `qa.ts` binds and which answers nothing for shop doors.
- The entry centre, width and yaw in the block layout for the opening. `StorefrontKit.frontage` and `parts` exist only in that kit's spec.
- `navigation` for the worker's route. It covers room floors and has gates named `door:<building>:<index>`.

Nothing locks a shop door by the hour today. `DoorWorld.access(read)` takes one policy that returns `{locked, power, reason, revision}`, nobody calls it, and a second caller replaces the first. Until building-access is installed, Milestone 1 sets that policy. It locks only the outside, where `side` is above 0, only while the shop's phase is empty, and always lets people out. A shop with an unknown phase stays unlocked. The policy receives a wall-clock minute, so read the phase by instant instead. Building-access takes the slot over when it arrives.

The repair shop, building 2100280112, is a special case. `src/main.ts` already forces its doors from `Repairs.access` in `src/repairs.ts`, and that state wins there. `Repairs` also uses the single `phys.closure` slot, so a grille must never use that slot.

### What it offers

Offer `BusinessPresence` with these calls.

- `state(service)` returns phase, reason, sign fact, zone targets, grille height and condition, chairs up and down, revision and the next change.
- `grille(site)` returns the opening, curtain plane, height, condition, transmission and evidence class. Police, burglary and repair features read it.
- `requestGrille(site, actor, action, receipt)` accepts `raise`, `lower` and `release`. It returns accepted, blocked, refused or duplicate. The same receipt never acts twice.
- `subscribe(listener)` delivers `opened`, `closed`, `preparing`, `empty`, `grilleMoved`, `grilleBlocked` and `chairsChanged` after commit.
- `audit(city)` returns the coverage counts and exceptions.

An unknown service, site or action gets an explicit refusal with a reason, never silence. Call listeners after the commit, outside the clock's transaction, from a queue with a set number per frame. Catch each listener's error on its own, so a slow or broken listener cannot delay a commit or another listener.

Each `opened` and `closed` event carries the branch, channel, instant, service date and a daily key made of branch, channel, service date and window number. Sandwich-boards uses it to set out and take in a board once per trading window. A 03:00 close keeps the previous day's key. Commercial-night-lighting reads `state` and the zone targets to dim its area glow and never sets shop hours itself.

### What it sends

- Lamps go through `night-light-rendering`. Its `register(owner)` returns `replace(revision, records)`, `patch(revision, upserts, removedIds)` and `dispose()`. Revisions must rise every time, and two explicit records with one key throw, so check for duplicates first and patch only what changed.
- A loaded room already publishes every lamp as `room/<building>/<level>/bulb/<x,y,z in mm>`, at 60 cd and 6 m with the `owner` gate. Publish explicit records at those keys. Each lamp can then dim alone, its drawn face follows, and daylight does not change it. Exit signs have separate `room/<building>/<level>/sign/` keys, so they stay outside the pool.
- The lamp over each door has the key `air/x,y,z`. Replace it at that key but keep its `automatic` gate, with the shop's target as `dimmer`. With the `owner` gate it would burn at noon.
- When a shop's room is not loaded, its glass is lit by exterior `window` records at 80 cd and 8 m, some of them switched by a random occupancy. Bind those to the shop's target as well, or a closed shop looks lit from the street until its room loads. In a loaded room the records near a lamp are already dropped.
- Where a room has no bound lamps, `src/lighting.ts` needs one multiplier per zone in `roomShade` and on the lamp faces. Its default is 1, which leaves every other caller unchanged. The multiplier gives even dimming and cannot concentrate night lights, so count those rooms as reduced. It does nothing in a room with bound lamps, where the baked pool is already off.
- This feature alone sends shop lamp and sign states. The hours spec describes the same writes, so its owner must only report levels.
- Signs go through `BusinessSigns.setService(branch, channel, revision, state)` when that is installed. Until then, give the literal OPEN faces a service key and a lit flag, defaulting to lit. They are in `src/shops-arcade.ts`, `src/shops-front.ts`, `src/vietnam.ts`, `src/buildings.ts`, `src/storefront.ts`, `src/arcade.ts`, `src/city-albert-front.ts`, `src/city-linden-front.ts`, `src/city-retail-front.ts` and `src/city-university-front.ts`. The Lester Street row in `src/city-lester-front.ts` has none. Leave promotional text alone.
- Chairs need two new operations from restaurant-seating's `service`, named `invert` and `restore`, taking a chair, a table side and a receipt. That owner keeps chair identity and places. That owner is not built. Today `sideChair` draws each chair into the room's one merged batch, so record each chair's index range while the room is built. Then hide the upright chair and draw the same chair inverted from one instanced mesh. Seats today are `r.activity.points` and `r.seat`. Mark the raised places unavailable there.
- With chairs up, replace the table's combined blocker with the tabletop footprint plus the hanging backs, up to 1.2285. Restore the old one when they come down.
- The grille curtain is one solver body registered through `model.surface` and bound to its damage part, so that `solidStrike` in `src/connections.ts` lets a fist hit it. Register the part with profile `metal`. Check the name first, because an unknown profile silently becomes masonry.
- Send sounds as committed events for a switch, a grille start, run and stop, and a chair set-down. Whoever owns shop sound voices them. With no such owner installed the action is silent.

### Existing code that must keep working

- `serviceNotice` in `src/shifts.ts` already refuses service in minutes 180 to 659, which matches Aunty's [660,1620). It also gives paused and cashier notices from 840 to 1319 when Jas is away. It still answers for counters without an hours binding. This feature does not change its four calls in `src/connections.ts`. The hours owner will replace those time decisions later.
- Keep `openDesk` in `src/device-market.ts`, the desk text in `src/device-services.ts` and `takeawayOpen`, used in `src/main.ts`, `src/life.ts` and `src/things/food-and-drink-items/live.ts`, as their unbound fallbacks. The hours owner moves them to its service. This feature only reads the result.
- `Architecture.doors` and `moveDoor` in `src/buildings.ts` keep their current motion and override. Grille collision is a separate body, so a door never learns about it.
- The tests for shifts, device-market, device-rival, renison-exchange, supply, repairs, activities, door-distance, door-surround, shops, shops-photos, shops-seats, shops-nuri, shops-turn, shops-east, rooms, door-control, night-light-rendering and lazeez must pass, with `door-handling`'s own tests. So must the shifts, recovery and repairs plays. They run unbound, with chairs down, signs lit and lamps at 1.
- `tools/signage.mjs`, `tools/lightmaps.mjs` and `tools/build.mjs` must bake the open state, so that the time of a build cannot change an asset.

### Saving

The damage model already saves the condition of every registered part, so never save it here as well. Through the feature's own `save()`, with a version and an `accepts` list, save each jammed or stopped grille's height, an unfinished chair arrangement, chairs knocked loose, and the last receipt per producer. `ctx.checkpoint()` asks for a save and does nothing until every feature is ready. Derive everything else from the clock. An old save has none of these and loads with sound grilles and the arrangement for the present phase. A record for a retired unit is dropped after its damage has passed to the unit owner.

### Cost

Schedule work at phase boundaries. Only a moving grille or a worker's chair task updates per frame. With nothing moving the feature may use at most 0.10 ms per frame on Ralph. A committed boundary may use at most 1 ms per frame, spread over frames if several shops change, with each shop changing whole. Add at most 4 draw calls to any view. All three limits are chosen and nothing has been timed. Before building, measure draw calls and frame time at D, T and S on Ralph and record them beside these limits.

One idle update is too short for the browser's clock, which steps by about 0.1 ms, and the capture harness replaces that clock with its tick count. Time a batch of 1,000 updates outside the harness and divide. Report the result through `registerCost`.

A near grille is 43 × 12 + 43 × 5 × 12 = 3,096 triangles. Beyond 12 metres draw a two-triangle masked plane at the same place with the same 0.80 transmission. At that distance, with a 56 degree view and 540 lines, one pixel covers 2 × 12 × tan 28° / 540 = 0.0236, so a rod covers 0.0078 / 0.0236 = 0.33 of a pixel. Switch back at 11 metres to prevent flicker. Raised chairs replace upright ones and add no triangles. Collision is the same at both levels.

## Coverage

Cover every business branch and public counter in Waterloo and Kitchener. Shops without a visitable interior count too.

The dated 13 December 2026 campus extract has 126 shops, 214 candidate sites in the hours audit and 130 shop doors, made up of 109 singles and 21 pairs. I counted 45 literal OPEN faces on 43 layouts in the source, plus 7 that come from notices. Restaurant-seating records 2,945 shop places. The Kitchener directory lists 1,898 business IDs without interiors in that extract. I confirmed the 126 shops in this trace. The other totals come from earlier records. Re-count them all from the current data at build time and use these only to catch a large loss.

By name and trade, 7 extract shops qualify for an inferred grille: University Convenience, Campus Convenience, In and Out Convenience, Lester Convenience, University Wireless and the two Pharmasave shops. 7 Star Convenience, building 255578645, is in the map extract without a shop record, so it is an eighth candidate once it has one. Growers Retail may be cannabis and needs its trade confirmed. Nobody has confirmed a real grille on any of them.

The audit gives one row per branch and channel, with its hours evidence, lamps, night lights, OPEN faces, grille class and evidence, chair eligibility and reason for any exclusion. Require these results.

- Every branch has a phase or is listed as unknown.
- Every OPEN face has exactly one service, and no promotional text has one.
- Every doorway lamp has exactly one record.
- Every grille has an opening, clearance and an inside release.
- Every dining room is raised, exempt with a reason, or reported as not fitting.
- Every late-night place found within 1 km of campus has a dated source or stays unknown.
- Every holiday, exam and summer exception names its source. Seasons without one are listed as unconfirmed, by shop.

Food trucks, market stalls and vending machines have no frontage here. They can use `state` for a sign and nothing more. Homes and private offices are out.

## Art direction

A closed shop should have depth. You see a dim floor, a bright patch by the till and chair legs against it. Keep the room's lamp colours.

Make the grille plain satin galvanised steel, slightly darker along the bottom bar where hands touch it. The rods are straight round bars with flat links in a straight ladder pattern. The hood is a folded sheet box in the shop frame's colour. Show the lowest rods stacking as it closes, and the curtain winding into the hood as it opens. Use no maker's name, warning sticker or logo.

Raised chairs use the shop's own chairs. Set them in line, with up to 2 degrees of turn from a stable seed, a chosen amount. That moves a corner by about 0.22 × sin 2° = 0.008, which still fits the 0.015 gap when both opposite chairs turn the same way, so give opposite chairs the same turn. Leave no scatter or litter.

## Milestones

```json
[
  {
    "title": "Shops open and close with the clock",
    "goal": "Lights, night lights, doorway lamps, OPEN signs and door state follow each shop's phase through preparation, trade, cleanup and empty, including late-night, holiday, exam and summer rows and shared rooms."
  },
  {
    "title": "Security grilles",
    "goal": "Shops with evidence or an eligible trade have a rolling grille or counter shutter that staff raise and lower, that stops for bodies, releases from inside, jams and breaks under damage and has a matching far version."
  },
  {
    "title": "Chairs on tables",
    "goal": "Workers put loose chairs up on free tables during cleanup and take them down in preparation, with correct fit, collision, seat availability, interruption and held tables."
  },
  {
    "title": "The whole city through skips, saves and failures",
    "goal": "Every branch in both cities is bound or listed, unloaded shops and time skips reach the right finished state, damage and unfinished work survive saves, and failure or restart leaves no mixed state."
  }
]
```

## Acceptance checks

Nothing below has been run. The expected numbers were worked out from the code, the data and the rules above. Poses D, T and S were recorded by earlier spec authors. I compared them with collision data only.

Use the capture harness with `?qa` on localhost, in Chrome with Metal on Ralph at 960 × 540, scale 1, empty storage, sky Clear, dry and no live conditions report. Set the case's `when` to an instant with its Toronto offset, such as `2026-12-17T10:00:00-05:00`, and its `seed` to 12345. The harness replaces `Date`, `Math.random`, `performance.now` and `setTimeout` itself. Replacing `Date.now` alone does not set the game's date. Register the fixture with `registerCapture`. Freeze with `walk.freeze` and advance with explicit 1/60 second updates.

The game lens is 56 degrees. For a wide view, set the camera's position, target and angle after `walk.update` and before `walk.render`, or the next update puts them back.

None of the calls below exists today. Each milestone supplies its own. Milestone 1 supplies a localhost-only `walk.openCloseQA` with `reset(instant)`, `pin(instant)`, `fixture(records)`, `advanceTo(instant)`, `patrons(on)`, `sign(service, on)`, `power(on)`, `fault(stage)`, `read()`, `trace()` and `capturePair()`. Milestone 2 adds `grille(order)`, `body(position, height)`, `hit(points)`, `release()` and `detail(mode)`. Milestone 3 adds `workers(count)`, `sit(table)` and `strike(chair, speed)`. Milestone 4 adds `skip(instant)`, `reload()`, `stop()`, `restart()` and `coverage()`. These use the production resolver with isolated records. A forced record says nothing about the real shop.

- `pin` changes only the time on show, so it runs no boundary and makes no event. `advanceTo` and `skip` must go through `clockQA.live().skip({owner, id, reason, untilMs})`, which does.
- `patrons(false)` removes the fixed customers. `sign(service, true)` adds a test OPEN face to a shop that has none.
- `fault` fails inside this feature and is caught there. It never throws into the clock.
- `stop()` and `restart()` are `walk.things.stop` and `walk.things.restart`, which act on the whole feature host.
- A fixture vanishes when the page reloads. `reload()` saves first, keeps the fixture's records in session storage and puts them back before setup.

The poses are:

- **D**, the normal street view of Aunty's first door: `walk.go(376.5,-244.87,-1.1088,0.16)`, meaning 376.5 m east and z −244.87. It stands 1.48 m outside the door, under the walkway cover. The earlier record gives ground 8.337 and the ground table reads 8.30, so read `phys.height` there first. The wide view has its eye at (369,12,−242), looks at (379,10,−244) and is 76 degrees vertical.
- **T**, inside Aunty's: (382.68852,−245.32957), room elevation 8.416, yaw −1.29234, pitch 0.14. The wide view goes from (380,10.7,−244) to (384,9.5,−245.5) at 76 degrees.
- **S**, the Lester Street row: `walk.go(505.5,-601.5,-1.074,-0.08)`, ground 13.85. The nearest doors are Now Tea at 4.80 m and Top Chicken at 6.25 m. The wide view goes from (498,19,−594) to (510,15.65,−601) at 72 degrees.

Unless a check says otherwise, use service date Thursday 17 December 2026, clear and dry, bind Aunty's to [660,1620), give the second counter in the room no trade, and call `patrons(false)`.

1. Milestone 1 at D, normal and wide, clear, steps through service minutes 644, 645, 659, 660, 1619, 1620, 1634 and 1635 with no input. Force one worker inside from 645 and outside at 1635. From 645 to 1634 expect zone averages of 0.35, 0.35, 1, 1, 0.35 and 0.35 for work lights, and 0.10, 0.10, 1, 1, 0.10 and 0.10 for customer lights. At 644 and 1635 the whole room averages 0.10, as 3 of its 24 lamps at 0.80. The OPEN face, 0.936 m beside the door and 1.821 m up, gets its first light record in this milestone. It gives 40 cd only at 660 and 1619, and 0 otherwise. The trace holds one `opened` and one `closed` event, 1620 − 660 = 960 minutes apart, with the same daily key. In both views the window is visibly brighter at 1619 than at 1620, and the sign and the lights never change in different frames.
2. Milestone 1 at T, normal and wide, clear, at 03:15 Friday (1635) forces zones of 0, 1, 5, 11 and 20 fixtures. Expect 0, 1, 1, 2 and 2 lit at none, 0.10, 0.50, 0.55 and 1.00. The sums are 0, 0.10, 0.50, 1.10 and 2.00, each within 0.001. Then use the room's own 24 fixtures. Expect 3 lit at 0.80, a sum of 2.40, at room positions (0, 4.18), (−4.864, 8.64) and (−2.432, 4.18). With power off the sum is 0 and the exit light is unchanged.
3. Milestone 1 at S, normal and wide, clear, binds Now Tea, building 2100280106, to its recorded [660,1410) and forces its neighbour Top Chicken, building 2100280105, to [660,1620). This row has no OPEN faces, so add one to each shop with `sign`. The rooms may be unloaded, so their `window` records must follow the same targets. At 1409 both are at 1 with their signs lit. At 1410, which is 23:30, only Now Tea drops to cleanup. At 1590, which is 02:30, Now Tea is at 0.10 and the neighbour at 1, a tenfold difference in zone level that must be obvious in both views. The doorway lamp list has one record per key.
4. Milestone 1 at D, 10:00, clear, no input, queries the dated table. This is a data check, with every row supplied through `fixture` until the hours owner exists. At 02:30 on December 18 expect Aunty's and Cluck Clucks open, and Lazeez and Highland closed, because 1590 is below 1620 and not below 1440 or 1560. At noon Conestoga Mall is open on December 24 and 26 and closed on December 25. At 17:00 on December 24 it is closed, because 1020 is the exclusive end. Mudie's on January 4 is closed at 15:59 and open at 16:00. A Davis exam weekday closes 1620 − 1440 = 180 minutes later than a teaching weekday. Force a summer row of [660,1320) for a test shop from May 10 to August 5. Expect that close on both end dates and the ordinary close on May 9 and August 6. Remove the row and expect ordinary hours marked unconfirmed.
5. Milestone 1 at T, clear, tests shared and odd cases. The second counter, Cluck Clucks, has no OPEN face today, so add one with `sign`. Give it [660,1440) here, which is a test value and not its real hours, and Aunty's [660,1620). At 1440 the second sign goes off and the shared room stays at 1. At 1620 the room drops. A 5-minute suspension at 800 turns off only Aunty's sign, and the lights stay at 1. A shop trading [0,1440) every day shows no change at midnight. An unknown timetable gives a dark sign, no event and one audit entry. Use `fault` to fail this feature's light update before commit at 660. Require the whole 659 state, a clock that still reached 660 and other features still running. Retry and require the whole 660 state with exactly one `opened` event.
6. Milestone 2 at D, normal and wide, 03:15 (1635), clear, forces a grille on the 1.004 × 2.143 opening with the worker outside and the door seated. Order it down at 0 seconds. At 3 seconds the bar is at 2.143 − 3 × 0.305 = 1.228 m, within 0.01. It lands at 2.143 / 0.305 = 7.03 seconds, within one 1/60 second step. Expect 43 rods, 5 link columns and at least 0.05 m clear of both the door leaf and the lintel. The room and night light remain visible through it. In the wide view the hood does not pass through the ceiling or sign. Hold W towards it for 2 seconds with the door forced open, and expect to stop at the curtain with a 0.30 m body radius.
7. Milestone 2 at D, 03:15, clear, puts a 1.74 m body in the opening before the order. Expect the bar to stop at 1.790 m, within 0.005, at 0.353 / 0.305 = 1.16 seconds. It holds until 1.66 seconds and is fully up at 2.81. The body does not move and loses no health. Remove the body at 10 seconds and expect the next descent at 15 and a landing at 22.03. In a fresh run let the curtain close with a hidden person inside and press the release. Expect 1.84 m after 6.03 seconds. Send an emergency egress request from the fixture, since no alarm exists today, at half height, 1.0715 m. Expect it fully up after 1.0715 / 0.305 = 3.51 seconds, staying there against a new closing order.
8. Milestone 2 at D, 10:45 (645), clear, applies 30 DP hits to a lowered grille. Expect condition 85, 70, 55, 40, 25, 10 and 0. After five hits it still rises in 7.03 seconds. Lower it again before the sixth. After six it stays at 0 m. At 660 there is no `opened` event, the sign gives 0 cd and the reason is "entrance blocked". After seven it can be pushed up from either side. With the opening clear, book, work and finish a replacement repair to 100, and expect trade to start once the curtain is up. In a fresh run punch it with the ordinary click. Each 20 DP punch takes 10, the eighth leaves 20 and jams it, and the tenth breaks it. In a separate run jam it fully up at closing, and require the ordinary lock, sign and night lights.
9. Milestone 2, clear, 03:15, compares full and reduced grilles with a camera 12 m along the outward normal of Aunty's first door, at (367.081, −240.182) with the eye at 9.53, level pitch and 56 degrees vertical. That line is clear in the collision data. Force each version from one load with everything else frozen. Inside the opening's rectangle require a mean absolute difference of at most 3 of 255 per channel and no pixel above 16 of 255. The full version has 3,096 triangles and the reduced one 2. Moving from 13 to 10 to 13 m changes level once at 11 m inwards and once at 12 m outwards.
10. Milestone 3 at T, normal and wide, 03:00 (1620), clear, starts with 28 chairs down, one worker at the till and the three fixed diners removed by `patrons(false)`. Expect all 28 up no earlier than 28 × 4 = 112 seconds and no later than 170 seconds. The upper limit allows 58 seconds of walking, against a straight route of about 6.9 + 17.3 = 24.2 m. Raised feet are at 1.2285 m and backs hang to 0.3135 m, each within 0.005. Opposite seats clear by 0.015 m and neighbours by 0.1745 or 0.183 m. No chair touches a condiment. At 645 the next day the same worker has all 28 down within 170 seconds, with the same chair identities, and all 28 places available.
11. Milestone 3 at T, 03:00, clear, removes the fixed diners and uses `sit` to put one person at a four-seat table. Expect 28 − 4 = 24 chairs up and that table untouched. Release the seat at 200 seconds and expect the other 4 no earlier than 216. In a separate empty-room run set the next opening 240 minutes away and expect chairs to go up. At 239 none move. Use `strike` on a raised chair at 1.4 m/s and expect it to stay, then at 1.5 and expect exactly one loose 4.2 kg chair. Walk into the table with W for 2 seconds and expect the walker to slide or stop with no chair moved. Remove the worker during chair 5 and expect 4 up, 1 on the floor beside the table and 23 in place.
12. Milestone 4 at T, normal and wide, clear, uses `skip`, not `pin`, from Friday 02:30 (1590) to 04:20 (1700) with a forced grille and one rostered worker. Expect 28 chairs up, night lights only, grille at 0, one `closed` event and no replayed sounds. Skip on to 10:50 and expect 28 down. In a fresh run unload the room at 03:00, load it at 03:01 and expect floor(60 / 4) = 15 up. Save with condition 10 jammed at 1.0715 m, call `reload()`, and require the same values, the condition from the damage model's save and the height from this feature's. Stop the whole feature host during a grille stroke, restart it after 5 seconds and require one owner per lamp, one grille body and no repeated receipt.
13. Milestone 4 at S, normal and wide, 02:30, clear, runs the city audit twice with no input. Require identical results, one row for every current branch and channel, no unclassified OPEN face, no duplicate lamp key and no grille without an inside release. Require at least the extract's 126 shops, or a named reason for each one missing. Until the hours owner exists, a shop without a supplied row counts as unknown, not as a failure. Every unknown timetable, unconfirmed season and inferred grille appears by name. In both views the row shows only the shops whose windows include 1590 as lit for trade.
14. Milestone 4 at D, normal and wide, 03:15, clear, measures cost in one load with the feature unbound and then bound, with grille down and chairs up. Record the unbound figures first, because no baseline exists. Require at most 4 extra draw calls in each view and at most 3,096 extra grille triangles per visible near grille, plus guides and hood of at most 200. Raised chairs add none. On Ralph, outside the harness, time 1,000 idle updates together and divide. The mean is at most 0.10 ms. Force 20 shops to close on one boundary and require no frame to spend more than 1 ms in this feature. Every frame shows each shop wholly before or wholly after its change.

## Out of scope

- Timetables, holiday rules, rosters, shifts and wages belong to business-hours-and-staffing, commercial-unit-tenancy and game-clock.
- Door locks, keys, forced entry and trespass belong to building-access-and-locks. Door leaves belong to exterior-door-family.
- Sign shapes, wording and A-frame handling belong to business-signage-family and sandwich-boards.
- Area glow, illuminated name signs and landlord lights at night belong to commercial-night-lighting.
- Chair and table models and seat bookings belong to restaurant-seating.
- Garage and loading doors belong to exterior-door-family. Burglary, alarms and police answers belong to their own items.
- Mopping, dish washing and stock work are staff duties elsewhere.
