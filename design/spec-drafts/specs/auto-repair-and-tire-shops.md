# Auto repair garages, tire shops and body shops

## Summary

Quality Auto Repair at 159 Erb Street West becomes a working painted-block garage that the player can look into, walk through and use. It has three service bays with roll-up doors and two-post hoists, tool walls, tire racks, a prep bay, a paint booth, a waiting room with coffee, and customer cars in the court. The player parks a damaged car at the intake, reads a printed quote at the counter, hands over the keys, and later pays and collects a car whose damage is really gone. Staff move the car, raise it and finish one part at a time in plain view. The same kit builds garages, tire shops, body shops, quick-lube shops, drivetrain shops, glass shops, a detailer and parts stores from data for every eligible shop recorded in Waterloo and Kitchener. Shops outside the playable map have a finished, audited plan record that is built when the map reaches them.

## References

All web pages below were read on 24 December 2026. "Extract" means that only the text of a search result was read, so the value is less certain. No gameplay footage was timed, because the computer used cannot play video, so no timing below is measured from a game.

- OpenStreetMap through the Overpass service, https://overpass-api.de/api/interpreter, data times 2026-12-24T10:16:49Z for Waterloo (relation 2062154) and 2026-12-24T10:17:50Z for Kitchener (relation 2062153). It gives 30 and 82 matching records. Use it for shop locations, names and footprints.
- OpenStreetMap tag description, https://wiki.openstreetmap.org/wiki/Key:shop. It defines `car_repair`, `tyres` and `car_parts`.
- Quality Auto Repair's own site, https://kwqualityrepair.ca/. It gives the address, hours of Monday to Saturday 8:30 to 18:00, closed Sunday, and mechanical, dent, panel and paint work. Its photos show a repair bay, a car on a lift, a dent tool and a paint gun. It gives no bay count and no plan.
- A directory entry, https://quality-auto-repair-and-collision.wheree.com/, gives different hours. The shop's own site wins.
- Rotary SPOA10-AV two-post lift data, https://rotarysolutions.com/product/spoa10-av/. Take 2.070 m rise in 45 s, descent in 40 s, height 3.645 m, overall width 3.486 to 3.858 m, drive-through width 2.410 m, inside of columns 2.721 m, ceiling 3.658 m and bay 3.658 by 7.315 m.
- Bay planning, https://pitstop-pro.com/blogs/the-pitstop-journal/auto-shop-layout-bay-spacing-lift-placement-floor-plan-ideas and https://autoleap.com/blog/how-high-should-your-shops-ceiling-be-for-a-car-lift/ (extracts). They give bays 3.66 to 4.27 m wide.
- Paint booths, https://jmcautomotiveequipment.com/paint-booths/ (extract). Take a crossdraft booth 6.858 m long and 4.27 m wide. The 4.37 m outside width used below adds 0.05 m for each side panel and is chosen.
- Tire racks, https://actionwp.com/product/bulk-rack/tire-shelving-starter-units/ and https://jbequipment.ca/product/tire-storage/ (extracts). Take a rack 1.219 m wide, 0.457 m deep and 2.438 m high with three levels of six tires.
- Hunter TCX70 tire changer brochure, https://www.hunter.com/globalassets/hunter/products/tire-changers/center-clamp/tcx70/documents/tc-tcx70-brochure-7450-te-05.pdf (extract). Take 2.135 m high, 1.425 m wide and 1.400 m deep.
- Coats 950 balancer, https://go2ies.com/product/coats-70x-ah-1-tire-changer-coats-950-balancer-rebuilt-with-warranty/ (extract). Take 1.448 by 1.270 m.
- Ontario labour rates, https://ratewrench.ca/mechanic-labour-rates (extract, June 2026 data). Central Ontario is $120 to $140 per hour.
- The November tire rush, https://presidentwheels.ca/tire-seasonal-swap (extract) and https://www.pressreader.com/canada/waterloo-region-record/20181117/281573766731750 (17 November 2018, extract). They support the taller tire stacks in November.
- Los Santos Customs in GTA V, https://www.gtaboom.com/los-santos-customs-eba4 and https://gta.fandom.com/wiki/Los_Santos_Customs (extracts). The player drives a damaged car in, repair is offered first, and the price depends on the damage. Take that order only.

## Player experience

From Erb Street the player sees a low, pale grey block building with a dark flat roof and a waiting room window. Beside it a worn asphalt court runs back from the street, with three wide bay doors along it and two more at the back. On a warm working day the service doors are up. The player can see a car on a hoist, a technician, red tool chests and the pegboard wall. An impact wrench rattles in short bursts and a compressor starts now and then.

The player drives a damaged car onto the painted intake rectangle, gets out and walks through the customer door. The waiting room has six chairs, a low table, a coffee pot that steams while fresh, a price board, and a window onto the bays. The service writer looks up when the player reaches the counter. Pressing E asks about the car. A printer runs, and a paper work order lands on the counter with one line for each damaged part, the total with tax, and the ready time. The same lines show on the counter screen. Pressing E again slides the keys over. Walking away declines, with no charge.

A technician then drives the car into a bay. The hoist arms swing in and the car rises. Each damaged part is visibly worked on and becomes sound at its listed time. For panel damage the car stands masked in the prep bay and then under the bright booth lights. The player can drink a free coffee and watch, or return later. The ready car is back at the intake, or in its bay if the intake is taken. The player pays at the counter and drives away in the same car with the same paint colour.

Walking to a counter and coming back later are steps that GTA V does not have. They are here because the direction page asks for real places and world actions instead of menus. Leaving the car takes two presses, one for the quote and one for the keys. Pickup takes two more, for the bill and the payment.

A good version looks like a place where people work: oil-dark floor joints, hanging hoses, gaps and outlines on the pegboard, cars at different stages. A bad version has identical empty bays, a car that snaps to the ceiling, a door that opens through a bumper, a flat picture of tools, a repair menu, or a car that turns perfect in one flash.

## Behaviour and numbers

### Site and coordinates

The first site is OpenStreetMap way 222401116. Its map record gives a floor datum of 0.58 m, a height of 3.92 m, one level, wall colour 0x9B9FA1 and roof colour 0x5C5854. The classification data only infers brick and two storeys, so the map record wins for height and levels. Painted concrete block is chosen, because the item asks for block buildings.

This spec uses a local frame in metres. The origin A is at (805.19, 973.48) in metres east and south. The axis u runs from Erb Street into the lot, and v runs west into the court.

`east = 805.19 + 0.51276u - 0.85853v`

`south = 973.48 + 0.85853u + 0.51276v`

The footprint corners in (u, v) are A (0, 0), B (17.79, 0), C (17.76, 10.46), D (26.38, 10.47), E (26.45, -11.37) and F (0.04, -11.37). The area is 390.60 m². Facing +u is yaw -2.6032, facing -u is 0.5384, facing -v is -1.0324 and facing +v is 2.1092, all in radians.

No source found documents the real interior, doors or court. The layout below is inferred, so mark every record `confidence:'inferred'`. Any later photos or plan from the owner win.

### Layout

All positions are chosen to fit the footprint, the lift data and the turning path. Walls, slabs and roof deck use the shell generator's sizes: 0.24 m exterior walls and a 0.16 m roof deck. The clear height is therefore 3.92 - 0.16 = 3.76 m.

