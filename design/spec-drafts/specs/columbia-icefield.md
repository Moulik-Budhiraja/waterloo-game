# Columbia Icefield

## Summary

The Columbia Icefield (CIF) on north campus works as a sports building, not only as a set of rooms. A curtain divider lowers between Gym 1 and Gym 2 and rises when one booking uses both. The arena gains the real three-row black stand on its north side, working rink gates, live clocks and dome lights. The studio becomes a room the player can enter, Warriors Fuel sells coffee and smoothies in the lobby, and the equipment desk lends balls and racquets against a WatCard. The athletics schedule decides who is in each space, so hockey and intramural leagues fill the building at night and it is quiet on a holiday.

## References

All web pages were read on 24 December 2026. Photographs were viewed as still images. No video was watched or timed.

### The real building

- [Columbia Icefield facility page](https://athletics.uwaterloo.ca/facilities/columbia-icefield-cif-/9), undated. Take the list of spaces and the joining rule: "2 gyms can become 1 large gym with removal of divider".
- [CIF Arena page](https://athletics.uwaterloo.ca/facilities/cif-arena/2), undated. Take the capacity of 680. The arena opened in 1983.
- [Arena panorama](https://dxbhsrqyrr690.cloudfront.net/sidearm.nextgen.sites/uwaterloo.sidearmsports.com/images/2018/5/28/CIF_Arena_pano.jpg), uploaded 28 May 2018. It looks at the side without players' benches. Take the dark ribs, rough board ceiling, dome lights on rods, black speaker cluster, two orange-red heaters, end netting, black clock with HOME and VISITOR, yellow double doors in two corners, white pennants and black banners numbered 5, 10 and 12.
- [Arena bleachers, Sport Systems](https://blog.sportsystemscanada.com/blog/arena-bleachers-for-the-university-of-waterloo), 19 July 2016, with the [stand photograph](https://blog.sportsystemscanada.com/hubfs/new-arena-bleachers-columbia-icefields-university-of-waterloo.jpg). It gives 303 seats plus standing, three rows, 162 ft (49.4 m) long, black plastic seats, a steel frame, vinyl end curtains, seat numbers, row letters and a standing deck notched around the ribs. The photograph shows an aisle beside seat 30, row C running unbroken past it, and a speckled black rubber walkway.
- [Stadium Journey review](https://www.stadiumjourney.com/stadiums/columbia-icefield-arena-waterloo-warriors), 2023–24 season. The rink runs west to east, spectators are on the north side, a small band sits in the northeast corner, and the lobby has history displays.
- [Gym divider, Forum Athletic](https://www.forumathletic.ca/2015/10/29/university-of-waterloo-columbia-ice-field-gymnasium-divider/), 29 October 2015, with [photograph 1339](https://www.forumathletic.ca/wp-content/uploads/2015/10/IMG_1339.jpg). It is a centre-drive curtain. The parts and proportions below were measured from this photograph.
- [Warriors Fuel announcement](https://uwaterloo.ca/food-services/blog/new-location-warriors-fuel-cif), 14 September 2026. It sells coffee, smoothies, bagels and quick bites at CIF.
- [Warriors Fuel hours](https://uwaterloo.ca/food-services/locations-and-hours/warrior-fuel). It opens Monday to Friday 07:00–21:30, closes from 12:00 to 15:00, and is closed on weekends and from 14 December to 5 January. It takes Interac, WatCard, Visa and Mastercard. The title says CIF but the address block says EC3. Follow the title and the announcement.
- [Equipment loans](https://athletics.uwaterloo.ca/sports/2010/7/21/Equipment_Loans.aspx). It lists free and paid items and requires a WatCard and return the same day. Lost items must be paid for before borrowing again. An older [towel page](https://athletics.uwaterloo.ca/sports/2010/7/21/Locker_and_Towel_Service.aspx) gives $1.50 a day, so use the loans page's $1.
- [Building accessibility](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/columbia-icefield-cif), undated. The main automatic door is at the northeast corner. Accessible washrooms are halfway down the gym hallway and beside the manager's office in the Icefield wing.

No source gives a scaled interior plan or the position of Warriors Fuel. The source list of `campus-room-registry` (`tools/things/campus-room-registry/owners.mjs`) names four CIF washrooms, 1901, 1902, 1908 and 1912, but not which door each belongs to, and its published release holds nothing at run time yet. `REFERENCES.md` lines 81–85 name the plans behind the present layout and say its interior doors are estimates.

### In this repository

- [icefield.ts](../../src/icefield.ts), [rink.ts](../../src/rink.ts), [fitness.ts](../../src/fitness.ts), [west-icefield.ts](../../src/west-icefield.ts), [field-house.ts](../../src/field-house.ts) and `public/assets/campus.json`, building 43250639.
- Dependencies: [campus-building-registry](campus-building-registry.md), [room-plates](room-plates.md), [academic-corridor-kit](academic-corridor-kit.md), [level-of-detail](level-of-detail.md), [damage-model](damage-model.md) and [warriors-athletics-schedule](warriors-athletics-schedule.md).
- Neighbours: [gym-equipment](gym-equipment.md), [tickets-and-venue-entry](tickets-and-venue-entry.md), [simulated-local-sports-results](simulated-local-sports-results.md), [sports-rules](sports-rules.md), [food-and-drink-items](food-and-drink-items.md) and [crowd-rendering](crowd-rendering.md).

## Player experience

It is Thursday 29 October 2026, just after nine at night. The player comes through the main door and hears a ball hitting hardwood behind glass on the left. Warriors Fuel is still open, and a clerk stands at the equipment desk. Through the gym glass, 14 people play basketball on one side of a black curtain and a volleyball game runs on the other.

The player walks to the arena. Wood ribs curve overhead and the clock shows 9:29 left in the third period. Most of the crowd sits on black plastic seats, and some stand behind the top row. After the game the ice is resurfaced and an intramural team comes out.

**The curtain.** When two leagues play, the curtain is down. When one group books both gyms, a motor hums for about a minute and the curtain folds up under the trusses.

**The studio.** The player opens a door in the gym hallway and sees a wood floor and one mirrored wall. During a class people stand in rows facing the mirror.

**Warriors Fuel.** The player orders at the left end of the counter and collects at the right end. When it is shut, a steel shutter with the printed hours is down.

**The desk.** The player asks for a basketball and holds out a WatCard. The clerk takes a ball from the rack and sets it on the desk. An unreturned item blocks further loans until it is paid for. The clerk says so, and no message appears on the HUD.

**A good version.** The arena looks like the photographs, clocks agree with the match, and the crowd changes through the evening.

**A bad version.** The rink is empty during a varsity game, the seats are full at 03:00, the clock reads 00, or a ball passes through the curtain.

## Behaviour and numbers

### Coordinates

Room positions are (x, z) in metres in the frame that `src/icefield.ts` uses. The floor is at 17.005 m (`room.y`). To convert to the world, with a = 0.454562 rad:

- east = −524.991 + x cos a + z sin a
- south = −602.852 − x sin a + z cos a

Room −z is close to north and room +x is close to east. Heights are above the floor. A room heading θ is world yaw θ + a.

### Keep, replace and delete

Keep the shell, exterior, roofs, canopy, six entrances, gym walls, floors, court lines, hoops, lobby, lockers, `fitness(r)`, washroom blocks, dressing rooms, staff rooms and Field House link. The dressing, team, staff, change and WARRIORS rooms stay as closed blocks with locked doors, because no public evidence shows their interiors.

|Present code|Change|
|---|---|
|Fixed divider housing, four calls in `courts()` at z 29.423|Delete. The curtain replaces it.|
|North wall signs at z −55.36, 2.47 to 3.67 m up|Keep. Standing fans partly cover them, and body centres stay at least 0.30 m in front.|
|`service(… 'STUDIO')`|Delete. Four walls and a real door replace it.|
|`service(… 'OFFICE')` at (6.882, −1.133)|Replace with Warriors Fuel and a smaller office block.|
|Plant at (11.074, −5.758)|Move to (17.95, 1.20), so the queue has room.|
|Rink benches and scorers' tables on both long sides|Keep the south set. Delete the north set.|
|North board openings and glass-free bench fronts|Make the north boards continuous with glass, and put the glass-free fronts at the south benches.|
|33 flat box lights|Replace with 33 dome lights at the same positions.|
|Clock digits "00" and the printed face|Replace with live digits.|
|Eight identical banners|Replace with the eight in the banner table.|
|Wall `(8.403, −37.992)` with one door|Split it around a roller door to the ice service bay.|
|Eight fixed patrons, at every hour: the desk clerk, four talking and three seated|Keep their list slots. Milestone 7 hides all but the clerk while the schedule places people, and hides all eight when the building is closed.|

Do not remove `lockers` from `src/icefield.ts`, because `city-wmrc-gym.ts`, `city-wmrc-pool.ts` and `pac-rooms.ts` import it.

### Gyms and the curtain

The hardwood bay for Gyms 1 and 2 spans x −19.25 to 11.641 and z 10.367 to 48.562. Court centres are Gym 1 (−3.84, 20.16), Gym 2 (−3.84, 38.81) and Gym 3 (37.318, 25.389). These are the present values.

|Curtain part|Value|Source|
|---|---|---|
|Plane|z 29.423, x −19.15 to 11.60, which is 30.75 m wide|present housing|
|Top rail|7.05 m, below the truss chord at 7.21 m|computed from `vault()`|
|Lowered bottom edge|0.03 m|chosen, to clear the floor|
|Solid lower band|1.20 m high, black `#15171a`|130 of 770 pixels in photograph 1339 is 0.17, and 0.17 × 7.02 = 1.19|
|Upper part|black mesh, 70% open|chosen from the photograph|
|Batten|silver tube, 90 mm across, at 3.50 m|half of the drop in the photograph|
|Lettering|HOME OF THE WATERLOO WARRIORS, gold `#d9a92c`, capitals 0.45 m high, 11.0 m long, on both faces|proportions from the photograph|
|Stripe|white, 0.12 m high, edged in gold, centred 0.25 m above the bottom edge, with a crest every 3.8 m|proportions from the photograph|
|Raised bundle|bottom at 6.55 m, 0.50 m high, 0.35 m deep|chosen, clears a 6 m lob|
|Speed|0.10 m/s both ways|chosen, about 20 ft a minute|

The bottom edge travels 6.55 − 0.03 = 6.52 m, so a full move takes 65.2 s. While raising, the lower half folds to the batten first. That takes (3.50 − 0.03) / 0.10 = 34.7 s. The batten then rises with the bundle for the remaining 30.5 s.

**Position.** At each instant, use the first rule that applies:

1. If one active block, or two blocks with one owner and activity, holds both `cif-gym-1` and `cif-gym-2`, the curtain is up.
2. If either gym has an active block, the curtain is down.
3. If the building is open, the curtain is down.
4. If the building is closed, keep the last position.

Start a move 5 minutes before the block that needs it, or when the previous block ends if that is later. A room that loads during a move shows the position for that minute, not a move from the start.

**Safety.** While lowering, check the space under the bottom edge down to the floor, 0.35 m to each side of the plane. If a body or a loose object is inside, stop within 0.10 s, rise 0.60 m, wait 5 s and try again. After three failed tries, stay raised and retry at the next block start.

**Collision.** The curtain blocks bodies when its bottom edge is below 1.90 m. A body is stopped at 0.10 m from the plane and is not hurt. The curtain swings up to 0.25 m at the contact and settles in 1.2 s. A ball keeps 15% of its normal speed. Register a curtain material and set its restitution to 0.15 and friction to 0.4 against each ball material with the physics service's `surface(a, b, …)`. The builder measures the speed kept along the surface, which has no direct setting. These values are chosen. The lowered curtain has no gap at either end, so people walk between the gyms through the hallway doors.

**Moving colliders.** No door leaf or moving part exists inside CIF today. The player collides with one grid, `physics.movingDoors`, and `publish` in `src/things/door-handling/collision.ts` accepts only the parts `entrances` and `local`. Add a third part named `icefield` there, and to the merge, for the curtain, gates, roller door, shutter and studio leaf. For loose objects, register each one as a `driven` body with the physics service, as `src/things/door-handling/desk.ts` does. Perception does not read `movingDoors`, so residents see through these parts until this item adds them to its sight test.

**Key switch.** It is on a steel post at (11.54, 28.60), 1.20 m high. E starts a reach of 0.30 s. With the CIF staff key the switch turns and the motor starts 0.20 s later. Without the key it does not turn, and a dull click plays. A second use while the curtain moves stops it. A keyed position lasts until the next block starts.

### Arena

Keep the ice centre (−25.606, −38.148), the 61.126 × 25.974 m sheet, the 6.492 m corners, the 63 ribs, the board ceiling and the boards.

**The stand** is on the north side between the boards, whose outer face is at z −51.21, and the wall at z −55.49.

|Part|z from|z to|Height|
|---|---:|---:|---:|
|Rubber walkway|−51.21|−52.71|0|
|Row A seats|−52.71|−53.06|0.45 seat top|
|Row B footwell|−53.06|−53.47|0.30|
|Row B seats|−53.47|−53.82|0.75|
|Row C footwell|−53.82|−54.23|0.60|
|Row C seats|−54.23|−54.58|1.05|
|Standing deck|−54.58|−55.38|1.05|

The row pitch is 0.76 m. The total length is 49.40 m, from x −50.31 to −0.91. The wall there runs straight from x −52.86 to 1.70, so the stand fits. The heights and pitch are chosen to match the photograph within the 4.28 m that exists. The ceiling is lowest above the back of the deck. `iceCeiling` gives 4.36 m at z −55.20, which leaves 4.36 − 1.05 = 3.31 m.

Seats are 0.457 m wide (18 in, chosen). Rows A and B have 98 seats each and four aisles of 1.15 m: 98 × 0.457 + 4 × 1.15 = 49.39 m. Row C has 107 seats and no aisles: 107 × 0.457 = 48.90 m, centred. The total is 98 + 98 + 107 = 303.

Number seats from the east end. In rows A and B the blocks hold 15, 15, 23, 22 and 23 seats, which puts an aisle beside seat 30 as in the photograph. The aisle centres are x −8.34, −16.35, −28.01 and −39.21. Each aisle has steps of 0.15 m. The first step block stands 0.30 m into the walkway. Seven risers of 0.150 m at each end lead to the standing deck. The player controller steps up at most 0.20 m. The row footwells are 0.41 m deep, too narrow for the 0.30 m body radius to walk along. Sitting reaches 1.77 m, so the player can sit only near an aisle or in row A. Use `room.decks` for the raised floors, and `room.row` and `room.seat` for seats. The walkway keeps 1.20 m clear beside a step block.

Every seat has a white number plate, 45 × 30 mm. The first seat of each block in rows A and B also has its row letter. Black vinyl closes both ends. Notch the deck 0.02 m around the 17 wall ribs behind it.

**Standing places** make up 680 − 303 = 377:

|Zone|Places|Arithmetic|
|---|---:|---|
|Standing deck|109|49.4 / 0.45, rounded down|
|West end|96|32 across × 3 deep, 0.50 × 0.60 m each|
|East end, both sides of the gate|66|2 × 11 × 3|
|South wall, x −50 to 0|106|50 / 0.47, rounded down|

Leave 1.40 m clear along the east wall and 2.40 m clear along the south strip.

**Gates.** All four openings have working gates. Leaves have the same white board, gold kick strip and blue cap as the boards.

|Gate|Room position|Width|Use|
|---|---|---:|---|
|`home`|(−38.05, −25.16)|1.81|players, hinged outward|
|`visitor`|(−13.16, −25.16)|1.81|players, hinged outward|
|`service-a`, `service-b`|(4.96, −38.15)|2 × 2.07|double leaf to the bay|

A player gate swings 90° in 0.80 s and a service leaf swings 100° in 2.0 s, both chosen. E at a gate uses the hand reach of `door-handling`. That item has no CIF leaves today, so register each gate as a new leaf with its own width, swing and time. During a varsity hold only players, officials and staff may open one. At other times anyone may. A gate that meets a body stops at contact and reopens.
**Ice service bay.** Split the east wall for a steel roller door 3.50 m wide and 3.00 m high, centred at (8.403, −38.15). Move the existing 1.55 m door to z −43.00. The bay behind it has a clear space of 8.0 × 4.0 m at (12.6, −38.15), from x 8.6 to 16.6 inside the building outline, a floor drain and a hose reel. The door takes 12 s to open or close, which is chosen. The machine belongs to `ice-resurfacers`.

**Lights.** The 33 domes are grey spun metal, 0.56 m across and 0.40 m deep, on 12 mm rods, with their lower rims at the present heights. The colour is 4,000 K. They are at full during a block, at 35% while the building is open without a block, and off when it is closed, except for 4 night lights at 10%. The levels are chosen. Today a room has one baked light map and no dimming by group. Milestone 3 adds a gain for the arena zone and a separate source for the night lights. Perception reads the baked map, so apply the same gain to its light value.

**Clocks.** The two clocks stay at the present positions. Each has a black face, gold fixed text COLUMBIA ICEFIELD ARENA, the words HOME and VISITOR, and red `#ff3a1d` digits.

|State|What the clock shows|
|---|---|
|Closed|dark|
|Open, no block|local time as HH:MM|
|Recreation or practice|time left in the block, from 90:00 or less|
|Intramural game|50:00 at the slot start, down to 0:00|
|Varsity period|time left in the period, the period number and the score|
|Varsity break|time to the next period|

For varsity hockey, `simulated-local-sports-results` decides the score, period and end. Its regulation script gives a 38 minute period and a 17 minute break, so period k starts at (k − 1) × 55 minutes and regulation ends at 148 minutes. During a period the clock shows `ceil(1200 − elapsedSeconds / 1.9)`. At 0 s it shows 20:00 and at 2,280 s it shows 0:00. Without that item, use this formula and leave the score dark.

**Ice surface.** Keep `wear` from 0 to 1. It rises by the skater-minutes since the last resurfacing divided by 1,200, up to 1. One intramural game of 24 people for 50 minutes gives 24 × 50 / 1200 = 1.0. Surface roughness is 0.08 + 0.27 × wear, so it runs from 0.08 to 0.35. Skate marks fade in with wear. After resurfacing, the wet sheen lasts 180 s. The values are chosen.

When the schedule emits `ice.clear`, ask `ice-resurfacers` for a run. If no provider answers within 10 s, use the fallback: open the service gates and roller door, keep people off for 10 minutes, set `wear` to 0, close the doors, and record `fallback:true`. Do not draw a machine. The schedule does not emit `ice.clear` between varsity periods, so this item makes the same request when its match clock enters a break.

From 1 May to 24 August there is no ice. Show a dry grey concrete slab, open player gates, no goals and no ice lines.

**Other fittings.** Netting hangs from 2.70 to 6.00 m above the end boards and both corner curves. A cluster of four black speakers hangs over centre ice with its bottom at 8.20 m. Two orange-red heaters, 1.2 × 0.35 × 0.30 m, hang at (−34.1, −54.0) and (−17.1, −54.0) with their undersides at 4.20 m. Yellow double doors stand in the northwest and northeast corner walls at their midpoints. They are locked and have no exit sign, because the building data has no exit there.

The banners keep their present places near z −27.9, about 7.67 m up, and face north.

|Banner, west to east|Colour|Text|
|---|---|---|
|1|white|NATIONAL CHAMPIONS 1973-74|
|2|white|ONTARIO CHAMPIONS FIGURE SKATING 1985-86|
|3|white|ONTARIO CHAMPIONS HOCKEY 1995-96|
|4|white|WEST DIVISION CHAMPIONS 1995-96|
|5|black|5|
|6|black|10|
|7|black|12|
|8|white|WEST DIVISION CHAMPIONS 2012-13|

The black banners leave off the honoured players' names, because they are real people.

### Studio

The studio occupies the present block, x 15.78 to 27.43 and z 42.07 to 54.27 inside the walls: 11.65 × 12.20 m, or 142.1 m². The ceiling is 3.297 m. The walls are real and the only door is in the west wall at (15.707, 48.172), 1.55 m wide.

- The floor is pale maple with a 6 mm expansion gap at the walls.
- Six mirrors, each 1.80 × 2.13 m, cover 10.80 m of the east wall, with bottoms at 0.20 m.
- A barre 9.0 m long runs along the north wall at 1.05 m.
- A wall cabinet with a speaker stands at (16.10, 53.60). Thirty rolled mats lie on a rack at (16.10, 43.20).
- There are 30 class places in five rows of six, with 1.90 m between places and 2.00 m between rows. That needs 11.4 m of the 12.20 m width and 10.0 m of the 11.65 m depth. The instructor stands in the remaining 1.65 m by the mirror.

The outside wall is blank brick, so there is no window. The fittings are chosen.

### Warriors Fuel

The position is inferred. It uses the north part of the present office block because that part faces the lobby. The unit runs from x 3.64 to 10.13 and z −5.24 to 0.00. The remaining office block is centred at (6.882, 1.52), 6.49 × 2.90 m, with its door at (10.15, 1.52).

- The opening in the east face runs from z −4.74 to −0.50, 4.24 m wide, and from 0.95 to 2.45 m high.
- The counter is 3.34 m long, from z −4.74 to −1.40. A 0.90 m flap closes the rest.
- Customers order at (10.85, −4.10) and collect at (10.85, −1.90).
- At most five people stand in the queue, 0.70 m apart going north, so the last stands at z −6.90 and the washroom door at z −8.01 stays clear. Others leave after seeing five in line.
- Behind the counter are an espresso machine, a filter brewer, two blenders, a pastry case, a bagel toaster, a two-door fridge, a sink and one till.
- The sign reads WARRIORS FUEL in gold on black and is 2.40 × 0.40 m. A two-panel menu board hangs behind the counter.

|Item|Price before tax|Preparation|
|---|---:|---:|
|Filter coffee|$3.00|20 s|
|Latte|$4.75|60 s|
|Hot tea|$2.50|25 s|
|Hot chocolate|$3.75|50 s|
|Mango, berry or taro smoothie|$7.25|75 s|
|Bagel with cream cheese|$4.25|60 s|
|Breakfast bagel|$6.50|90 s|
|Muffin|$3.25|10 s|
|Protein bar|$3.75|5 s|
|Banana|$1.25|5 s|
|Yogurt cup|$4.50|5 s|
|Water|$2.25|5 s|
|Sports drink|$3.25|5 s|

The coffee is `coffee-1` in `src/things/food-and-drink-items/catalogue.ts`. The other prices and all times are chosen for a small campus counter. The berry smoothie, bagel with cream cheese, breakfast bagel, banana and yogurt cup are not in that catalogue, so Milestone 5 adds them. It also registers this menu with the economy's `registerPrices(seller, rows)`. The item owner decides effects. Tax is the economy's. Buying is instant today, so preparation time, the queue and the worker's service are new work here. The worker sets the finished item on the counter at the pick-up point, and the player takes it.

It opens Monday to Friday 07:00–12:00 and 15:00–21:30, and never outside the building's hours. It is closed on weekends, on university holidays and from 14 December to 5 January. Ordinary hours resume on 6 January, still limited by the building's hours. In the week before classes the building opens at 15:00 on weekdays, so morning service returns on Monday 11 January 2027. The shutter takes 8 s. The last order is accepted at closing time, orders already paid for are finished, and then the shutter closes.

One worker is on duty, and two from 07:30 to 10:00, chosen for the morning rush. Between 15:00 and 21:30 arrivals average 12 an hour, plus 1 person for every 20 people in the building in the hour before a varsity game. With 85 fans expected that adds 4.

### Equipment desk

The desk stays at (12.184, 4.573). Its rack stands behind it against the office wall, from x 6.60 to 10.00 at z 3.00 to 3.45, and is 1.90 m high.

|Item|Stock|Charge|Replacement|
|---|---:|---|---:|
|Basketball|12|free|$45|
|Volleyball|8|free|$45|
|Soccer ball|6|free|$35|
|Pinnie, 12 gold and 12 black|24|free|$12|
|Badminton or squash racquet|16|$4 a day|$60|
|Badminton birdie|20|sold, $2|none|
|Squash ball|10|sold, $5|none|
|Day lock|20|$2 a day|$12|
|Towel|60|$1 a day, or $10 a term|$10|

The charges are from the loans page. The page's $60 for a squash racquet is used as its replacement price. Stock and the other replacement prices are chosen. The desk has no skates, helmets or hockey sticks.

**One loan, from the press.** Times are chosen.

1. E at 0 s, within 2.4 m of the clerk and facing them, opens the ordinary conversation. It offers choices only, with no typed request. Milestone 6 adds the desk's items as choices in `talk()` in `src/connections.ts`, beside `devices.conversation(r, choices)`. A clerk whose trust is below 0 still offers no service.
2. The clerk checks the building hours, `canEnter`, stock, the unpaid list and the limit of three items a person. A refusal is spoken and changes nothing.
3. The player presents the WatCard. The card is only a model and a door pass today, with no account or balance. Until `watcard` exists it only identifies the player, and paid items use another payment.
4. The clerk walks 3.50 m to (8.3, 3.95), takes the item at 2.5 s after acceptance and sets it on the desk top at 5.0 s. This uses 1.4 m/s and an arm's reach of 0.5 m. The desk keeps the player about 1.8 m from the clerk, beyond the 1.12 m limit for a direct hand-over.
5. The player's hand touches the item 0.30 s later, at 5.3 s. The custody move and the loan are then saved together, as one inventory `loan` change with the university as actor, the player as recipient and the due minute as `end`. Ownership stays with the university. Before that contact, walking more than 2.0 m from where the request was accepted cancels everything and refunds the charge.

A crowd patron is a still copy of its list row today, so the walking clerk is new work. Keep its numeric patron ID, because only residents in `crowd.selected` can be spoken to.

To return an item, the player puts it on the desk top. The loan ends when the desk takes it, and the clerk then carries it to the rack. A different ball does not close the loan.

An item is due when the building closes on the day it was borrowed. For a loan made after midnight, that is the closing at 00:30. At the due time an unreturned item becomes `overdue`, and its replacement price is owed as an invoice from the university, settled with the economy's `pay`. Paying it or returning the undamaged item clears the block.

Taking an item from the rack without a loan is theft from the university. The present theft code, `buy()`, covers only food products. Milestone 6 calls `city.perception.prepare('purchase')` as the hand moves, then `state.incident('Shoplifting', fine, evidence())`, with a fine of twice the replacement price. A witness must see both the hand action and the player's face. In this light (0.51) that works to about 5.1 m, within 55° of where the witness looks and 60° of where the player faces. A player facing the rack faces a wall, so nobody can identify them. Gossip carries only the station shove story, not this theft.

Without a clerk the desk lends nothing, but the rack can be reached.

### People

`warriors-athletics-schedule` decides how many people are present and who they are. This item decides only where they stand or sit.

|Space|Anchors|
|---|---|
|Each of Gyms 1, 2 and 3|30 on the floor, 6 beside it|
|Arena|40 on the ice, 22 on two benches, 6 officials and table staff, 303 seats, 377 standing, 8 for the band in the northeast corner|
|Studio|30 and one instructor|
|Fitness centre|the stations of `gym-equipment`, at most 100 people, and 15 waiting places by its door|
|Lobby|12 standing and 4 seated|

The band uses eight of the 66 east-end standing places, so it does not raise the capacity.

For f fans, `standing = max(round(0.2 × f), f − 303)` and `seated = f − standing`. At 85 the result is 17 standing and 68 seated. At 398 it is 95 and 303, because f − 303 = 95 exceeds 80. At 680 it is 377 and 303. The 20% is chosen.

Give each fan a fixed place for the match. Sort places by the seed of the block ID and place ID, with a 60% bias toward seats within 12 m of centre ice. A fan keeps that place when others arrive or leave, and walks in and out by the arena door.

Until the sport items exist, players in a block use simple movement. On a court they jog between free floor anchors at 2.6 m/s and pause for 2 to 5 s. On ice they skate along oval lanes at 5 m/s if `ice-skating` provides the motion, and otherwise stand at the boards. Nobody scores through this fallback.

The game draws at most 43 people today, or 26 on a phone. Send every anchored person to `crowd-rendering` when it exists. Until then, fill the present limit with the nearest people first and report the rest as `undrawn`. Never use a flat card.

## States and edge cases

**Hours.** The building's hours come from `hours('CIF', date)`. The doors belong to `building-access-hours`. At closing, lights drop, the shutter closes and the desk clerk leaves after the last person. A player still inside is asked to leave, and the exits always open from inside.

**Closed days.** From 24 December to 3 January no block is active. The arena is dark except for the night lights, all anchors are empty and all eight fixed patrons are hidden. They stand there on closed days today.

**Overlaps.** The schedule settles two bookings for one space. When the results item reports a real end, pass it to the schedule, whose fan counts and following block then move. This item never edits either.

**Overrun.** A varsity game that runs past its hold keeps the ice. The next block waits for `ice.clear`.

**A match is cancelled.** The clock returns to the open state, the queue forecast drops, and seated fans leave over the schedule's 20 minutes.

**Weather.** Weather does not change the interior, except for wet entry mats from the owners of rain and snow. The arena air is 6 °C with ice and the lobby is 20 °C, both chosen. No public call was found in `temperature-and-comfort` that sets a room's temperature, so agree one with its owner first.

**Power failure.** The curtain, roller door, clocks, lights and shutter stop where they are. Exit signs and the four night lights stay on. The gates still open by hand. When power returns, each device compares its position with the schedule and moves if needed. A half-lowered curtain first rises to clear the space.

**Reload.** Save the keyed curtain position and its expiry, gate states, ice wear and last resurfacing, loans and overdue items, rack stock and paid orders. Do not save clocks, lights, people or scheduled positions, because they are computed from the time. Use the feature's own `version`, `accepts` and `save()` in `thing.ts`, and call `ctx.checkpoint()` after each change. Rebuild rack stock and loose loaned items from the save when the room loads. A saved loan whose item no longer exists becomes overdue.

**Skipping time.** Work out the final state at the new time without replaying moves. Complete resurfacing and paid orders that end within the skip. Mark loans overdue if the skip passes closing. Join skips through the game clock's `participate(owner, …)`. A participant that throws makes the whole skip fail, so refuse bad data in `validate`.

**Leaving the building.** A moving curtain or door is stored as start time and direction, and its position is computed on return. Loose equipment stays where physics left it.

**Loading fails.** Each of the seven parts (curtain, stand, rink fittings, studio, Fuel, desk and displays) loads on its own and catches its own errors. An error that escapes the feature's `setup` stops every feature and the map, so none may escape. If a model fails, draw the plain mesh version built from the same dimensions with the same collision, log one warning, and retry when the room next loads. Never bring back the deleted block, because its collision would close a real room.

**Late results.** Every load has a generation number. If the room is left and entered again, results from the earlier generation are discarded, their GPU memory is freed, and they add no collision. One feature cannot be stopped or started alone, so register every listener, part and collider with `onCleanup`. Stopping the whole host then removes them, and starting it again gives one of each. An error in `update` releases this feature and those that depend on it until the page reloads.

**Someone is inside a changed wall.** If a save places the player inside the old north benches, the stand or the Fuel counter, move the player to the nearest free floor on the same side of the wall.

**Damage.** Board glass that breaks leaves an opening that pucks and bodies can cross. A torn curtain panel no longer blocks bodies there, and a damaged motor leaves the curtain where it is. A broken clock goes dark. A damaged gate stays open. In `damage-model`, 20 points breaks a `glass` part, 50 breaks an `upholstery` part and 100 breaks a `plastic` part, so give the panes, curtain panels and clocks those profiles. Today the boards and glass of a side are one collider 2.698 m high. Split it so that each pane is its own part, with a key the room does not already use. A repair is `beginRepair`, `advanceRepair` with `phase:'working'`, then `finishRepair`, all by one producer authorised by the part's owner.

**Fire or evacuation.** The alarm owner starts and ends this. Blocks pause, a powered curtain rises, and people walk to the nearest exit.

## Interfaces

Put runtime code in `src/things/columbia-icefield/`, sources and tools in `tools/things/columbia-icefield/` and exports in `public/assets/things/columbia-icefield/`. Dimensions live in one `plan.ts` that both the game and the Node tests read. `src/icefield.ts` and `src/rink.ts` keep building the room and call the new functions. The feature host loads `thing.ts`. Also edit `src/main.ts` (the `walk.icefieldQA` getter), `src/connections.ts` (desk choices) and `src/things/door-handling/collision.ts` (the moving part).

### Provided

```ts
type Space='cif-gym-1'|'cif-gym-2'|'cif-gym-3'|'cif-arena'|'cif-fitness'|'cif-studio'
interface ColumbiaIcefield {
  anchors(space:Space,use?:'player'|'official'|'fan'|'waiting'|'staff'):readonly Anchor[]
  place(space:Space,person:string,at:number):Anchor|undefined
  divider:{read():Divider,request(to:'up'|'down'|'stop',actor:string):Result}
  gates:{read(id:string):Gate,request(id:string,open:boolean,actor:string):Result}
  ice:{read():Ice,provide(resurfacer:Resurfacer):()=>void,mark(skaterMinutes:number):void}
  clock:{read():Clock,provide(source:ClockSource):()=>void}
  desk:{stock():Stock,borrow(request:Loan):Result,giveBack(serial:string,actor:string):Result,loans(actor:string):Loan[]}
  fuel:{read():Shop,open(at:number):boolean}
  subscribe(listener:(event:IcefieldEvent)=>void):()=>void
}
```

An anchor has an ID, a room position, a height, a heading and a kind. IDs do not change between versions: `cif-arena/seat/A/30` is seat 30 of row A.

Events are `divider.moving`, `divider.stopped`, `divider.obstructed`, `gate.changed`, `ice.state`, `clock.state`, `loan.made`, `loan.returned`, `loan.overdue`, `fuel.opened`, `fuel.closed` and `part.ready`. Each has an instant, a serial number and the affected ID. Listeners run in the update after the save, so a slow one cannot delay a commit. One that throws is logged and does not stop the others. An unknown gate, space or item ID returns a refusal with a reason, never a silent success.

### Hooks for later items

|Item|What it gets|
|---|---|
|`sport-shinny-hockey`, `sport-broomball`, `sport-public-skating`|ice state, gates, removable goals, 40 ice anchors, `clock.provide`|
|`ice-skating`|the ice outline and `wear`. It decides grip and motion.|
|`ice-resurfacers`, `job-hockey-rink-attendant`|`ice.provide`, service gates, roller door, bay position, goal positions, board parts|
|`sport-intramurals`|gym anchors, divider state and clock|
|`sport-watch-warriors-hockey`, `spectators-and-audiences`|stable seats, standing places, band places and clock state|
|`amateur-athletes-and-teams`|two benches of 11 and their gates|
|`watcard`|the desk's card reader and the Fuel till|
|`uw-food-services-outlets`|the Fuel layout, till, hours and menu slots. It takes over the menu, staff and prices when built, keeping the item IDs.|
|`improvised-melee-weapons`|six stick sockets behind each south bench, filled only during a hockey block|
|`feridun-hamdullahpur-field-house`|the unchanged link opening. It owns everything west of it.|

### Used

|Dependency|Use|Until it is built|
|---|---|---|
|`warriors-athletics-schedule`|`active`, `next`, `hours`, `open`, `count`, `people`, `fixture`, `canEnter`, `subscribe`|A read-only adapter in this item copies the six spaces' weekly windows and hours from that spec. It reads fixtures from `events-calendar`, which holds every CIF game today, through `list(from, until, {category:'sports'})`. Remove it when the service exists.|
|`campus-building-registry`|`local(id)` for the CIF place record. The room frame comes from `Room.world` and `Room.toRoom`.|already present|
|`room-plates`|`attachFloor(room, inventory, signal)`. It accepts only reviewed opening lists and throws on others.|keep the present captions until that item has a reviewed CIF list|
|`academic-corridor-kit`|one trophy case at (5.72, −14.20) facing east, up to 3.6 m wide, two bottle fountains, and one four-stream sorting station at (17.9, −4.4)|keep the present bins and leave the other bays empty|
|`level-of-detail`|`registerPart`, with a proof on level 0 and a unique key, and `prepareViews`. `registerOpening` is for floors seen from outside, so it is not used here.|already present|
|`damage-model`|`registerPart`, `bindOwner`, `subscribe`, `beginRepair`, `advanceRepair`, `finishRepair`. Its listeners run during the commit, so only queue work in them.|already present|
|`door-handling`, `physics-and-ragdoll`, `perception`|gate leaves, driven bodies, ball surfaces and theft witnesses|already present, extended as described above|
|`tickets-and-venue-entry`|owns the gate line at the ARENA opening and its worker|no ticket check|
|`simulated-local-sports-results`|`result(id, at)`|the clock formula above|
|`food-and-drink-items`, `inventory-and-ownership`, `economy`|goods, custody and payments. Each inventory request carries the current revisions, read just before it, never a stored copy.|already present|
|`vending-and-self-checkout-screens`|owns the two machines at (11.16, −11.21) and (11.17, −9.98)|present machines stay|

Neither the schedule's borrowing rule nor the ticket line stops a person leaving.

### Existing callers and tests

`icefield` is called by `src/interiors.ts`, and `iceFacade` by `src/buildings.ts`. `arena` and `arenaRoof` are called only by `src/icefield.ts`. Keep their signatures. `icefieldCanopy` and `icefieldSite` do not change.

`tests/playing.test.mjs` walks from the ice through the opening at x −13.21 and on to the Field House. It also requires every navigation target to be connected. `tests/west-icefield.test.mjs` walks through all six entrances. Both pass today and must keep passing unchanged. Moving gate leaves, the curtain and the roller door are live colliders, so they are not part of the static room that these tests build. The static stand, counter and studio walls are.

Patron IDs follow list order. `tickets-and-venue-entry` appends its worker at the end. This item adds no entry before the present ones and hides the fixed patrons through `encounters.unavailable`. That is one function slot, already set by `src/things/damage-model/population.ts`. Require `damage-model`, wrap its function so that both rules apply, and put it back on cleanup. The crowd's guest list for extra people does not exist today. Until it does, append the Fuel worker to the end of the patron list and find both workers by tag, not by position.

The printed face `Icefield clock` in `tools/warriors.mjs` loses its fixed digits. Remove the unused texture only after the live clock ships.

## Coverage

There is one Columbia Icefield, on north campus, at building 43250639 in `public/assets/campus.json`. It has no variants and nothing in Kitchener.

|Part|Count|
|---|---:|
|Gyms|3|
|Arena seats and standing places|303 and 377|
|Rink gate leaves|4|
|Dome lights|33|
|Clocks|2|
|Banners|8|
|Divider curtain, studio, Warriors Fuel, equipment desk, service bay, Field House link|1 each|

The fitness centre's 64 pieces are counted in `gym-equipment`. The exterior, six entrances, canopy and link opening already exist and are part of the final check. The five fields outside belong to `north-campus-playing-fields`.

The stand's dimensions are for this wall only. Other arenas may reuse the gate, clock and dome light functions with their own dimensions.

## Art direction

**Silhouette.** The arena is an upturned wooden hull over a long black stand. The gyms are pale brick and maple under white trusses.

**Materials.** Use the material library. Ribs are glue-laminated wood, warm brown with satin varnish. The ceiling is rough board. Seats are moulded black plastic with a fine grain. Stand decks are galvanised steel with a grey non-slip coating. The walkway is black rubber with pale flecks. The curtain is matt vinyl below and woven mesh above. Studio mirrors use one `Reflector`, as `src/eng-court.ts` does. It draws the room again, so run it only while a mirror is in view. If it breaks the budget, use the room's environment map with roughness 0.02.

**Wear.** Boards have puck marks up to 0.6 m high, denser near the goals, and a scuffed kick strip. Row A is worn at the aisles and the desk at its middle. The Fuel counter is new. No surface tile may repeat visibly within 6 m.

**Text.** Text is printed on its object in our own lettering, not a copied logo. The crest is the one already in the game. At most ten board panels carry an advertisement, for invented businesses.

**Light.** The arena is cool and bright over the ice and dimmer over the stand. The lobby is warmer. When the lights change level, fade over 1.5 s.

**Budgets for what this item adds**, chosen and not measured:

|Part|Triangles, full detail|
|---|---:|
|303 seats × 44|13,332|
|Stand frame, decks and steps|4,000|
|33 lights × 96|3,168|
|Gates, netting, speakers, heaters, clocks and banners|5,500|
|Curtain|3,000|
|Studio|5,000|
|Warriors Fuel|14,000|
|Desk stock, 50 visible pieces × 160|8,000|
|Service bay|2,000|
|**Total**|**58,000**|

The largest view is the arena: 13,332 + 4,000 + 3,168 + 5,500 = 26,000 triangles. The total of 58,000 is below the default allowance of 100,000. On a phone it is at most 30,000, below 50,000. People and other items' equipment are not included.

Use at most 24 added draw calls on a laptop and 14 on a phone. Added time per frame is at most 1.0 ms on a laptop and 2.0 ms on a phone. These limits are chosen too. The builder first records frame time, draw calls and memory in the present room, and measures the mirrors' second draw alone. Register the cost with `performance-budget`'s `registerCost`. Its `limits` call throws outside a budget session, so do not call it in normal play.

**Textures.** Use KTX2, transcoded to ASTC 4 × 4 or BC7 at 8 bits a pixel. One 2048 × 2048 colour atlas is 4.00 MB, or 5.33 MB with mipmaps. One 1024 × 1024 normal map and one 1024 × 1024 roughness map are 1.33 MB each. The total is 8.0 MB. On a phone, use 1024 colour and 512 for the others: 1.33 + 0.33 + 0.33 = 2.0 MB.

The colour atlas rows are 2048 pixels wide: curtain text 112 high (186 pixels a metre), eight banners 490, digits and row letters 64, menu and Fuel sign 640. They add to 1,306, below 2,048.

**Distance.** The full detail is used while an edge that would be lost is larger than the limit in `level-of-detail`. Seats may lose their contour grooves, but not the row outline, plates or gaps. Mesh becomes a transparent surface with the same coverage. The gyms seen through the lobby glass, and the arena seen through its screen, are parts of the same loaded room. Prepare those views with `prepareViews(views, signal)` and wait for `ready` before the glass comes into view.

**Reference beside it.** Render the stand beside the bench from `art-reference-set`, at the same scale and light. Until that set is approved, label the picture "candidate".

## Milestones

```json
[
  {"title":"Join and divide the two gyms with a working curtain","goal":"Plan data, named test controls and the lettered curtain replace the fixed housing. It follows the bookings, stops for people, blocks balls and bodies, and leaves every existing walking test passing."},
  {"title":"Build the arena stand and refit the rink","goal":"The north side has the 303-seat stand with standing room, the boards and south benches are corrected, and the dome lights, netting, speakers, heaters, doors and eight banners are in place."},
  {"title":"Run the rink with gates, clocks and ice state","goal":"Four gate leaves and the service door work, both clocks follow the match or booking, and the ice wears, is resurfaced between sessions and disappears in summer."},
  {"title":"Open the fitness studio","goal":"The solid block becomes a real room with a door, mirrors, wood floor and 30 class places, connected to the gym hallway."},
  {"title":"Open Warriors Fuel","goal":"The lobby counter sells its menu during the published hours, forms a queue that keeps the hall clear, and closes behind a shutter."},
  {"title":"Lend equipment at the desk","goal":"The player can borrow, buy, return, lose or steal desk items, and unpaid items block the next loan across a reload."},
  {"title":"Fill the building from the athletics schedule","goal":"Every scheduled player and fan has a stable place, so varsity hockey and three intramural leagues fill the building on the same October night and it is empty on a holiday."},
  {"title":"Finish the whole building, its damage and its detail","goal":"Parts break and repair separately, survive failed loads and reloads, connect to the Field House, match at reduced detail and stay within the performance budget."}
]
```

## Acceptance checks

**No check here has been run in the game.** Poses and expected numbers were computed from the room code and the rules above. Before the first run, move any blocked pose the shortest distance that clears it and record it.

**Shared setup.** Milestone 1 delivers the capture adapter `columbia-icefield` and `walk.icefieldQA`, available only on loopback with `?qa`. Run cases on Ralph with `node tools/things/capture-harness/run.mjs record SPEC --case ID --out DIR`. The command reads fenced `capture` blocks or a `.json` file. None exist yet, so each milestone writes its own. Use a fresh page, 960 × 540 pixels, scale 1, sky Clear, no precipitation, `seed` 12345 and empty storage. Wide cameras use the 56° lens. The player camera keeps its own. `when` sets the date and time with its Toronto offset, in whole minutes, so reach a time with seconds by stepping. Load CIF level 1 and wait for `columbia-icefield/ready`.

A chosen minute holds the game clock still. Checks 2, 8, 9, 14, 16, 17, 19 and 20 need it to run or move, so the adapter calls `walk.clockQA.unpin()` and `live()`. Replacing `Date.now` alone changes neither the date nor the clock.

The adapter's `prepare` can set the active blocks and counts, match state, curtain position, gate states, ice wear, power, stock, wallet, keys, loose balls, resident positions and load failures. It freezes other residents and stops random events. Later milestones add their own controls. Unless a check says otherwise, use the schedule's data for its time. A time in seconds counts from the first tick after setup. An event may be one tick late (17 ms).

Positions are metres east and south. Yaw 0 looks north, positive yaw turns west and positive pitch looks down. The player stands on the floor at 17.005 m, within 0.05 m. The player camera is the ordinary chase camera. The wide camera is fixed and does not follow the player.

|Pose|Player: east, south, yaw, pitch|Wide camera: east, up, south, yaw, pitch|
|---|---|---|
|G, Gym 2 facing the curtain|−511.369, −566.324, 0.4546, 0.05|−520.351, 20.180, −552.362, −0.3023, 0.0484|
|A, on the ice facing the stand|−549.373, −622.658, 0.9147, 0.05|−533.941, 20.180, −626.860, 1.3083, 0.0429|
|N, stand walkway facing west|−558.516, −644.123, 1.9968, 0.05|−560.071, 20.180, −616.317, 0.4546, 0.0753|
|B, east walkway facing the bay|−535.811, −640.024, −1.1162, 0.05|−548.904, 19.980, −629.009, −0.8945, 0.0794|
|S, studio facing the mirror|−488.207, −567.211, −1.1162, 0.05|−491.642, 19.580, −571.735, −1.9425, 0.1315|
|L, lobby facing Warriors Fuel|−512.029, −611.858, 1.9852, 0.05|−510.659, 19.580, −614.976, 2.6017, 0.1457|
|D, equipment desk|−510.800, −604.333, 2.2412, 0.10|−510.716, 19.480, −608.715, 2.4890, 0.2066|
|K, Field House link|−524.086, −594.167, 2.0254, 0.05|−517.949, 19.680, −595.275, 1.9961, 0.0258|
|R, the eight banners|none|−569.945, 20.200, −636.535, −2.687, −0.20|

1. **Milestone 1, player view.** Pose G, `when` 2026-10-29T21:10:00-04:00, curtain forced up, then `divider.request('down','test')` at 1 s. The bottom edge is at 6.55 m at 1 s and at 0.03 m at 1 + 65.2 = 66.2 s, within 0.1 s. At 31 s it is at 6.55 − 3.0 = 3.55 m, within 0.02 m. The gold lettering is readable and correct from this side, and nothing remains of the old housing.

2. **Milestone 1, wide view.** Wide camera G. Force one block that holds both gyms, from 21:20 to 21:25, with no earlier block. Step to 21:15:00. The curtain starts to rise and stops at 21:16:05.2 with its bundle between 6.55 and 7.05 m. Both courts are visible as one floor. Then force separate blocks at 21:30 and step to 21:26:06. The curtain started at 21:25 and is down.

3. **Milestone 1, edge case.** Pose G with the curtain lowering from 6.55 m at 0 s. Place a frozen resident on the plane at room (−3.8, 29.42). The curtain stops within 0.10 s of the start, rises to its limit, waits 5 s and tries again. After three tries it stays up and one `divider.obstructed` event exists for each try. The resident takes no damage. Remove the resident and force the curtain down. The game has no loose basketball, so the adapter registers a rubber sphere through `registerBody` and sends it at 8.0 m/s straight at the curtain. It returns at 1.2 m/s, within 0.1. Hold W for 5 s. The player stops 0.10 m from the plane, within 0.03 m. Press E at the switch without the key. The curtain does not move.

4. **Milestone 1, existing routes.** Run `node --test tests/playing.test.mjs tests/west-icefield.test.mjs tests/rooms.test.mjs`. All 10 tests pass on today's code, and must still pass without changes to the files. Repeat after Milestones 2, 4 and 5, because each changes static walls.

5. **Milestone 2, player view.** Pose N at 12:00 on 29 October, with no people. The three black rows are on the right, the boards and glass on the left, and ribs rise through the deck. As in the 2016 photograph, row C crosses the aisles without a gap and an aisle is beside seat 30. Walk from pose N to the aisle at room x −16.35 and climb it to row B, then press E and sit in a seat beside the aisle. Stand up and walk back down. No upward step exceeds 0.15 m, inside the controller's 0.20 m limit.

6. **Milestone 2, wide view.** Wide camera N, and then the player camera at A. Count parts through `icefieldQA.census()`: 98 + 98 + 107 = 303 seats, 109 + 96 + 66 + 106 = 377 standing places, 33 dome lights, 8 banners and 17 ribs behind the stand. There are no players' benches on the north side and two on the south. The banners face north and do not show from N or A, so use wide camera R to read them. The eight texts match the table in order.

7. **Milestone 2, edge case.** From the west end, climb seven risers to the standing deck and walk its full length to the east end, 49.4 m, at a normal walk. The player's head never meets a rib or the ceiling. Then place a saved player at room (−31.3, −52.17), where a north bench used to be, and reload. The player stands on free floor within 1.0 m and can walk.

8. **Milestone 3, player view.** Neither clock shows from pose A, so stand at its point with yaw 1.9984 and pitch −0.09, facing the west clock 40.5 m away. Set `when` 2026-10-29T19:19:00-04:00, during women's hockey against Western, which starts at 19:00. The elapsed time is 1,140 s, so the clock shows 1200 − 1140 / 1.9 = 600 s, or 10:00, in period 1. At 19:40:00 the first break is running, period 2 starts at 19:55, and the clock shows 15:00. At 21:10:00 period 3 has run 7,800 − 6,600 = 1,200 s. The clock shows ceil(1200 − 631.58) = 569 s, or 9:29. The adapter reads both clocks' digits, and they agree.

9. **Milestone 3, wide view.** Wide camera B. Force `ice.clear` at 0 s with no resurfacer provider and `wear` 1. The service gates and roller door start to open at 10 s. The gates are open at 12 s and the door at 22 s. The way from the ice to the bay is clear and 3.50 m wide at the wall. At 610 s wear is 0 and roughness is 0.08. The gates and door then close, and `ice.read().fallback` is true. No machine is drawn.

10. **Milestone 3, edge case.** Pose B. Hold a service gate closing on a frozen resident. It stops at contact and reopens, and the resident is not moved through the glass. Cut the power with the roller door half open. It stops within 0.10 s and both clocks go dark, but E still opens a player gate. Then load 2026-07-15T12:00:00-04:00. The slab is dry, there are no goals or ice lines, and the player gates are open.

11. **Milestone 4, player view.** Start at room (14.40, 48.17), world (−490.902, −565.894), yaw −1.1162, at 12:00 on 29 October. Press E at the door and walk in to pose S. The player crosses a real doorway, stands on wood, and sees a mirrored wall ahead. Walking into each of the four walls stops the player.

12. **Milestone 4, wide view.** Wide camera S, with a forced class of 30. All 30 anchors and the instructor's anchor are inside the room, and neighbouring places are at least 1.90 m apart. Six mirrors, the barre, 30 mats and the cabinet are present. Nobody intersects a wall or another person.

13. **Milestone 4, edge case.** Place 30 people and the player inside and open the door from the hallway while a frozen resident stands in its swing. The door stops at contact. At 00:30, with the building closed and the player still inside, the studio door opens from inside.

14. **Milestone 5, player view.** Pose L at 2026-10-29T21:10:00-04:00, wallet $20.00, no queue. Walk to the order point and order one filter coffee. The worker sets it on the counter at the pick-up point 20 s after payment, within 1 s, and E takes it. The economy receipt has a subtotal of $3.00 and a total of $3.15. The player holds one paper coffee. The sign, menu and prices match the table.

15. **Milestone 5, wide view.** Wide camera L with eight residents who want to order. Five stand in line, the last at room z −4.10 − 4 × 0.70 = −6.90, and three leave. The washroom door at z −8.01 is painted on a solid block today, so check that the floor in front of it at (10.85, −8.01) stays free. A strip at least 3.0 m wide stays clear between the queue and the east sofas. The worker, blenders and pastry case are visible above the counter.

16. **Milestone 5, edge case.** Pose L on Thursday 29 October. `fuel.open` is true at 07:00 and 11:59, false at 12:00 and 14:59, true at 15:00 and 21:29, and false at 21:30. It is false all day on Saturday 31 October and on 14 December. On Friday 8 January 2027 it is false at 07:00 and true at 15:00, and on Monday 11 January it is true at 07:00. Set `when` to 21:29, step 50 s and pay for a latte. It is set on the counter at 21:30:50, within 1 s, and the shutter then closes in 8 s.

17. **Milestone 6, player view.** Pose D at 12:00 on 29 October with a valid WatCard and full stock. The clerk is 1.91 m away. Press E at 1 s and choose the basketball. The clerk takes it 2.5 s after acceptance and sets it on the desk at 5.0 s, and the player's hand touches it at 5.3 s, each within 0.1 s. Stock goes from 12 to 11, the loan is due on 30 October at 00:30, the charge is $0 and the university still owns the ball. Put it on the counter. The clerk takes it and stock returns to 12.

18. **Milestone 6, wide view.** Wide camera D. The rack shows 12 basketballs, 8 volleyballs and 6 soccer balls before the loan and one fewer basketball after it. The clerk, player and rack do not intersect. The clerk walks 3.50 m from (11.53, 5.31) to (8.3, 3.95) and back without touching anything.

19. **Milestone 6, edge case.** Start each run with a wallet of $100.00. In the first two, borrow a racquet for $4.00 before tax. In the first run walk 2.1 m away before contact. The loan is cancelled and the full amount returns. In a second run keep the racquet, step past 00:30, reload and ask for a volleyball at 12:00. The clerk refuses and names the $60 owed. Pay it. The next loan succeeds. In a third run stand at the rack's east end, room (10.30, 3.75), world (−514.090, −604.005), yaw 2.0254, facing along the rack. Place a frozen resident at room (6.30, 3.90), world (−517.618, −602.114), yaw −1.079, 4.00 m away and facing the player. Take a ball. One theft with one witness is reported and no loan exists. Repeat facing the wall behind the rack: the theft has no witness.

20. **Milestone 7, player view.** Pose A at 2026-10-29T21:10:00-04:00. The forecast is `round(90 × (0.35 + 1.30 × 0.4602)) = 85` fans, from the schedule's seed for `warriors-9536`. The planned end is 21:20, so the share is 1. Expect 17 standing and 68 seated, 40 players and the officials that `count` returns. Read 19:00, 18:30 and 21:40: 85 × 0.8 = 68, 85 × 0.2 = 17 and 0 fans. A named fan has the same seat at 20:00 and 21:10.

21. **Milestone 7, wide view.** At the same instant, use wide camera G. Gym 1 has 14 basketball players and 2 officials, from the 21:00 game. Gym 2 has 16 volleyball players and 2 officials, from the 20:30 game, whose players stay until 21:20. Gym 3 has 20 dodgeball players and 2 officials. The curtain is down. Drawn people are at most 43 when `crowd-rendering` is absent, and `undrawn` plus drawn equals the number expected in the loaded area.

22. **Milestone 7, edge case.** At 2026-12-25T12:00:00-05:00 all six spaces have 0 people, none of the eight fixed patrons shows, no block is active, both clocks are dark, and the shutter is down. Then force 398 fans, the schedule's forecast for the Laurier game on 20 November. Expect 303 seated and 95 standing with no place used twice. Force 680. Expect 303 and 377. Force 681. The service refuses the extra person and reports the space full.

23. **Milestone 8, player view.** Pose A at 12:00 on 29 October. Break one pane of board glass beside the south home gate with 20 damage points. Only that pane breaks, its frame stays, and a puck can pass. Damage one curtain panel with 50 points and one clock with 100. The clock goes dark and the other keeps time. Save, reload and find the same three parts broken. Run `beginRepair`, `advanceRepair` and `finishRepair` for each and find them whole.

24. **Milestone 8, wide view and the link.** Pose K and wide camera K. Walk from pose K to room (−65.597, 7.56), world (−580.607, −567.258), and on through the Field House opening. No loading pause, step or wall interrupts the walk, and the carpet and ceiling continue. Walk back and leave by each of the six CIF entrances.

25. **Milestone 8, failed and late loads.** Force the stand and Fuel models to fail. The plain versions appear with the same collision, one warning each, and the other parts load. Enter CIF, leave after 0.2 s, and enter again while the first load is delayed by 3 s. After 5 s there is one curtain, one stand and one set of listeners. Stop and restart the whole feature host. The counts stay at one.

26. **Milestone 8, reduced detail.** At wide cameras A, N, G and L, capture the detail chosen by the game and forced full detail at the same tick. Colour differs by at most 1 of 255 in any channel at any pixel, and object coverage is identical. Repeat through the lobby screen at (−512.029, 19.0, −611.858), yaw 0.5435, pitch 0, looking at the arena opening, and along the fast-travel arrival at the main door.

27. **Milestone 8, performance.** Use an ordinary `?qa` page, because the capture harness replaces the clock. On Ralph, at wide cameras N and L at 21:10 on 29 October, record 10 s of frames with this item's parts drawn and hidden, five pairs each. The median difference is at most 1.0 ms with the laptop profile and 2.0 ms with the phone profile. Added triangles are at most 58,000 and 30,000, added draw calls at most 24 and 14, and texture memory at most 8.0 MB and 2.0 MB. Record the view without this item first, because no baseline exists.

## Out of scope

- The timetable, fixtures, member rules and counts: `warriors-athletics-schedule`.
- Playing, leagues and scoring: the `sport-*` items and `sports-rules`. Match results: `simulated-local-sports-results`.
- Cheering, music, chants and fights: `spectators-and-audiences` and `sport-watch-warriors-hockey`.
- Skating motion: `ice-skating`. The resurfacing machine: `ice-resurfacers`. The attendant's job: `job-hockey-rink-attendant`.
- Tickets, fitness machines, vending machines, WatCard accounts, campus food outlets and the Field House: their owners in the tables above. Lockers and keys: `property-access-and-keys`.
- The interiors of dressing, team, change and staff rooms, which stay locked. The sloped red struts beside Gyms 1 and 2 in the 2015 photograph, because the present hallway roof has no space for them.