|Place|Position in (u, v)|Size|
|---|---|---|
|Waiting room and office|u 0.24 to 5.04, v -11.13 to -0.24|4.80 by 10.89 m, with a 0.12 m partition to the bays|
|Customer door|FA wall, v -8.00|`shop` door stock, 0.914 by 2.284 m|
|Waiting window to Erb Street|FA wall, v -4.60|2.40 m wide, sill 0.80 m, head 2.20 m|
|Window onto the bays|partition u 5.04, v -6.50|2.40 m wide, sill 0.95 m, head 2.15 m|
|Service counter|v -4.00 to -3.40, u 1.30 to 3.90|2.60 by 0.60 m, 1.05 m high; customers stand at v -5.00 and the writer at v -2.80|
|Washroom|u 0.24 to 2.20, v -2.20 to -0.24|1.96 by 1.96 m|
|Service bays 1, 2, 3|u 7.30, 11.30, 15.30|4.00 m pitch|
|Service doors|AB wall at those u values|3.048 by 2.1336 m, sectional|
|Lift and car centres|v -6.90|nose of the longest car at v -9.31|
|Benches and tool walls|along v -11.13|benches 0.60 m deep, leaving 1.22 m clear in front of the car|
|Side exit|EF wall, u 13.23|`service` door stock, 1.00 by 2.144 m, on the existing approach walk|
|Prep bay and rolling door|BC wall, v 2.90|door 3.048 by 2.1336 m|
|Booth and rolling door|BC wall, v 7.75|booth outside u 18.76 to 25.62, v 5.565 to 9.935, 3.404 m high|
|Parts closet|u 24.40 to 26.20, v -11.13 to -8.73|1.80 by 2.40 m|
|Five tire racks|backs on u 26.21, v -8.50 to -2.405|each 1.219 m wide, 5 × 1.219 = 6.095 m|
|Tire changer and balancer|(20.20, -9.80) and (22.40, -9.80)|sizes in References|
|Compressor|(18.60, -10.40)|0.70 by 0.70 by 1.80 m|

The bay hall and the rear strip join through an opening from v -10.50 to v -0.60 at u 17.79, with a 0.30 m steel beam above it. The front stall centres are at u -4.00 and v -1.50, -4.10 and -10.20, each 2.60 by 5.20 m. The map has no driveway, court or curb cut here, so the court is a new inferred surface. It is asphalt from v 0 to v 11.90 and u 0 to 17.76. Its apron continues to the sidewalk edge at u -7.00. Waiting cars stand at (3.20, 10.85) and (8.80, 10.85), parallel to u. The west edge stays 1.60 m from the neighbouring house at v 13.50.

The intake is a yellow painted rectangle 2.60 by 5.40 m centred at (0.308, 8.40), which is world (798.14, 978.05), heading +u. The line is 0.10 m wide.

Terrain was computed from the current `Plan.floor`. At v 1.50, outside bays 1 to 3, it is 0.45, 0.47 and 0.52 m, or up to 0.13 m below the 0.58 m floor. Each vehicle door has a concrete ramp 1.50 m long and 3.40 m wide, so the steepest is 0.13 / 1.50 = 8.7 percent. The rear doors are 0.07 and 0.11 m above the ground. The side exit is 0.14 m above it and needs a 1.70 m ramp.

At the customer door the ground is 0.38 m and keeps falling toward the street, to 0.24 m at u -4. The customer ramp therefore runs along v -8.00 from u -0.10 to u -4.35, 1.50 m wide, between front stalls 2 and 3. It rises about 0.35 m over 4.25 m, or 8.2 percent, under the usual 1:12 limit of 8.33 percent. Sample the terrain again at build time and adjust its length to stay under that limit.

`Plan.floor` returns terrain of 0.35 to 0.60 m inside this footprint, because the record has no `visit` field. The slab must therefore supply the 0.58 m floor itself. See Interfaces.

### Doors

`exterior-door-family` owns all door motion, controls and obstruction. This item only supplies cuts and requests. Its fitting code accepts one powered height, 2.1336 m, and widths from 1.72 to 5.05 m. Every cut needs its city, building, unit, opening, source, confidence, route and floor filled in. Service doors are `sectional`, and the prep and booth doors are `rolling`. The full stroke is 8.00 s powered and 16.00 s by hand. The tallest car in the game is 1.812 m, which leaves 0.32 m.

- During open hours at 12 °C or warmer, service doors stay open. Colder than 12 °C, a door opens only for a car move and closes 5 s after the car has cleared the threshold by 1.00 m. Both values are chosen for staff comfort.
- The prep and booth doors open only for car moves, because paint work needs a closed room.
- At closing time, all bay doors are requested shut, bay 1 first and then one every 2 s, chosen so that the sounds separate.
- A person or car in an opening is handled by the door owner. A blocked request is refused as `protected`, and this item asks again 10 s later, without limit while the shop is closed.

### Hoists

Each hoist follows the Rotary data, with two columns 2.721 m apart inside and an overhead crossbar. The crossbar's underside is at 3.50 m, chosen from the 3.645 m total height less a 0.145 m deep beam. The maximum rise in metres is:

`rise = min(2.070, 3.50 - 0.10 - carRoof, clearHeight - 0.15 - carRoof)`

At this site the second term decides for every car, because 3.40 m is lower than 3.76 - 0.15 = 3.61 m.

|Car|Roof height (m)|Rise (m)|Seconds up at 0.0460 m/s|Seconds down at 0.05175 m/s|
|---|---|---|---|---|
|Sedan|1.493|1.907|41.5|36.9|
|Utility|1.812|1.588|34.5|30.7|
|Hatch|1.603|1.797|39.1|34.7|
|Sport|1.462|1.938|42.1|37.4|

A clear height below 3.70 m cannot hold this hoist with safe room above it. Such a shop gets a mid-rise scissor lift with a 1.20 m maximum rise, chosen, using the same formula without the crossbar term. If the result is below 0.40 m, the bay gets a floor jack and stands with the car at 0.40 m.

Arms swing in for 6.0 s before the rise and out for 6.0 s after the descent, chosen from the 90-degree arc at a walking hand speed. Speed ramps over the first and last 0.5 s, and the listed times exclude that extra 0.5 s. The motor sounds only while rising. Locks click every 0.10 m of rise, chosen.

If a person or a loose object enters the space beneath a descending car, the car stops within 0.05 m. Neither body is pushed or damaged. It resumes 2.0 s after the space is clear. If a person is touching the car while it rises, the rise also stops. The car on the hoist is a solid moving collider. Rise is measured at the tires. The player can walk beneath it only where the standing capsule fits and is otherwise stopped as by a wall. The game has no crouch stance.

### Car moves

Staff move a car on a fixed path at 1.2 m/s, chosen as a careful walking pace. The path is followed by the rear axle, which is 1.308 m behind the car centre.

- The intake axle position is u -1.00, v 8.40. The car goes along +u, turns on a 4.00 m radius arc that starts at bay u - 4.00, and continues along -v to v -5.592.
- Bay 1: 4.30 + 6.283 + 9.992 = 20.575 m, or 17.1 s.
- Bay 2: 8.30 + 6.283 + 9.992 = 24.575 m, or 20.5 s.
- Bay 3: 12.30 + 6.283 + 9.992 = 28.575 m, or 23.8 s. The swept front corner reaches u 17.50, which leaves 0.26 m to the BC wall.
- Booth: along +u with a sideways blend of 0.65 m over 8.00 m, ending with the axle at u 20.88. This is 21.88 m, or 18.2 s.
- Prep bay: along +u with a 5.50 m sideways blend from u 1.00 to u 13.00, ending with the axle at u 20.88, or about 23.3 m and 19.4 s.
- Leaving uses the same path in reverse at the same speed.

The builder checks the prep blend for a minimum radius of 4.00 m. A cosine blend gives 2 × 12.00² / (π² × 5.50) = 5.31 m, which passes.

A mover checks its next 2.50 m. It stops for a person, a car or a closed door, taps the horn once after 5 s, and continues 1.0 s after the way clears. It never pushes anything. If the player steps into its side, both stop and nobody is hurt. Only one car moves at a time.

### Hours

`CommercialTenancy.hours` decides opening. Quality Auto Repair's evidence is Monday to Saturday 8:30 to 18:00 and closed Sunday. If tenancy has no hours for another shop, use Monday to Friday 8:00 to 17:00, chosen as the middle of the hours recorded at other local shops, and label it inferred.

Lights in the bays and waiting room turn on 15 minutes before opening and off 20 minutes after closing. One bay light stays on overnight. These offsets are chosen so staff do not work in the dark.

### Staff and customers

`employers-and-workplaces` owns staff. Until it supplies them, use three stand-in people from the current person model: one service writer and two technicians, with fixed appearance seeds 1591, 1592 and 1593. Build them with `Person` and `identify` in `src/people.ts`. They have no name or saved identity. They are outside `crowd.selected`, so the player cannot talk to them, they witness nothing, and the counter offers do all the work. They stand at stations only during open hours, and walk between stations at 1.3 m/s.

Customer cars use the existing car models and the 16 `finishes` colours in `src/stalls.ts`, which must first be exported. They are this item's own models with solid colliders and are never added to `drive.map`. Otherwise `vehicle()` in `src/connections.ts` would offer each one for a $12 key or theft. Occupancy is drawn once for each place and hour from `random()` in `src/geo.ts`, with a seed made from the shop key, the place index, the local date and the hour. All probabilities are chosen.

|Place|Open|Closed|
|---|---|---|
|Each of 3 front stalls|0.67|0.10|
|Each of 2 court places|0.50|0.50|
|Each of 3 bays|0.80|0.40, always lowered|
|Prep bay|0.60|0.60|
|Booth|0.40|0.20|

The open average is 3 × 0.67 + 2 × 0.50 + 3 × 0.80 + 0.60 + 0.40 = 6.41 cars, with a range of 0 to 10. A place changes only when it is outside the player's view and more than 25 m away. Otherwise the old state stays until both are true. A front-stall car means a person in a waiting chair with probability 0.50, up to 3 people.

In open bays, 60 percent of cars are raised, 25 percent are on the floor with the hood up, and 15 percent have wheels off at 0.90 m rise. These are chosen so neighbouring bays differ. Customer cars cannot be entered, damaged or repaired by the player.

### Tool walls, tires and equipment

- Each bay has a pegboard 2.40 m wide and 1.20 m high, with its base 1.00 m above the floor. Boards and benches are 2.40 m wide and centred on their bays, so bay 2's ends at u 12.50 and bay 3's starts at u 14.10, clear of the side exit. Each board holds 34 modelled tools from 14 shapes, with painted outlines. Four hooks on every board are empty.
- Each bay has a five-drawer rolling chest 1.05 by 0.50 by 1.05 m, one air hose reel at 2.60 m and one drain pan. Two trolley jacks and four axle stands serve the shop.
- Each rack level holds six tires, 0.66 m in diameter and 0.215 m wide. Five racks × 3 levels × 6 tires = 90 places. Fill is 70 percent, or 63 tires. From 1 October to 15 December it is 95 percent, or 85 tires after rounding 85.5 down. During those dates, four floor stacks of four labelled customer tires add 16. The stacks stand at (25.80, -1.90), (25.80, -1.10), (25.80, -0.30) and (25.00, -1.10). All values are chosen, following the reported November rush.
- The changer turns at 7 rpm and the balancer at 180 rpm in use, both chosen. They change no player wheel.
- The impact wrench plays bursts of 0.6 to 1.4 s, five for each wheel, with 1.5 s between bursts. The compressor runs for 90 s in every 10 minutes while the shop is open. These are chosen. Bay sounds fall to silence at 60 m with doors open and 25 m with doors closed.
- The booth has 8 light tubes at 5000 K. Its fan runs while a car is in the paint stage.
- Two fire extinguishers are placed, because one cannot serve every point within 25 m walking distance. They hang at (5.40, -0.70) and (18.40, 0.70). `fire-extinguisher-use` owns the object and its use.

### Waiting room and coffee

The room has six chairs with 0.45 m high seats, a 0.90 by 0.50 m table, a price board, a 32-inch screen showing the work order queue, and a coffee station at (0.60, -9.90). Sitting uses `Activity.seat(x, y, z, yaw)` in `src/actions.ts`.

The coffee pot holds 5 cups of 0.33 L, or 1.65 L, because the game's `coffee-1` recipe is 330 g. Its level is visible in the glass. A technician or writer brews a new pot in 6 game minutes when it is empty during open hours. Coffee is free.

Coffee takes one press of E within 1.2 m while facing within 35 degrees and with a free hand. The hand reaches the pot at 0.45 s, pouring runs from 0.80 to 2.80 s, and the full cup is in the hand at 3.30 s. The times are chosen from a normal pour. Moving more than 0.30 m before 2.80 s cancels. A cancel before 0.80 s uses nothing. A later cancel uses one cup from the pot and leaves a partly filled prop cup on the station, which cannot be picked up. The full cup is `food-and-drink-items`' `coffee-1`, issued free into the right hand at 3.30 s. With no free hand, the hand stops at the pot. With an empty pot, the pot is tilted for 0.6 s. A press during the pour is ignored.

### Repair service

The player's car is eligible when its centre is inside the intake rectangle, its speed is below 0.1 m/s and nobody is in it. Heading may be +u or -u. A technician turns a -u car with an added three-point turn of 20 s, chosen.

**Quote.** The player presses E within 1.6 m of the counter's customer side, facing the writer within 35 degrees. Walls and glass block the action. The writer looks up at 0.25 s, the printer starts at 0.60 s and the paper lands at 2.00 s. The quote becomes final when the paper lands. It is valid until the shop closes or any of the car's six part revisions changes. The damage model has no revision for a whole car, so the quote stores all six. A press from 1.75 to 2.00 s counts as acceptance at 2.00 s. Earlier presses are ignored. Moving more than 2.5 m from the counter before 2.00 s cancels.

**Acceptance.** With the paper on the counter, pressing E starts the key motion. The keys touch the counter at 0.45 s. Before that moment, moving away cancels. At that moment the job is booked, the event `accepted` is sent and the car is locked to the job. The action ends at 1.10 s. Holding or releasing E does nothing.

**Decline.** Walking more than 2.5 m away with the paper on the counter leaves it there. The writer removes it after 20 s. There is no charge.

**Cancelling a job.** Pressing E at the counter while the car is in work offers its return. The current part finishes, no new part starts, and only finished parts are charged. Before the first part starts, the return is free.

**Pickup.** When the car is ready, E at the counter prints the bill. A second E pays with the player's current tender through the economy, with contact at 0.45 s. The car unlocks only after the payment receipt. If the player cannot pay, the writer shakes their head, the bill stays on the counter with the shortfall circled, and the car stays locked with no added fee.

The car's parts come from the damage model. `loss` is 100 minus the part's condition points, abbreviated CP. One labour unit is 6 minutes at $130 per hour, or 1,300 cents. $130 is the middle of the $120 to $140 range. All units and part prices are chosen so that light damage costs under $100.

|Part|Labour units|Parts price before tax|
|---|---|---|
|Engine|ceil(loss / 2)|$4 for each CP lost|
|Windscreen|15 for any loss|$320|
|Left or right glass|10 each for any loss|$180 each|
|Bumper|ceil(loss / 4)|$2 for each CP lost|
|Panel|ceil(loss / 2)|included in labour|

A sound part costs nothing. A job with fewer than 5 units is charged and timed as 5 units. Tax is 13 percent. The economy rounds cash payments to 5 cents, so a $190.97 bill takes $190.95 in cash.

- Smallest job: 5 × $13 = $65.00, plus $8.45 tax, is $73.45. It takes 30 minutes. A small bumper or engine loss adds its parts price.
- Largest job, with every part at 0 CP: 50 + 15 + 10 + 10 + 25 + 50 = 160 units, or $2,080. Parts are $400 + $320 + $180 + $180 + $200 = $1,280. The total is $3,360 + $436.80 = $3,796.80.

Work takes 6 minutes of open time for each unit. A panel loss of 26 CP or more adds 120 minutes in the booth, because that panel has passed the damage model's 75 CP mark and needs paint. At 25 CP lost there is no booth stage. The largest job therefore takes 960 + 120 = 1,080 open minutes, or 18 hours.

Work follows this order: engine, windscreen, left glass, right glass, bumper, panel. Engine, bumper and glass work is in a service bay. Panel work is in the prep bay, and paint is in the booth. Each part becomes sound at the end of its own time, and a painted panel becomes sound at the end of the booth stage. A minimum-time job finishes its last part at 30 minutes. Car moves and hoist motion happen inside the working time and never delay it.

**Job clock.** Open minutes are counted from the game clock's `now()`, which follows real Waterloo time and moves ahead when the player skips time. `clockQA.pin` changes only the displayed time and never advances a job. The QA controls `at` and `advance` move the job clock and the display together.

`vehicle-repair-shops` owns final prices, queues and durations. When it registers, it decides them and this table is no longer used for new jobs. Jobs already booked keep their printed price and time.

### A car that cannot be driven

A car with a disabled engine cannot reach the intake. Until `tow-trucks` exists, the writer offers to fetch the last car the player drove if that car is disabled. The game keeps no such record today, so this item saves the parking key each time `Driving.enter` succeeds. The offer replaces the normal refusal at the counter and uses the same two presses. The quote adds a flat $95 tow before tax, chosen as a short local tow. The car moves at the next opening time after at least 60 minutes, only while both its old place and the intake are out of view and more than 60 m from the player. If the player stays near, the move waits. After `tow-trucks` registers, it performs this trip and sets its price.

## States and edge cases

A shop is `loading`, `closed`, `open` or `failed`. A bay is `empty`, `reserved`, `moving in`, `arms in`, `rising`, `working`, `lowering`, `arms out` or `moving out`. A job is `quoted`, `booked`, `working`, `covered`, `ready`, `paid`, `cancelled` or `held`.

- **Closing.** Work pauses at closing and continues at the next opening. The hoist is lowered before staff leave. A `ready` car can be collected only during open hours.
- **Player far away or time skipped.** Work is calculated from the booked instant and the open calendar. When several finish times have passed, parts are finished in order before the car is shown.
- **New damage.** If the car is damaged during a job, the damage model cancels the affected part's repair, and booking it again needs a new repair job ID. The shop pays for its own accidents: that part restarts with the same price. If the player damaged it, the job becomes `held`, the writer prints a new quote, and nothing continues until it is accepted. Revision changes made by this item's own repairs are ignored.
- **Loose panel.** A detached panel is replaced at 100 CP in the car's own paint. The loose piece is retired first, as `vehicle-damage-and-deformation` requires. If its retirement fails, the part waits and tries again after 10 s.
- **Bays full.** The job takes the first empty bay. If none is empty, an unseen customer car is removed. If all are seen, the player's car waits at the intake and the printed time still holds.
- **Intake blocked at pickup.** The finished car stays in its bay. After payment the door opens, and the player may drive it straight out.
- **Player inside at closing.** Staff wait 20 s and then close around the player. The customer door always opens from inside. This item only reports the building as closed and adds no penalty.
- **Taking the car without paying.** A locked car refuses entry and shows "Held by the garage" instead of the key and theft choices. If another item later allows theft of it, the job becomes `held` with its unpaid amount recorded.
- **Weather and season.** Court wetness and snow belong to the surface and weather items. Doors follow the 12 °C rule and tires the October to December rule.
- **Emergency.** While `fire` or another emergency owner closes the building, all jobs pause and doors open. Work resumes when the closure ends. This item never uses the single `phys.closure` slot, which belongs to the food-shop repair story in `src/repairs.ts`.
- **Load failure.** An error thrown from any feature's `setup` stops every feature and the map. This item's `setup` therefore only registers its services, and models load afterwards with every error caught here. The old building drawing, wall barriers and any skyline range stay until the shell, doors and required fixtures are ready. A shell failure keeps them all. A failure of a hoist, rack or booth model leaves that place empty with its floor marks and closes that bay for jobs. The counter still works while at least one bay and its hoist are ready.
- **Stop and restart.** The game cannot restart one feature alone, so this item's loader has its own stop and start. Every load has a start number. A result from an earlier number is disposed and ignored. Stopping releases models, colliders, sounds, interaction offers, reservations and stand-in people, and restores the old building. The player's car is kept in the saved job and never deleted.
- **Failure during a job step.** Every repair step has its own unique receipt and each payment has one event name, saved before use, so repeating the step after a crash changes nothing the second time.
- **Reload.** Saved values are the job list, the quote lines, booked instant, repair job IDs, receipts, finished parts, payment receipt, car parking key, bay number, last driven car and coffee cups left. Doors, hoist height, staff and customer cars are rebuilt from the clock and seeds. A moving car is placed at the end of its move.
- **Missing car.** If the saved car no longer exists, the job is cancelled, any payment is refunded once, and the audit reports it.
- **Overlapping stock cars.** If a traffic or player car stands on a customer place, that place stays empty for the hour.

## Interfaces

### What this item provides

Code goes in `src/things/auto-repair-and-tire-shops/`, build sources in `tools/things/auto-repair-and-tire-shops/` and exports in `public/assets/things/auto-repair-and-tire-shops/`. The feature module has the same ID. Its `requires` list names only items that are built, because a missing ID stops every feature.

- `AutoShops.shop(key)` returns the class, tenancy unit, state, evidence label, bays and places.
- `AutoShops.sockets(key)` returns fixed frames for each lift, arm, bench, tool hook, drain, tire place, changer, balancer, booth, counter and staff station. `job-auto-mechanic` uses these.
- `AutoShops.reserve(key, kind, owner, until)` reserves a `lift`, `prep`, `booth` or `wheel` place and returns a token or a reason. `release(token)` frees it. `vehicle-modification-shops` uses these.
- `AutoShops.lift(token, height)` asks for a height in metres and is clamped by the rise formula.
- `AutoShops.setJobOwner(owner)` lets `vehicle-repair-shops` supply `quote`, `schedule` and `price`. Removing the owner restores the fallback for new jobs only.
- `AutoShops.job(id)` and `AutoShops.subscribe(listener)` expose jobs and the events `ready`, `failed`, `quoted`, `accepted`, `partStarted`, `partFinished`, `carReady`, `paid`, `cancelled`, `held` and `liftChanged`. Each event has an increasing revision. Listeners run after the change is saved, and an error in one is caught and logged. An unknown shop key, place kind or job ID returns a named reason and never succeeds silently.
- `AutoShops.audit()` lists planned, built, hosted, excluded and unresolved records.
- `walk.autoShopQA`, only with `?qa`, provides `shop(key)`, `ready(key)`, `reload()`, `seed(n)`, `at(instant)`, `temperature(c)`, `cars(states)`, `playerCar(kind, place, conditions)`, `staff(state)`, `advance(openMinutes)`, `lift(bay, height)`, `money(cents)`, `press()`, `fail(asset)`, `gallery(class, bays)`, `detail(level)` with `auto`, `full`, `middle`, `far` or `none`, `camera(x, z, height, yaw, pitch)`, `log()` and `reset()`. `ready` resolves on the named shop's `ready` event. `reload` stops and starts this item's loader. `at` calls `clockQA.pin` and sets the job clock to the same instant. `temperature` replaces only this item's reading. `money` sets cash through `city.money.adjust` and leaves the bank at 0. `playerCar` moves a real parked car and sets its part conditions. `camera` records from a pose that does not depend on the player. `gallery` hides the city and opens a flat pad of 200 by 200 m with fixed daylight, 100 m above (0, 0) so that no city collider reaches it. The pad is one of the `slabs` below, so `walk.go` lands on it. The bay wall is centred on (0, 0) and faces south, so a camera south of it at yaw 0 looks at the doors. `detail("none")` hides only this item's models and keeps the shell.

### What this item uses

On 24 December 2026 there is code for `exterior-door-family`, `damage-model`, `economy`, `food-and-drink-items`, `material-library`, `game-clock` and `save-state`. The shell generator, signage and tenancy have specs but no code. They are this item's declared dependencies, so all three must be built before milestone 1 starts. Every other unbuilt owner below has a fallback.

| Owner | Use | Rule or fallback |
|---|---|---|
| `building-shell-generator` | `planShell`, `stageShell`, `shell`, `applyShellState`, `onShell` | It owns walls, roof, openings and adoption or rollback. |
| `business-signage-family` | `BusinessSigns.bindFrontage`, `atAnchor`, `signsReady` | It owns all sign art. Bay openings and door sweeps are excluded zones. The main sign space is 3.20 by 0.60 m above the waiting window. |
| `commercial-unit-tenancy` | `unit`, `branch`, `find`, `hours`, `publicView`, `subscribe` | It owns names, trades and hours. |
| `exterior-door-family` | `ExteriorDoors.bind`, `request`, `aperture`, `subscribe` | It decides all door motion. |
| `damage-model` | `readPart`, `beginRepair`, `advanceRepair`, `cancelRepair`, `finishRepair`, `subscribe` | Bind this item as a repair producer with `bindOwner` first, and take each serial from `next`. Part keys are `cars:<parking key>/body/<part>`. Read the part again before every step, because each step changes its revision. Repairs run booked, working or covered, and finished. `authorizedBy` is the part's owner, `cars`. The finish amount is the loss, and `clear` is true. A 0 CP part also sets `replacement:true`. A sound part is refused, so never book one. |
| `vehicle-damage-and-deformation` | `quote(vehicle)`, `repaired` event | It owns dents and loose pieces. Until it is built, only the existing part stages change. |
| `economy` | `registerPrices`, `quote`, `settle`, `refund` | Labour units and parts are integer rows with `ordinary` tax and a source URL, registered again at every start. A job's rows stay registered until it closes. If `settle` returns `stale`, quote again from the same rows. The till's owner is this shop. |
| `food-and-drink-items` | `attach`, `preview` with verb `issue`, `contact`, `cancel` | Use `attach`, because `consumer` throws for an ID outside its fixed list. If an issue is refused, the pour ends as a refusal and the pot keeps its coffee. |
| `interaction-arbitration` | `register(provider)` | All E prompts are its offers. Put reach in `space` and the facing angle in `eligible`. It already checks for walls and glass. |
| `src/driving.ts` and `src/connections.ts` | `enter`, `store`, `unstore`, `vehicle` | See the claims hook below. |
| `employers-and-workplaces`, `tow-trucks`, `vehicle-repair-shops` | staff, transport, prices | The fallbacks are given above. |

`tools-and-yard-equipment` may take over wall tools through their hook sockets. Until `tyres-wheels-and-mechanical-damage` exists, the counter never sells a tire service, because it would have no effect. `commercial-night-lighting` owns outside lamps. `rooftop-equipment-and-solar` owns roof units and receives the booth's exhaust stack position (22.20, 7.75), 0.60 m in diameter.

### What changes in existing code

Four shared hooks do not exist and must be added:

- **`slabs`, milestone 1.** A list of floor polygons with heights, read by `Plan.floor`, so that the player, car probes and `Road.sample` agree on the 0.58 m floor, the ramps and the gallery pad. Do not take the single slots `interiorHeight`, `soffit` or `carFloor`, which other systems own. The ground drawing is cut beneath the slab, because terrain there reaches 0.60 m.
- **Open footprint, milestone 1.** `Driving.step` rejects any place where `plan.at` finds a building. It must skip buildings whose slab allows cars and rely on their wall colliders.
- **`drive.claims`, milestone 4.** A map from parking key to holder, read by `Driving.enter`, `Driving.step` and `Connections.vehicle`. Do not use `drive.operable`, a single slot that the damage model owns.
- **`Cars.carry(car, owner)`, milestone 4.** `Cars.finish` in `src/things/physics-and-ragdoll/cars.ts` returns a parked car to its physics body, so setting its position directly fails. The hook gives one owner a kinematic pose and a `release` that calls `unstore` and `store` at the final place in one step. The damage model may drop an undamaged car's parts while it is off `drive.map`, so confirm all six with `readPart` before the next repair step. Until milestone 4, hoists lift only this item's own display cars.

The shell is not one of `src/interiors.ts`' rooms, so the game treats the player inside it as outdoors. This item supplies its own interior lights and roof cover for rain, and the normal outdoor camera is used.

Building 222401116 is drawn today by `src/buildings.ts`, which also supplies its barriers. At 3.92 m it is below the 12 m limit of `CitySkyline`, so it should have no skyline range to suppress. The shell adoption suppresses whatever exists together. The map record, address, front point and approach walk stay unchanged, so search, routes and tests that read them keep working. The front point is at (13.23, -11.36), which is now the side exit. The customer entrance is added as a tenancy anchor, and place search should prefer it. The court removes no map feature. The one code file that names this building is `src/things/phone-network-and-numbers/v1.ts`, which needs no change while the building ID stays the same. Repeat the code search for `222401116` before adoption and list any new caller in the milestone result. No file is deleted.

## Coverage

The data query found 112 shops: 30 in Waterloo and 82 in Kitchener. The wishlist gives 51 and 81. Record the difference in the audit and never invent shops to reach the older counts.

|Class|Waterloo|Kitchener|Total|
|---|---|---|---|
|General garage|13|42|55|
|Body shop|1|4|5|
|Tire shop|2|6|8|
|Quick lube|2|6|8|
|Drivetrain and muffler|2|6|8|
|Auto glass|3|3|6|
|Parts store|2|12|14|
|Detailer|0|1|1|
|Hosted by another owner|4|2|6|
|Excluded|1|0|1|
|Total|30|82|112|

This item therefore plans 112 - 6 - 1 = 105 shops: 25 in Waterloo and 80 in Kitchener. Hosted shops are at dealers, a warehouse store and a fuel station, and those owners use this item's equipment kit. The excluded record is way 133561443, a manufacturer.

Records default to general garage, and `shop=tyres` and `shop=car_parts` give their own classes. These source IDs override the default:

- Body: n1566613152, n2272253638, n4278759673, w179871232, w998933032.
- Tire: n1980633274, n12331634737, w68282653, n11839790410.
- Quick lube: n2884642467, w204028790, n2291603717, n2905105790, w156573250, w156968888, w167825045, w235323203.
- Drivetrain: n2884642263, w133940785, n1616159722, n2073959403, n2341484956, n2619230210, n3599620759, w67791242.
- Glass: n2302058376, n8826703038, n10795234829, n1980633045, w157415318, w197318367.
- Detailer: n2451241016.
- Hosted: n6810480696, w43325880, n6720110733, n12718391587, n12718396664, n12899516334.

Quality Auto Repair is the only named shop inside the present playable circle, so it is the only shop built in the world now. An unnamed 2015 repair node, 3300616269, lies near (38, -789), beside a building with another tenant. List it as unresolved and do not build it without tenancy evidence. The other planned shops are outside the circle and have only plan records, and the QA gallery shows each class.

For a shop with its own footprint, the bay wall is the longest wall that faces a driveway, a parking area or open ground at least 7.00 m deep. The bay count is:

`bays = clamp(floor((wall length - 5.2) / 4.0), 1, 8)`

The 5.2 m allows for the office and end walls, and 4.0 m is this site's bay pitch. For Quality Auto Repair, (17.79 - 5.2) / 4.0 = 3.15, which gives 3. A 5.2 m wall gives 1, and walls of 37.2 m or more give 8. A wall shorter than 4.25 m cannot hold one door with 0.60 m on each side, so it has no bay. A shop recorded only as a node uses its tenancy unit, and it is unresolved if tenancy has no unit.

| Class | Fixed differences |
|---|---|
| General garage | Two-post hoists, tool walls, 2 racks, waiting room. A prep bay and booth appear only when evidence shows body work, as at Quality Auto Repair. |
| Tire shop | Half the bays, rounded up, have low scissor lifts. One changer and one balancer for every 2 bays, rounded up. Racks fill the rear wall, up to 20. |
| Body shop | One hoist, the remaining bays are prep bays, one booth, a frame-pulling bench and a panel rack. |
| Quick lube | Drive-through bays with a 1.00 m wide covered service pit, oil drums and overhead reels, with no hoist. If the opposite wall cannot open, use hoists. |
| Drivetrain and muffler | Two-post hoists, a pipe bender and a rack of exhaust pipe. |
| Auto glass | One or two flat bays, padded glass racks and suction cups, with no hoist. |
| Detailer | Wash bay with a floor drain, pressure washer and vacuum, with no hoist. |
| Parts store | No bays. Counter, 4 to 10 shelf runs of boxed parts at 1.50 m spacing, a battery stand and a wiper display. |

A stable random draw from the source ID gives each shop a wall finish: painted block 60 percent, bare block 25 percent or corrugated metal over block 15 percent. The shares are chosen, and evidence overrides the draw.

## Art direction

The silhouette is a plain low box with a thin metal roof edge, one step at the rear strip, a booth exhaust stack and wide dark door openings. Blocks are 0.39 by 0.19 m with 0.01 m joints and thick grey paint that softens the joints. The bottom 0.90 m inside is painted dark grey and the rest is off-white, 0xE4E2DA. Doors are white insulated panels with one row of four windows. Hoist columns are blue, 0x2458A6, and tool chests are red, 0x9E1F1B. Neither carries a real maker's name.

Use the material library's painted block, sealed concrete, asphalt, galvanized steel, painted steel, rubber, laminate, clear glass and black plastic. Wear follows use: tire tracks through each door, oil spots under engines, rubbed door jambs to 1.00 m, dust above 2.50 m, overspray only around the prep area. Text is limited to the tenancy name, bay numbers, hours, the price board, the work order and safety signs. The price board has 25 mm capitals, readable at 3.00 m.

Models are built by Blender scripts and exported as GLB. Glass, hoist carriages, arms and collision meshes are separate. Interiors seen from the street never become a flat picture.

|Element|Count|Triangles each|Total|
|---|---|---|---|
|Hoist|3|8,000|24,000|
|Tool wall|3|8,000|24,000|
|Bench, chest and reel|3|2,500|7,500|
|Tire, instanced|101|600|60,600|
|Rack frame|5|600|3,000|
|Changer|1|8,000|8,000|
|Balancer|1|5,000|5,000|
|Compressor|1|3,000|3,000|
|Booth|1|12,000|12,000|
|Prep equipment|1|6,000|6,000|
|Waiting room set|1|14,000|14,000|
|Lights, ducts and pipes|1|6,000|6,000|
|Court props and ramps|1|5,000|5,000|
|Total| | |178,100|

The 101 tires are the November maximum of 85 on racks and 16 on the floor. The worst case also has 10 customer cars and the player's car, using existing models of at most 14,552 triangles: 11 × 14,552 = 160,072. Together they are 338,172 triangles, under this item's limit of 345,000. The shell, doors, signs and people count toward their own items' budgets. At most one built shop is visible now. The limit for new draw calls, excluding cars, is 90 at full detail. All limits here and in check 21 are chosen, and nothing has been measured. The builder records the check 21 view before milestone 1 as the baseline.

Textures use KTX2, transcoded to BC7 or ASTC 4×4 at one byte for each pixel. One 2,048-pixel equipment set has colour, normal and packed roughness maps at 5.59 MB each, or 16.78 MB. One 1,024-pixel small-prop set has three maps at 1.40 MB each, or 4.19 MB. One 1,024-pixel set for wear and text has two, or 2.80 MB. The total is 23.77 MB, under a limit of 24 MB. The work order and queue screen share one 512-pixel uncompressed canvas of 1.05 MB, outside that limit. The equipment atlas has 16 tiles of 512 pixels: 12 for equipment, 2 for tools and 2 for tires.

There are three detail levels. The middle level has at most 30 percent of full triangles and is considered from 30 m. The far level has at most 8 percent and is considered from 90 m. A reduced level is allowed only where the capture test finds no channel of any pixel differing by more than one 8-bit code. Otherwise the more detailed level stays in use. Movement of doors, hoists and cars continues at every visible distance.

Render the finished bay beside the art reference set's approved `bay`, and the car on the hoist beside its approved `sedan`.

## Milestones

```json
[
  {
    "title": "Block garage, court and bay doors at 159 Erb Street West",
    "goal": "Replace the plain building with the adopted block shell, court, ramps, intake mark, signs, hours, five working roll-up doors and the auto shop QA control, with full rollback on failure."
  },
  {
    "title": "Hoists, tool walls, tire racks and paint equipment",
    "goal": "Fill the bays and rear strip with moving hoists, tool walls, tire racks, changer, balancer, compressor, prep bay and booth, with correct collision, clearances and sounds."
  },
  {
    "title": "Waiting room, coffee, staff and customer cars",
    "goal": "Finish the waiting room and free coffee, and populate the shop with stand-in staff and seeded customer cars that follow the hours and season."
  },
  {
    "title": "Damaged cars are quoted, repaired, paid for and returned",
    "goal": "Connect intake, counter, printed quote, staff car moves, part-by-part repair, payment, pickup, cancellation, saved jobs and the fallback fetch for disabled cars."
  },
  {
    "title": "Tire, body, lube, drivetrain, glass, detail and parts variants",
    "goal": "Build every shop class from the shared kit and show each in the QA gallery with its own bays, equipment and class rules."
  },
  {
    "title": "Matching detail levels, budgets and full two-city coverage",
    "goal": "Finish reduced detail that matches full detail, meet the performance limits and produce audited plans for all 105 eligible shops, with hosted, excluded and unresolved records listed."
  }
]
```

## Acceptance checks

Unless a check says otherwise, start the game with `?qa` and weather `Clear`. Call `walk.autoShopQA.reset()`, `seed(159)`, `temperature(20)` and `at('2026-06-16T14:00:00Z')`, which is Tuesday 16 June 2026 at 10:00 in Waterloo, and wait for `ready('222401116')`. "Set the time" always means `at`. `walk.autoShopQA` does not exist today. Milestone 1 delivers it, and each later milestone adds the controls its checks use. Positions are metres east and south, and angles are radians. `walk.go(x, z, yaw, pitch)` places the player, with the normal camera about 4.85 m behind. A positive pitch looks down. "Recording camera" means `walk.autoShopQA.camera`, with its height above local ground.

1. **Milestone 1, player view.** Use `walk.go(805.83, 986.26, -1.0324, 0)`. The player stands at local (11.30, 6.00). Three service doors are fully open, evenly spaced 4.00 m apart, in a painted block wall. The middle door is centred in the picture. Its opening measures 3.048 by 2.134 m in the door record, within 0.005 m.
2. **Milestone 1, wide view.** Place the recording camera at (779.33, 957.48), height 1.70, yaw -2.1798, pitch 0, on the far sidewalk of Erb Street at local (-27, 14). The one-storey building, front window, court and first bay doors are visible. No part of the old building, no gap at the ground and no floating ramp is visible. The roof is 0.58 + 3.92 = 4.50 m in world height, within 0.02 m.
3. **Milestone 1, cold doors and closing.** Set `temperature(11.9)` and wait for the door events. All three service doors close. Set 12.0 and they open, each in 8.00 s ± 0.10 s of stepped time. Set the time to 18:00, `2026-06-16T22:00:00Z`, and step 30 s with `walk.step`. Bay 1, 2 and 3 receive close requests at 0, 2 and 4 s, and all are shut by 12.1 s, because 4 + 8.00 = 12.00 s.
4. **Milestone 1, failed and late load.** Call `fail('shell')`, then `reload()`, and wait for `failed`. The old drawing and wall barrier are present, with any skyline range it had before, and the rest of the game still runs. Clear the failure and call `reload()` twice without waiting. Exactly one shell, one barrier set and five bay doors exist, and the log reports the first start's result as disposed.
5. **Milestone 2, player view.** Set `cars` to one sedan in bay 2 and use `walk.go(812.01, 982.57, -1.0320, 0)`, just inside door 2. Call `lift(2, 2.070)`. The arms take 6.0 s, and the car then rises to 1.907 m, because 3.40 - 1.493 = 1.907. The rise takes 1.907 / 0.0460 = 41.5 s, within 0.6 s for the speed ramps. The tool wall, chest and side exit are visible behind it.
6. **Milestone 2, wide view of tires.** Set the time to Saturday 14 November 2026 at 11:00, `2026-11-14T16:00:00Z`. Put the recording camera at (819.51, 988.69), height 1.70, yaw -2.4313, pitch 0. Five racks are visible. The shop record gives 85 rack tires and 16 floor tires. In June the same record gives 63 and 0.
7. **Milestone 2, blocked descent.** With the sedan at 1.907 m, place the player at (816.91, 979.64), the bay 2 car centre, standing, and call `lift(2, 0)`. The car stops within 0.05 m of detecting the player. The player does not move and loses no health. Move the player to (812.01, 982.57). The descent starts again after 2.0 s ± 0.1 s.
8. **Milestone 2, clearances.** Run all four car types through `lift(1, 2.070)`. The recorded heights are 1.907, 1.588, 1.797 and 1.938 m for sedan, utility, hatch and sport, within 0.005 m. No car touches the crossbar, columns, wall or neighbouring hoist.
9. **Milestone 3, player view and coffee.** Use `walk.go(814.36, 969.52, 0.5384, 0.2)`, facing the coffee station from local (1.30, -9.90), with empty hands and a full pot. Press E at 0 s. Pouring is visible from 0.80 to 2.80 s, and a filter coffee is in hand at 3.30 s ± 0.05 s. The pot falls from 5 to 4 cups and money does not change. Empty the hands, repeat and move 0.40 m at 0.60 s. No cup is made and the pot stays at 4.
10. **Milestone 3, wide view and hours.** Set every customer place to occupied with `cars` and use the camera from check 2. Front-stall and court cars are visible, no two overlap, and all stay inside their marked places. The record lists 3 + 2 + 3 + 1 + 1 = 10 cars. Set the time to Sunday 21 June 2026 at 12:00, `2026-06-21T16:00:00Z`. The shop is closed, the doors are shut, every hoist is down and no staff are present.
11. **Milestone 3, no visible change of cars.** Use the player view in check 1 and advance the clock by one hour across an occupancy change. No visible car appears or disappears. Move the player across Erb Street to (779.33, 957.48), facing away at yaw 0.5384 and pitch 0, and step 1 s. The nearest customer place, front stall 1, is √(23.0² + 15.5²) = 27.7 m away. The new hour's seeded cars are now present. Repeating the check with seed 159 gives the same places, models and colours.
12. **Milestone 4, player view of the quote.** Set the time to 09:00, `2026-06-16T13:00:00Z`. Call `money(300000)`, which sets cash to $3,000.00. Put a sedan at the intake with engine 50, windscreen 0, bumper 80, panel 60 and both side glasses 100 CP. Use `walk.go(810.82, 973.15, -1.0324, 0)`, facing away from the writer, and call `press()`. Nothing is quoted. Repeat with yaw 2.1092, facing the writer. The paper lands at 2.00 s ± 0.05 s. Its units are 25 + 15 + 5 + 20 = 65, or $845.00. Its parts are 50 × $4 + $320 + 20 × $2 = $560.00. The subtotal is $1,405.00, tax is $182.65 and the total is $1,587.65. The time is 65 × 6 + 120 = 510 minutes, so the ready time reads 17:30.
13. **Milestone 4, wide view of the work.** Repeat check 12 with all three bays, the prep bay and the booth set empty beforehand, then press again. `accepted` follows at 0.45 s ± 0.05 s. Record from (805.83, 986.26), height 1.70, yaw -1.0324, pitch 0. The car drives 20.575 m into bay 1 in 17.1 s ± 0.3 s and touches nothing. Use `advance` to reach each time. The engine is 100 CP at 11:30, the windscreen at 13:00 and the bumper at 13:30, and the panel still reads 60 at 17:29. At 17:30 the panel is 100 and `carReady` is sent once. The job log shows the prep stage from 13:30 and the booth stage from 15:30.
14. **Milestone 4, payment and shortfall.** Continue from check 13 with `money(100000)`. Press twice at the counter, 3.0 s apart. Payment fails, the bill shows a shortfall of $1,587.65 - $1,000.00 = $587.65, and the car refuses entry. Call `money(300000)` and press twice again. The balance becomes $3,000.00 - $1,587.65 = $1,412.35, one receipt exists, and the car can be entered. Its colour, body and parking key match those recorded before check 12.
15. **Milestone 4, closing and reload.** Repeat the check 12 car with acceptance at 13:00, `2026-06-16T17:00:00Z`. There are 300 open minutes left that day. At 18:00 the engine, windscreen and bumper are sound, since they need 150 + 90 + 30 = 270 minutes, and the panel reads 60. Save, reload the page and set the time to Wednesday 17 June at 08:29, `2026-06-17T12:29:00Z`. Nothing has changed. The remaining 510 - 300 = 210 minutes run from 08:30 to 12:00, and `carReady` is sent then, not earlier.
16. **Milestone 4, price limits.** Quote four separate sedans whose unlisted parts are sound. Panel 92 gives ceil(8 / 2) = 4 units, raised to 5, for $73.45 and 30 minutes. Panel 75 gives 13 units, for $169.00 + $21.97 = $190.97 and 78 minutes. Panel 74 gives the same price and 78 + 120 = 198 minutes. The fourth car has every part at 0. Its repair is $3,796.80 and 1,080 open minutes. Its engine is disabled, so use `playerCar` to leave it in the driveway opposite at (775.04, 955.38) as the last driven car, and accept the fetch offer. The quote also shows a $95.00 tow and $12.35 tax, for $3,904.15. Advance 59 minutes with the player at the counter, then 2 more. The car has not moved. Use `walk.go(856.84, 933.20, -1.0324, 0)`, which is 74 m from the intake and 85 m from the car and faces away from both, and step 1 s. The car is now at the intake.
17. **Milestone 4, cancel and block.** Accept the check 12 car at 09:00 with bay 1 empty. Before stepping, put a stand-in person on the path at local (4.00, 8.40), which is world (800.03, 981.22). The car stops without contact and sounds one horn tap after 5 s. Remove the person, and it continues after 1.0 s. Advance to 10:00 and cancel at the counter. The engine still finishes at 11:30. The bill has only the engine line, $325 + $200 = $525.00, plus $68.25 tax, or $593.25. The windscreen remains 0 CP.
18. **Milestone 5, player view of each class.** For each of the eight classes, call `gallery(class, 4)` with seed 159, then `walk.go(0, 8, 0, 0)`. Each class shows the equipment in its Coverage row and none that its row excludes. The tire shop has 4 / 2 = 2 low scissor lifts, 2 changers and 2 balancers. The body shop has 1 hoist, 3 prep bays and 1 booth. The parts store has no bay door.
19. **Milestone 5, wide view and edge sizes.** In the gallery, put the recording camera at (0, 25), height 1.70, yaw 0, pitch 0, and capture garages with 1, 3 and 8 bays. The door counts are 1, 3 and 8. The bay rule returns 1, 3, 8 and 8 for wall lengths of 5.2, 17.79, 37.2 and 60 m, and returns no bay for 4.20 m. No label is stretched or clipped.
20. **Milestone 6, matching detail.** In the gallery with a three-bay garage, record from (0, 30) and (0, 90), height 1.70, yaw 0, pitch 0, with all motion frozen. Capture each pose with `detail("full")` and then `detail("auto")`. No channel of any pixel differs by more than one 8-bit code. The result lists the level used, including any distance where full detail had to stay.
21. **Milestone 6, player view and performance.** Run this check in the normal game, because the capture harness replaces the frame timer. Set the November time from check 6, set all ten customer places occupied and put the player's sedan at the intake. Use the player view from check 1. Call `walk.render()` and read `walk.info()` at once, with `detail("full")` and then `detail("none")`. Repeat with every car removed. The equipment adds at most 90 calls and 180,000 triangles, and the cars and equipment together add at most 345,000 triangles. The whole frame stays at or below 1,500 calls and 5,000,000 triangles. Then record `requestAnimationFrame` intervals for 60 s on Ralph. The 95th percentile is at most 20 ms and no interval exceeds 50 ms. If the same view without this item already exceeds a whole-frame limit, record that baseline and require at most 1.0 ms of increase in the 95th percentile. The audit reports at most 24 MB of compressed textures.
22. **Milestone 6, wide view, coverage and bad data.** Repeat check 2. The finished interior is visible through the glass and open doors. Run `node tools/things/auto-repair-and-tire-shops/audit.mjs` on the saved query data dated 24 December 2026. It reports 112 records: 105 planned, 6 hosted and 1 excluded. Planned classes are 55 + 5 + 8 + 8 + 8 + 6 + 14 + 1 = 105. One shop is built in the present world. Node 3300616269 is in the unresolved list and has no built shop. Changing one source record to an unknown class makes the audit fail and name that record.

## Out of scope

- Final repair prices, repair queues, seasonal tire bookings, chop shops and car washes belong to `vehicle-repair-shops`.
- Working a shift as a mechanic belongs to `job-auto-mechanic`. Paint, wheel and performance changes chosen by the player belong to `vehicle-modification-shops`.
- Dent shapes, broken glass and loose panels belong to `vehicle-damage-and-deformation`. Punctures and tire replacement belong to `tyres-wheels-and-mechanical-damage`.
- Towing in traffic belongs to `tow-trucks`. The unseen fetch is only a fallback.
- Fuel stations belong to `gas-stations`, dealer service departments to `car-dealerships`, home garages to `garage-and-workshop-interiors` and industrial shells to `light-industrial-units`.
- Buying individual parts at a parts store is not included, because no price or stock source was found. The shelves and counter are sockets for a later item.
