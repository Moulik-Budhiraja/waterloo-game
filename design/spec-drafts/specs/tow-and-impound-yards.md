# Tow and impound yards

## Summary

Build four fenced yards for towed and crashed cars: three in Kitchener's industrial areas and one in north Waterloo. Each stands at a real towing firm's address, has rows measured from this year's aerial pictures and carries an invented name. A car towed anywhere on the map gets a numbered place and stays there, through saves and reloads, until its owner pays at the hatch and drives it away. At night the gate is shut, cameras watch and a dog runs loose. This item owns the yards, places, held cars, hatch and dogs. Later items decide which cars are towed and drive the tow truck.

## References

All pages were read on 24 December 2026. No footage was watched. Values without a source are marked as chosen.

- [Kitchener 2026 aerial imagery](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer), no flight date. 1764 Victoria Street North is a gravel strip between a railway and the road with about 140 stored cars, counted by eye. Take the rows, spacing, gate gap and fences of the three Kitchener yards. The licence does not allow reuse, so measure from it and never ship it.
- [Waterloo aerial imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, spring 2026. 600 McMurray Road is a corner repair garage with about eleven vehicles nose to the rear fence and two stripped pickups. Take the row, wrecks and entrance.
- [Kitchener Business Directory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Business_Directory/FeatureServer/0), edited 29 January 2026. Take the sites of towing firms and recyclers, not the names.
- [Ontario Regulation 167/23](https://www.ontario.ca/laws/regulation/230167), consolidated July 2026. A storage yard must have security, lighting, a posted name, phone number, hours and rates, an itemised bill before payment, a receipt and a record of every move and damage. It must release a car promptly when open and as soon as practicable when closed.
- [Ontario Regulation 162/23](https://www.ontario.ca/laws/regulation/230162), last amended by 249/25. A yard may charge only for storage and for access outside business hours. Cash, credit, debit and contactless must be accepted.
- [Posted rates of a Kitchener yard](https://roadsiderangers.com/rates), dated 2024. Outdoor storage is $100 a day up to 6.5 m, $150 up to 12.5 m and $200 above, with $100 for after-hours access and hours of 8 to 5.
- [A Kitchener towing guide](https://kitchenertowing.ca/what-happens-car-after-towed-ontario/), an advertiser's page. Typical storage is $30 to $60 a day.
- [Repair and Storage Liens Act](https://www.ontario.ca/laws/statute/90r25). An unpaid storer may sell a vehicle after 60 days, with 15 days of written notice. Take 60 + 15 = 75 days for wrecks.
- [Dog Owners' Liability Act](https://www.ontario.ca/laws/statute/90d16), section 3(2). A person bitten while committing a crime on the premises usually has no claim. No source shows a dog at these yards, so the dogs are inferred.
- [German Shepherd standard](https://www.thekennelclub.org.uk/breed-standards/pastoral/german-shepherd-dog). The ideal height is 63 cm for males and 58 cm for females. The international weight range is 22 to 40 kg.
- [Waterloo Zoning By-law 2018-050](https://www.waterloo.ca/media/ybpnbhdm/zoning-bylaw.pdf), consolidated March 2026. Salvage and wrecking yards are prohibited, and outdoor storage must be fenced and screened from streets.
- [Kitchener Zoning By-law 2019-051, Section 3](https://app2.kitchener.ca/appdocs/Zonebylaw2019/PublishedCurrentText/SECTION%203%20-%20Definitions//Section%203.pdf). A "towing compound" may include discarded vehicles.
- [Impound Garage, GTA Wiki](https://gta.wiki/w/Impound_Garage), a fan-written page. GTA V's police garage holds two cars, costs $250 to empty and loses the oldest when a third arrives. Take the short visit, not the loss.

## Player experience

**A good yard.** Behind a tall chain-link gate a long gravel aisle runs between cars packed up to four deep. Most are ordinary and dusty. A few have a crushed front or a missing door. A dog in a pen gets up and barks once. The player presses E at the hatch, sees storage, tax and total, pays, and watches their own car come down the aisle and stop outside the gate.

**A bad yard.** Spotless cars stand in a neat grid. The player's car appears from nothing. The dog runs through the fence. The bill is one unexplained number.

**Paying.** E at the hatch opens the bill in the game's usual panel. Key 1 pays cash, 2 pays by card, 3 shows the next car and Esc closes it. If money is short, the bill says by how much and nothing changes.

**Waiting.** The clerk says how long it will take. The player may watch, or come back within two hours. After hours the shutter is down, and the bell brings someone two minutes later for an extra charge.

**Breaking in.** The player can come through a hole in the fence or an open gate, find their car and start it. One boxed in cannot leave. At night the gate must be rammed. The cameras record this and the unpaid bill follows the player. The dog barks for three seconds before it bites, never leaves the yard and cannot reach someone in or on a car.

## Behaviour and numbers

### Words used here

A **place** is one marked position for one car. A **column** is a line of places nose to tail, and **rank** 1 is beside the aisle. A **hold** is the record of one real car in a yard. A **filler car** only makes the yard look used and belongs to nobody.

Positions are metres east and south in game coordinates. Placement yaw 0 faces south and π/2 faces east. A camera or player yaw of 0 faces north. So does a `Car` record's `a`, which is therefore placement yaw + π.

### The four yards

|ID |City |Site |Gate at |From the centre |Evidence|
|---|---|---|---|---|---|
|`victoria` |Kitchener |1764 Victoria Street North |(9052.6,−677.8) |9,101 m |Rows, gap and buildings observed|
|`mcmurray` |Waterloo |600 McMurray Road |(1256.3,−4193.9) |4,413 m |Row and wrecks observed, use as a pound interpreted|
|`bleams` |Kitchener |138 Bleams Road |(7081.9,6419.6) |9,554 m |Storage rates posted; rows inferred|
|`strasburg` |Kitchener |1800 Strasburg Road |(5929.6,8502.3) |10,353 m |One row of 18 cars and the fence observed; hours listed|

The invented names are Railside Storage Yard, Blue Gable Recovery, Spur End Storage and Homestead Heavy Recovery. None appears in the Kitchener directory or the OpenStreetMap extract used here. Search again before release.

Today's playable ground is a circle of 1,300 m around (−21.24,30.51), with some extra reach at the park. All four yards lie outside it. Do not invent one inside it. Ship them as data, show them on isolated preview pages, and let `world-streaming` bring them into play. Until then normal play has only the inbox note, the delivery rule and the save. Other tests use a **kit yard** on the soccer field, only with `?qa`.

### Rows

Every place holds a car up to 5.2 m long and 2.1 m wide. The game's four parked bodies are 4.29 to 4.82 m by 1.76 to 1.93 m. The table gives the centre of the first place, against the fence or edge, which has the highest rank. Each next rank is 5.1 m nearer the aisle, chosen to match the picture.

|Row |First place |Step to next column |Nose yaw |Columns |Ranks |Places|
|---|---|---|---|---|---|---|
|`VA` |(9086.27,−724.97) |2.73 m along (0.950,−0.312) |2.8578 |20 |2 |40|
|`VB` |(9138.3,−742.4) |2.73 m along (0.950,−0.312) |2.8578 |11 |1 |11|
|`VC` |(9108.4,−696.6) |2.75 m along (0.767,−0.642) |−2.6180 |4 |4 |16|
|`VD` |(9116.8,−703.7) |2.75 m along (0.767,−0.642) |−2.6180 |5 |3 |15|
|`VE` |(9127.4,−712.5) |2.75 m along (0.767,−0.642) |−2.6180 |3 |2 |6|
|`VF` |(9134.6,−718.4) |2.75 m along (0.730,−0.683) |−2.6180 |11 |1 |11|
|`VG` |(9056.2,−681.79) |2.65 m along (0.848,−0.530) |−2.6180 |6 |1 |6|
|`VH` |(9070.9,−689.6) |2.65 m along (0.848,−0.530) |−2.6180 |10 |2 |20|
|`VW` wrecks |(9044.0,−708.0) |2.75 m along (0.940,−0.330) |−2.8369 |6 |2 |12|
|`MA` |(1245.75,−4239.9) |2.70 m along (0.639,0.769) |2.2641 |12 |1 |12|
|`MB` |(1209.6,−4219.7) |2.75 m along (0.776,−0.631) |−2.4589 |12 |1 |12|
|`BA` |(7053.0,6414.0) |2.75 m along (0.933,0.360) |2.7733 |8 |1 |8|
|`SA` |(5875.6,8560.9) |2.73 m along (0.287,0.958) |−1.2797 |18 |1 |18|

In rows `VC`, `VD`, `VE` and `VH` later ranks lie along the nose. In `VA` and `VW` they lie behind the tail.

A node script checked these rows, treating each car as a rectangle 4.824 m by 1.93 m. No two overlap. The smallest gap is 0.28 m nose to tail and 0.32 m side to side. As first read, `VA` and `VG` crossed the measured fences by up to 0.22 and 0.26 m, so `VA` now stands 0.45 m and `VG` 0.80 m further in. The nearest car is 0.13 m from the north fence. The picture supports positions to about half a car's width.

The first two places of `MA` are for wrecks. Coverage has the totals.

**Long places** take vehicles from 6.5 to 12.5 m and are 3.3 m wide. `victoria` has four along its west edge, the first at (9018.5,−701.4), 3.3 m apart along (0.41,0.91), nose yaw 1.9272. `bleams` has two at (7047.7,6395.2) and (7046.4,6391.8), nose yaw 1.9494. A longer vehicle is refused as `too long`.

**The aisle at `victoria`** follows (9152.3,−742.3), (9140,−734.6), (9128,−728.5), (9112,−721.6), (9100,−718.2), (9088,−711.2), (9072,−704), (9058,−693.5), (9051,−687), (9052,−677.8), (9054,−670). It is 133.7 m long. The nearest car is 1.72 m from this line, so a car 1.93 m wide passes with 1.72 − 0.965 = 0.755 m to spare.

### Fence and gate

- `victoria`: the north side runs (9009.8,−701.3), (9030.1,−708.6), (9053.9,−718.0), (9080.2,−727.6), (9105.4,−734.0), (9137.2,−745.9), (9170.0,−757.1), 169.8 m. The west side runs to (9020.4,−677.8) and (9024.6,−664.3), 39.9 m. The inner fence by the office runs (9056.4,−678.4) to (9070.3,−687.1), 16.4 m. These are observed. Close the road side, which trees hide, with an inferred 105.5 m along (9170,−757.1), (9172,−749), (9164.5,−741.2), (9155.5,−732.7), (9136.7,−715.1), (9120.7,−700.6), (9109.1,−692), (9098,−697). Family `industrial-barbed-kitchener`.
- The gap between the shed corner (9048.7,−677.1) and the inner fence is 7.81 m. The rolling gate's clear opening is 7.32 m, which leaves 0.49 m for its posts. Its leaf is 10.25 m long and slides behind the 16.4 m inner fence, in the 0.53 m between it and row `VG`.
- `mcmurray`: the north-west side runs (1201.6,−4217.1) to (1236.4,−4245.4), and the north-east side (1242.3,−4250.4), (1268.4,−4219.0), (1260.1,−4200.4), both observed. The street opening is 15.3 m wide with no gate visible, so the gate and 7.98 m of fixed fence are inferred. Family `industrial-barbed-waterloo` with dark green slats, because the by-law asks for a screen.
- `bleams` and `strasburg` use the lengths visible in the pictures and one rolling gate each. `bleams` has a second drive 11.4 m wide at (7037.9,6408.4), closed by another rolling gate and 4.08 m of fixed fence. Mark each hidden side as inferred.

The gate stands open during business hours and closed at all other times, at the fence spec's powered speed: 0.30 m/s, 24.9 s for a full move. A car or a body in its path stops it.

### Hours and the hatch

|Yard |Monday to Friday |Saturday |Source|
|---|---|---|---|
|`victoria` |08:00–17:00 |09:00–12:00 |Chosen inside the regulation|
|`mcmurray` |09:00–17:00 |Closed |Chosen|
|`bleams` |08:00–17:00 |Closed |Posted|
|`strasburg` |09:00–17:00 |Closed |Listed|

All are closed on Sundays and when the game clock's `at(time,'ontario').closed` is true, on public holidays and the Civic Holiday.

The **hatch** is a service window in an outside wall that can be reached when the gate is shut: 1.20 m wide, 0.90 m high, with a counter at 1.05 m, a roll-down shutter, a bell button at 1.20 m and a small canopy, all chosen. At `victoria` it is on the south-west wall of the green-roofed house, centred on (9073.5,−683.1), at `mcmurray` on the south-west wall, (1214.7,−4198.1), at `bleams` on the west wall of the house, (7072.9,6397.6), and at `strasburg` beside the front entrance, (6010.7,8550.8). The player can use it from up to 1.6 m away with a clear line to the counter.

Two boards hang beside it. The rates board, 1.20 by 0.80 m, shows the rates, the four ways to pay and the after-hours charge. The notice, 0.90 by 0.60 m, shows the yard's name, hours and phone number, 519-555-0142 for `victoria`, then 0143, 0144 and 0145, all in the range set aside for fiction.

**After hours.** One press of the bell starts a 120 s wait, chosen because a real half-hour drive would be dull. Then the shutter rises, the light comes on and the hatch works for 15 minutes. Further presses do nothing.

**Which clock.** The bell, worker, gate and dog count seconds of play. The inbox note, delivery, bills, the 2-hour limit and all days use the game clock. It runs at real speed, but stands still while the player has fixed the time of day, so those things then wait.

### What a car costs

Storage is $50.00 a day for a car up to 6.5 m and $75.00 for a long one. The $50 is chosen inside the guide's range, because the player starts with $45. The $75 keeps the posted ratio. After-hours access is $50.00, one day of car storage, as posted. Sales tax of 13% is added to every line.

Charged days are D = min(10, max(1, ⌈(t − a) / 24 h⌉)), where a is the moment the car reached its place and t is the moment the bill is opened, or the bell is pressed if that is earlier.

|Time held |D |Storage |Tax |Total|
|---|---|---|---|---|
|1 s to exactly 24 h |1 |$50.00 |$6.50 |$56.50|
|24 h and 1 ms |2 |$100.00 |$13.00 |$113.00|
|10 days or 400 days |10 |$500.00 |$65.00 |$565.00|

The stop at ten days is chosen so that a forgotten car can always be earned back. One day with an after-hours visit costs (50 + 50) × 1.13 = $113.00. An opened bill holds its price for 15 minutes. The tow is a separate line, supplied by `towing-and-impound`. Until that exists the bill shows storage only.

Register these prices with the economy as rows of seller `impound/YARD`, channel `storage`, unit `day`, tax `ordinary`, with `comparable` and `basis` filled in because the $50 is chosen. A tow charge must also be a row of that seller, because one sale has one seller.

### Taking in a car

`intake` works for a drawn car and for one that is only a record. A car on a parking deck has no `parking` record today and cannot be driven, so refuse it as `not movable`.

1. Refuse a car longer than 12.5 m, one already held, and an occupied one, and name the reason. A car whose door is opening, or whose driver is getting in, out or being pulled out, is occupied. Nothing changes.
2. Choose the yard. A car from Waterloo tries `mcmurray`, `victoria`, `bleams`, `strasburg`. A car from Kitchener tries `victoria`, `bleams`, `strasburg`, `mcmurray`. The city comes from `municipality(x,z)` in `src/things/held-props-and-grips/municipality.ts`. A wreck tries `mcmurray` or `victoria` wreck places first and then ordinary places.
3. Choose the place. A place can be reached when every place nearer the aisle in its column is empty. Take the reachable empty place with the highest rank, then the earliest row in the table, then the lowest column.
4. If no place is free, the filler car that has been there longest leaves and its place is used. If the player can see it, try the next one, then the next yard.
5. If every place holds a real car, answer `full` and leave the car with the caller.

The place is reserved at once and the hold starts. The car appears when nobody can see the place. If the player is watching, it appears on the intake spot out of view or behind a moving gate, and a yard worker, or later the tow truck, brings it in. The spot is (9054,−700) at `victoria`, (1250,−4212) at `mcmurray`, (7060,6405) at `bleams` and (5866,8580) at `strasburg`. No row car stands within 5.9 m of any of them.

The record keeps body, colour, plate if one exists, cause, every timed move and damage on arrival. Items left in the car stay in it.

A note goes to the player's inbox 60 s after their own car, or one lent to them, is taken in, chosen to come after the tow. It names the yard, daily price and hours. `message` in `src/device-market.ts` delivers at once and does not save, so this item keeps the due time and calls the city save.

### Giving a car back

The owner, a person the owner has lent the car to, and the driver at the time of the tow may collect it. The player's own cars today are those whose keys they hold. A car that the player stole is refused: "This one isn't yours." It stays until `towing-and-impound` returns it.

After payment a yard worker fetches the car.

- **Cars in the way.** Every car nearer the aisle in the same column must move first, free of charge. Each goes to another reachable empty place, or to the intake spot and back if there is none.
- **Speed.** The worker takes 20 s at the hatch, 10 s to reach and start each car, and drives at 2.5 m/s, all chosen. The wait shown is 20 + Σ(10 + path length / 2.5) seconds, rounded up to 10 s.
- **From the far end of `victoria`** the path is 133.7 m plus about 19.8 m to the pickup place. That is 153.5 / 2.5 = 61.4 s and 20 + 10 + 61.4 = 91.4 s, shown as 100 s. Each car in the way, moved 15 m, adds 16 s.
- **Turns** have a radius of at least 5.5 m, chosen as a small car's. The car reverses out of a nose-in place. A node script found such paths, with 0.59 m to spare, for columns 2 to 6 of the kit yard. Turns at the real yards have not been computed. Milestone 7 must do so, and a car with no path is moved like a wreck.
- **People come first.** The car sweeps 2.5 m ahead. For a person, a dog or another car in that space it stops within 0.5 m, waits, and sounds the horn once after 5 s. It is a `driven` physics body with a blocking box, so it neither pushes nor is pushed. After 20 s blocked it stops there and the clerk hands it over.
- **A wreck** is moved to the pickup place when nobody can see it. The owner needs a tow truck from there.

There are three pickup places. At `victoria` they are outside the gate at (9066.1,−680.7), (9068.3,−681.8) and (9070.9,−683.4), where three cars stand in the picture. At `mcmurray` they are the front bays (1229.6,−4189.2), (1232.7,−4185.2) and (1242.4,−4184.0), inside the gate, which opens for an owner who has paid. The other yards use open ground within 15 m of their hatch. The hold ends when the owner drives the car 10 m from its pickup place. After 2 hours uncollected, the car goes back into a place and storage starts again from day one.

**Out of reach.** Until the ground at a yard's gate is playable, the note also offers "Pay and have it brought back" for the bill alone. The car returns after 10 minutes, a chosen wait. It is put down when nobody can see the spot: at the pose the caller of `intake` named, or else at the nearest free stall within 300 m from `surface-parking-lots`, or else where it was taken from. The offer ends once that yard can be walked to.

### Taking a car without paying

The owner's own key still starts the car. The hold becomes `taken` when the car's centre crosses the yard's outline with the player driving. Then, in this order and once only: the unpaid bill becomes a debt through the economy's `issue`, an incident "Car taken from a tow yard" is recorded, and the cameras keep what they recorded. For the witnesses, call perception's `entry(car)` at the moment of crossing and use what its commit returns, as car theft does today. The fine is $45, the same as a vehicle collision, and like every fine needs a witness. If only a clip shows the act and a face, the security-camera review fines later by its own rule. If the car belongs to somebody else, today's "Car theft" incident, recorded when the player gets in, is used instead.

The debt can be paid at every yard hatch. The wallet's "Repay" lists only debts to the city, so it does not show this one.

A car with others nearer the aisle cannot leave. The gap is 0.28 m, and the parked cars are solid. The gate's latch breaks at 50 damage points, as the fence spec says: a 1,500 kg car at 10 m/s, or the game's 1,480 kg sedan at 50 / √(1480/60) = 10.07 m/s. At 20 m/s the leaf comes off.

### Guard dogs

`victoria` has two dogs, `mcmurray` and `bleams` one each and `strasburg` none, chosen by yard size. Each is a shepherd type, 0.60 m at the shoulder, 0.69 m long in the body and 32 kg.

**By day** the dog is in a pen of 3.0 by 1.8 m with a kennel. When someone comes within 3 m it stands and barks once, and again after 20 s if they stay. It cannot bite through the wire.

**After closing** the dog has the yard. It walks a loop at 1.5 m/s and lies down for 60 to 180 s at each of four posts. It never crosses the outline, even through a hole or a broken gate, chosen.

It checks every 0.25 s for strangers, meaning anyone inside the outline who is not staff. It notices one who is within 25 m, inside 240° in front of it and in a clear line from its eyes at 0.55 m; within 12 m if they run, drive, or break something; and within 5 m always. These are chosen.

1. **Warn.** It faces the stranger and barks for 3.0 s, or 1.0 s if they are within 6 m. It growls instead inside 6 m.
2. **Charge.** It runs at up to 9 m/s with 8 m/s² of acceleration, chosen for a large dog. The player runs at 5.8 m/s.
3. **Bite.** At 0.88 m, with no wall between, it bites, then again every 1.35 s, the reach and rhythm of the protective walked dogs already in the game. One bite takes 20 of the player's 100 health, so the fifth, 5.4 s after the first, knocks the player out. Today's model keeps them `unconscious` for 4 s, then stands them up with 25.
4. **Stop.** When the player is out it stands 1.5 m away growling. If they are still inside 20 s after they stand up, chosen, it warns again. It also gives up when the player leaves the outline, gets into a car, stands more than 1.3 m above the ground it stands on, or has not been sensed for 15 s. At a fence, a car or a car roof it barks for 10 s, then goes back to its loop.

The dog stops 0.55 m from a person's centre, so neither body pushes the other. It has 60 health, the model's value for its mass, so three punches of 20 leave it `unconscious` for 21 s. A punch reaches only residents today, so add yard dogs as targets. There is no kick. A thrown object or a car hurts it through the same model. Once it stands again it stays in its pen for three days.

A sedan at 10 m/s gives floor(10 × 4.967) = 49 points and the dog survives. From 12.08 m/s it is `critical` and from 24.2 m/s it dies at once. For `critical`, call `recover` with cause `veterinary` when nobody can see it, within the model's ten game minutes. If it dies, a new dog with the next number arrives after seven days, chosen. Today's animal bodies are `driven` and have no movable mass, so the car reacts as it does to a park dog.

A bark is 85 dB at 1 m, chosen. Perception counts range, not decibels, and has no bark. Emit a sound of kind `bark` with its own `R` of 48 m, chosen between speech at 12 m and a car horn at 64 m, and no actor, because a dog is not a resident. It is no crime.

### Cameras, lights and sound

Each yard has two `bullet` cameras on one 3.00 m pole beside the gate, one looking out and one looking in, with the notice sign from [security cameras](security-cameras.md). They keep recordings for 14 days under that spec's operator class for shops and private lots. `strasburg` has a third at its row.

Two floodlights light `victoria`: one on the shed corner at 6.0 m and one on the pole in the yard at (9060.6,−690.6). The other yards have one each. Register each with `night-light-rendering`, or perception and the cameras do not count its light. From dusk to dawn they must give at least 20 lux at the hatch and on a face at the gate, because cameras need 20 lux to know a face, and at least 2 lux along the aisle, chosen.

Sounds are gravel, a chain rattle, the shutter, a bell and the dog, all from the recorded sound library.

### Wrecks and scrap

A car is a **wreck** when its damage record says it cannot drive. Until `vehicle-damage-and-deformation` exists, the caller of `intake` says so. There are four looks: crushed front, side or rear, and stripped with no wheels, seats or hood. A burnt one has the same shapes with a scorched finish.

A wreck leaves for scrap when its owner gives it up at the hatch, or after 75 days if its owner is nobody the game knows. A car owned by the player or by a named resident is never scrapped or sold. This departs from the real law on purpose.

Waterloo allows no scrap yards, so a wreck at `mcmurray` moves to `victoria` out of sight after 7 days, chosen. There a truck comes on Wednesdays at 06:00 and takes up to six wrecks that are due, oldest first. If somebody can see the wreck corner, it tries again each minute until 08:00 and then leaves the load for the next week. Each removed wreck is announced with its body, mass and condition.

### Filler cars

Fill 110 ordinary places at `victoria`, which is 88%, 11 at `mcmurray`, 3 at `bleams` and 16 at `strasburg`. Wreck corners start with 10 and 2. In all, 110 + 11 + 3 + 16 + 12 = 152 filler cars, chosen to look like the pictures while leaving 15, 11, 5 and 2 ordinary places free.

Bodies and colours come from the game's parked-car lists by a hash of yard, place and arrival day. One in eight shows crash damage, chosen. Each stays 2 to 40 days by the same hash. Exchanges happen at 03:00, or when the place is next out of sight. A filler car cannot be collected or bought. It is locked and can be stolen like any parked car. Today every parked car also offers "Get keys $12" and can appear in the phone's car-share listing. No filler or held car may do so.

## States and edge cases

|State |Leaves when|
|---|---|
|`reserved`, a place is chosen |The car is put down, or the caller cancels|
|`held`, in its place |Paid, taken, given up or moved to another yard|
|`paid`, money has moved |The worker has the car|
|`moving` |It reaches the pickup place or is handed over|
|`ready`, at a pickup place |Collected, or `held` again after 2 hours|
|`collected`, `taken`, `delivered`, `scrapped` |Never; a short receipt is kept for 30 days|

- **Reload.** All states are saved. `moving` loads as `held` with its payment kept, and the worker starts again free. A reload between payment and `paid` finds the economy's receipt by its serial and completes the change. At every start the street stall draws its car again, and the physics save moves any moved car to where it last stood. Take a held car out of both.
- **Same request twice.** A repeated producer and serial returns the first answer and changes nothing.
- **Yard closes while the player is at the hatch.** The bill stays open, and the gate waits for a paid car.
- **Yard closes with the player inside.** The clerk calls out 5 minutes before and at closing. The dog is let out 5 minutes after, and only when no staff member or customer with an open visit is inside.
- **Player blocks a place, the gate or the path.** The car waits, then stops as described. No car ever appears inside anything.
- **The car changes while held.** Damage stays on it. If destroyed, it becomes a wreck with the same owner.
- **An unnamed traffic car.** Its ID starts with `driver/`. Give it a lasting yard ID at intake. The physics save drops such an ID, so once collected the car is forgotten on reload, as today.
- **Yard far away.** Nothing is drawn, no dog thinks and no worker drives. Bills and Wednesday trucks still count. A paid car becomes `ready` after its shown wait of game time.
- **Weather.** Cars take snow and wet from the surface weather layer. Dust builds to full in 14 days and washes off after 2 hours of rain, both chosen.
- **Missing or broken data.** A yard whose placement data fails to load is closed: `intake` skips it and its holds stay in the save. If `accepts` refuses a damaged save the game throws all of it away. So accept any save with the right version, drop only the rows that fail, and warn.
- **Turned off.** Stopping the feature removes its cars, dogs, lights and offers, releases its fence, camera and price rows, and leaves the player's cars and the save unchanged.

## Interfaces

Put code in `src/things/tow-and-impound-yards/`, scripts in `tools/things/tow-and-impound-yards/` and exports in `public/assets/things/tow-and-impound-yards/`. Register through `setup(ctx)` with `version: 1`, `accepts`, `save`, `ctx.signal` and `ctx.onCleanup`. Name a feature in `requires` only when its code folder exists. A missing name or an error thrown in `setup` stops every feature and the map, so catch and report errors and start with the yards closed. An error in `update` stops this feature and all that require it.

### What this item provides

`ctx.get<TowYards>('tow-and-impound-yards')` offers the calls below. None exists today. Values are copies. An unknown cause, yard or claimant is refused by name.

- `yards(city?)` and `read(yard)` give outline, gate, hatch, intake spot, pickup places, dog posts, pen, hours, and whether it is open and can be reached.
- `space(length, wreck, city)` gives the yard and place that `intake` would choose, or the reason for none.
- `intake({producer, serial, car, from, city, cause, at, owner, lentTo, driver, charges, returnTo, wreck})` gives `held`, `full` or `refused` with a hold ID. `cause` is `crash`, `snow-event`, `blocking`, `private-lot`, `seized`, `stolen-recovered`, `abandoned` or `bogged`.
- `hold(id)` and `holds({owner, yard, state, car})` read the records.
- `bill(id, claimant, at)` gives the lines, total and refusal reason. `pay(id, claimant, tender, serial)` moves the money and starts the release. `giveUp(id, claimant, serial)` surrenders a car.
- `release(id, producer, serial, reason)` gives a car back without payment, for a police return. `holdUntil(id, time)` sets a police hold. Before that moment `bill` refuses with "police hold".
- `reserve(yard)` books the intake spot for a truck and returns a pose and a cancel function.
- `observe(fn)` reports `held`, `moved`, `paid`, `ready`, `returned`, `collected`, `taken`, `delivered`, `scrapped`, `dogAlert` and `dogBite`, once each. Listeners are called in the next update, so a slow one never delays a commit. One that throws is removed with a warning.

### For the items that depend on this one

- `towing-and-impound`, the only direct dependent, decides what is towed and why, sets the tow line in `charges`, and uses `release` and `holdUntil`.
- `tow-trucks` and `job-tow-truck-driver` use `reserve`, the gate and the intake spot. `wetland-ground` sends `carBogged`, which `towing-and-impound` turns into an intake.
- `strand-tow-yard` uses `yards`, `holds` and `observe`. `heavy-industrial-yards` listens for `scrapped`. `player-vehicle-persistence` asks `holds` before it moves a lost car home. `traffic-population-mix` cancels a towed car's trips while it is held.
- `dog-behaviour` may take over the yard dogs through `animal-behaviour-framework`. This item then stops steering them.

### What it uses

Placement data, economy, banking, game clock, interaction, text, sign faces, perception, night lights and damage exist in `src/things` today. Chain-link fences, security cameras, `breakable-street-props`, `animal-behaviour-framework` and the vehicle framework have specs and no code. Surface parking lots has neither.

- **Placement data.** Two families, `yards` (polygons with attributes) and `places` (points with yaw, row, column and rank), built with `cli.mjs build tow-and-impound-yards FAMILY` and read with `register`, `query` and `supportY`. Mark rows from the pictures `observed`, the Waterloo use `interpreted`, and hidden fences, `BA`, unseen gates and dogs `inferred`.
- **Chain-link fences.** `registerRun` with the outlines above, owner class Industrial, the named families, one rolling gate and the hours. `openings` tells the worker whether the gate is clear. The dog pen uses the plain `industrial` family. That owner class gives some bays holes, so record the kit yard's bays as observed and `sound`. If registration fails, the yard is closed to intake.
- **Surface parking lots.** The nearest free public stall to a point, and the gravel surface with its edges. If the finished item has no such stall call, use the last step of the return rule.
- **Security cameras.** `mount(row)` for each bullet, with operator, bearing and retention. An unknown operator is refused. Keep the undo and call it on shutdown.
- **Economy.** `registerPrices`, `quote`, `settle`, `issue`, `pay`, `obligations` and `receipt`. Open one account for each yard as actor `world`. Each yard posts its own sales and debts, with serials 1, 2, 3 and no gaps, and the current revisions of both accounts in `expected`. Try a stale answer once more with fresh revisions. The player pays as `player`. A card payment comes from chequing and needs the card from `banking-and-cards`. Never write to the player's cash directly.
- **Game clock.** `now`, `at`, `nextOccurrence` and `registerSchedule`. Use local calendar days for the 75, 30, 7 and 3 day rules, so a clock change does not shift a Wednesday.
- **Others.** `interaction-arbitration` gets a provider with offers at the hatch and the bell. `Connections.show` draws the bill, and its number keys press the buttons in order. `localized-text-system` holds every line in English and French. `sign-face-generator` makes the boards. The hatch attaches to a building others draw, and ships a plain wall panel to be shown alone.
- **Vehicle framework.** When it exists, hold its vehicle ID, use `reserve` and `commit` for each move, and mark the car as secured in storage. Until then use today's `Car` records.

### Existing code to change

- `src/driving.ts`: unchanged. `unstore` takes a car away. `store` puts it down, gives it a physics body and writes it to the physics save, so use it for held and returned cars only.
- `src/things/physics-and-ragdoll/cars.ts`: it saves the last position of every moved car by a key made of its first x and z, and moves the car there after a reload. Let it skip and forget held keys. Once collected, a car stays where it was left through this same save.
- `src/main.ts`: `presentCars` draws only the player's car and the traffic. Add the car that the worker drives. Add the QA getter `towYards`.
- `src/motors.ts`: add held and filler cars to its `map` and set `moved`, so that they use the same bodies, paint and reflections. Add filler cars and their collision boxes the way `LocalScene.attach` does, without `store`, or 152 rows go into the save. It draws at most 78 detailed cars within 43 m. At one point of `victoria`'s aisle 104 places lie within 43 m and 73 within 25 m. Let a car carry an optional detailed distance, 25 m for yard cars. The default stays 43 m.
- `src/things/world-streaming/local.ts`: its private list of cars that have gone lasts only for the session and holds row IDs, not car keys. Let the `parked:` branch also skip held keys. The first pages are drawn before features start, so `setup` must `unstore` held cars already there.
- `src/connections.ts`: in `vehicle`, `listings` and the phone's nearby car, leave yard cars out of the $12 car share. The bite loop reads only walked dogs. Let it also read guard dogs, with the same reach, rhythm, clear-line test and `hurt` call. `resolveStrike` finds only residents. Let it also find guard dogs.
- `src/encounters.ts`: `damage` finds the attacking dog from a number. Let it take a body key as well.
- `src/things/damage-model/animals.ts`: `bindPark` is written for two named dogs. Add one export that registers `animal:yard/YARD/N` with 32 kg and poses it the same way.
- Leave `impoundPending` in `src/care.ts` alone. It is the animal centre's.

This item decides who may collect and where a yard dog goes. Other items own money, property, gates and health.

Keep these tests passing. In `tests/`: free-roam, city-life, driver-return, traffic, fleet, stations, park-dogs, encounters, world-streaming, damage-model and game-clock. In `src/things/economy/`: city, commerce and ledger. Also `tools/things/perception/check.mjs`, which needs the running game. Delete no file.

## Coverage

|Yard |Ordinary |Wreck |Long |Filler cars |Dogs |Cameras |Floodlights|
|---|---|---|---|---|---|---|---|
|`victoria` |125 |12 |4 |110 + 10 |2 |2 |2|
|`mcmurray` |22 |2 |0 |11 + 2 |1 |2 |1|
|`bleams` |8 |0 |2 |3 |1 |2 |1|
|`strasburg` |18 |0 |0 |16 |0 |3 |1|
|Total |173 |14 |6 |152 |4 |9 |5|

`node tools/things/tow-and-impound-yards/audit.mjs` must print these totals and each yard's evidence.

**Left out.** 204 Bleams Road is a small truck depot. 915 Wilson Avenue is listed as a towing firm, but the 2026 picture shows portable toilets and containers. OpenStreetMap had no pound tagged in either city.

**Variants.** Four car bodies, sixteen paint colours and three levels of dust. Three crash looks on four bodies and a stripped look on two, so 12 + 2 = 14 wreck models, each with a scorched finish. One hatch, two boards, one pen with a kennel, three tyre heaps, four part piles, one floodlight and one concrete block. Two dog coats, black and tan and sable.

**The kit yard**, for tests only, is 24 by 20 m, centred on the soccer field at (588.2,172.3). Floor there is −2.135. The [heritage fence spec](ornamental-and-heritage-fences.md) reports no barrier or tree within 36 m and a fall of 0.006 m for each metre east.

- Fence corners (576.2,162.3), (600.2,162.3), (600.2,182.3), (576.2,182.3). The rolling gate opens from (588.2,182.3) to (595.52,182.3), and its leaf slides west along the inside.
- An office block 4.0 by 3.0 by 2.7 m high, from (596.2,179.3) to (600.2,182.3). Its south wall is part of the boundary, with the hatch centred on (598.2,182.3).
- `KA`: six columns of two ranks, first place (584.2,165.3), 2.75 m apart to the east, noses north. These are rank 2, and rank 1 beside the aisle is at 170.4. `KW`: two wreck places at (577.7,165.3) and (580.45,165.3).
- The intake spot (589.7,176.0), one pickup place (591.9,190.5), facing south, and the pen from (576.5,174.3) to (579.5,176.1).
- The dog's posts (580,178), (586,178), (594,174) and (582,175).
- A camera pole at (596.0,182.8) and one floodlight on the office roof edge at 5.0 m, on a short mast.

## Art direction

The look is plain and used: pale gravel with wheel tracks and oil spots, weeds along the wire, faded boards. The pen is clean, with water and a roof.

The reference is the game's own parked sedan at 5 m. A wreck beside it must look like the same car after a crash, with torn edges that have thickness, a bent hood, empty lamp holes and a sagging wheel. Build wrecks from the four existing bodies, within 0.05 m of their normal width and length.

|Part |Near |Middle |Far|
|---|---|---|---|
|Wreck, each |9,000 triangles to 25 m |3,000 to 70 m |700 to 206 m|
|Dog, each |9,000 to 15 m |2,500 to 50 m |600 to 120 m|
|Hatch, boards, pen, piles, tyres, lights, whole yard |20,000 to 40 m |6,000 to 120 m |1,500 to 206 m|

With the harness camera's 56° view, 720 lines give 27.1 pixels a metre at 25 m and 9.7 at 70 m. Keep each level's outline inside half a pixel, 18 and 52 mm.

**Worst case at `victoria`:** 12 wrecks × 9,000 = 108,000, two dogs × 9,000 = 18,000 and 20,000 for the rest make 146,000 triangles, main and shadow alike. The limits are 150,000 each, 30 main draws and 16 shadow draws. On phones 4 wrecks and 1 dog are near: 4 × 9,000 + 8 × 700 + 9,000 + 600 + 6,000 = 57,200, with a limit of 65,000 and 16 draws. All limits are chosen and none has been measured. `motors.ts` draws the ordinary cars. The heaviest, the hatchback, has 14,552 triangles, so 78 are 1,135,056. With the 25 m rule, 73 places at 88% full are 64 cars, 931,328 triangles.

**Textures:** three sets of 1024×1024 maps, for wreck panels, yard parts and dogs. Each has colour, normal and roughness in KTX2 (BC7 on desktop, ASTC 4×4 on phones). One map with its smaller copies is 1,398,128 bytes, so all nine are 12,583,152 bytes, 12.0 MiB. Phones load the 512 size, about 3.0 MiB.

**Dog animation:** lie, stand, look, walk, run, bark, growl, bite, flinch and lie hurt. The present `dog.glb` has only a walk, so make a new rig. Feet must not slide by more than 0.02 m in a step.

**For every player.** Bill text is at least 18 px high at 1280×720 and each choice has a key and a button. The dog's warning is also shown by its stance and a caption, "[dog barking, left]".

## Milestones

```json
[
  {
    "title": "Yard kit, rows and one real yard shown on a page",
    "goal": "Build the yard data, fence and gate registration, hatch, boards, pen and heaps, fill the rows, and show the kit yard on the soccer field and the Victoria Street yard on an isolated page."
  },
  {
    "title": "Towed cars come in, keep their place and survive a reload",
    "goal": "Add holds, choice of yard and place, the inbox note, overflow and saving, so any car given to the yard is found in one place only, before and after a reload."
  },
  {
    "title": "The hatch, the bill and getting a car back",
    "goal": "Let the owner read an itemised bill, pay by cash or card, watch a worker bring the car out, or have it returned from a yard that cannot be reached yet."
  },
  {
    "title": "Closed at night: gate, lights, cameras and taking a car",
    "goal": "Add hours, the bell, floodlights, gate cameras and the full result of driving a car out without paying, including the debt, the incident and boxed-in cars."
  },
  {
    "title": "Guard dogs that warn, chase and stop at the fence",
    "goal": "Build the yard dog and its pen, night loop, senses, warning, charge, bite and limits, and connect it to health and hearing."
  },
  {
    "title": "Crashed cars and the Wednesday scrap truck",
    "goal": "Build the fourteen wreck models, the wreck corner, the move from Waterloo to Kitchener and the scrap rule that never takes a car from the player or a named resident."
  },
  {
    "title": "All four yards, turnover, detail levels and speed",
    "goal": "Place every yard with its evidence and turning paths, add the daily change of filler cars, and prove that detail levels match and the busiest yard keeps to its limits."
  }
]
```

## Acceptance checks

### Setup for every check

No check here has been run in the game. A node script checked rows, aisle clearance, kit yard turns and sums. The rest needs the running game and this item's four dependencies, which finish first.

Use the capture harness at 1280×720, scale 1, seed 17, en-CA and America/Toronto. Unless a check says otherwise, `when` is `2026-10-06T13:00:00-04:00`, a Tuesday, and `sky` is `Clear`. Milestone 1 delivers `node tools/things/tow-and-impound-yards/check.mjs CASE OUTPUT`, a capture adapter registered with `registerCapture('tow-and-impound-yards', adapter)`, which builds the kit from the case's `fixtures` field, and a `walk.towYards` QA handle with `kit(options)`, `state()`, `intake(row)`, `money(cents)`, `drive(pose, speed)`, `gate(open)`, `dog(pose)` and `fault(name)`.

`when` must end in `:00` seconds with Toronto's offset. The harness holds the game clock still, so checks that wait on it call `walk.clockQA.unpin()` or use `GameClock.skip`. A skip can answer `interrupted`, so repeat it. A harness case never reloads the page, so a separate browser script reloads, prepares the kit again and compares what the save restored. Hold other people and traffic still unless a check names them.

Player views use the normal player camera. Heights are above the local ground.

- **K**, player at the hatch: (598.2,183.2), yaw 0, pitch 0.05. The counter is 0.9 m ahead.
- **KP**, player outside the gate: (591.9,186.5), yaw 0, pitch 0.08.
- **KW**, fixed wide view: from (612, 9 m up, 196) toward (588, 0 up, 172).
- **VP**, `victoria`'s page: eye 1.6 m up at (9104,−719.5), toward (9140, 1.0 up, −735).
- **VW**, the same page: from (9040, 22 m up, −640) toward (9110, 0 up, −712).
- **MP**, `mcmurray`'s page: eye 1.6 m up at (1243,−4216), toward (1254, 1.0 up, −4230). **MW**: from (1290, 20 m up, −4175) toward (1240, 0 up, −4222).

The isolated pages have flat ground and plain boxes for buildings. Before milestone 4 the gate and shutter stay open. Before milestone 6 the wreck places stay empty.

### The yard

1. Milestone 1, player view. Capture KP and K at 0 s with the kit yard 88% full. From KP expect the open gate 7.32 m wide, two ranks of cars with noses away from the camera and an empty aisle. From K expect the raised shutter, the counter at 1.05 ± 0.01 m and both boards readable. Then hold W for 6 s from KP, about 11.6 m, and end at least 6 m past the gate line without touching anything.
2. Milestone 1, wide view. Capture KW, VP and VW. The `victoria` data must hold 125 + 12 + 4 = 141 places. Draw the outlines over the 2026 aerial picture in a private image. At least 90 of the 125 ordinary outlines must lie on a parked car by eye.
3. Milestone 1, edge case. Run the row check on all four yards and the kit yard. No cars may overlap, the smallest gap must be 0.28 ± 0.01 m, and no car may cross a fence, gate path or building. Sweep a 1.93 m wide car along the 133.7 m aisle and expect at least 0.75 m on each side. Make one placement file invalid and expect that yard closed, one warning, and the others unchanged. Turn the feature off and on ten times and expect the same number of cars, bodies, listeners and fence runs.

### Holding cars

4. Milestone 2, player view. Start at (591.9,186.5), yaw π, looking away from an empty kit yard. Give `intake` a blue sedan that stands more than 60 m away, then turn to yaw 0. Expect it in `KA` column 1, rank 2, at (584.2,165.3). Turn away, add six more one at a time, and turn back. Expect columns 2 to 6 of rank 2 and then column 1 of rank 1. No car may appear or vanish in view, and none may offer keys for $12.
5. Milestone 2, wide view. Capture KW after the seven cars of check 4, with none left where they were taken from. Reload with the browser script and expect the same seven places, colours and damage, with every source place still empty. Compare the two pictures. Outside sky and foliage no pixel may differ by more than 4 of 255.
6. Milestone 2, edge cases. Send the same producer and serial twice and expect one hold and the same ID. Send an occupied car, one whose driver is getting out, a 12.6 m vehicle, a car on a parking deck and a car already held, and expect named refusals and no change. Make the kit the only yard, fill its 12 ordinary places with real cars, and expect `full` with the car still where it was. Fill it with filler cars instead and expect the longest-staying one to leave first, or the next longest while the player looks at that one. Stop the page between the reservation and the save and expect either no hold and the car in its old place, or one hold and no car there.
7. Milestone 2, far cars. In the normal game without the kit, let the player buy keys for $12 to the parked car nearest the stalls at (718.4,−929.6) in Waterloo, then `intake` it. Expect a hold at `mcmurray`, a message 60 s of game time later with the name, $50.00 a day and Monday to Friday 9 to 5, and no car in the stall after a reload.

### Paying

8. Milestone 3, player view. Hold the player's car in `KA` column 3, rank 2, with the other places empty. Start at K with $45.00, press E at 1 s. Expect storage $50.00, tax $6.50, total $56.50 and "$11.50 short". Press 1 and expect no change. Set $200.00, press 1, and expect $143.50, one receipt and a stated wait. The car must reach (591.9,190.5) within 1 s of 20 + 10 + path length / 2.5, with the path length that the adapter prints. A 33.6 m path gives 43.4 s, shown as 50 s. Drive away and expect `collected` 10 m from the pickup place.
9. Milestone 3, wide view. Repeat with another car in column 3, rank 1. Record KW as video, 30 frames a second, for the whole release. Expect the front car to move first, into an empty place, then the player's car, with no overlap in any frame, no car through the fence, at least 5.5 m of turning radius and wheels within 0.02 m of the ground.
10. Milestone 3, prices. Use `skip` and open the bill at 24 h, 24 h and 1 ms, 72 h, 10 days and 40 days after arrival. Expect $56.50, $113.00, $169.50, $565.00 and $565.00. Pay once by card and expect the bank balance to change and the cash not.
11. Milestone 3, edge cases. Stand in the path 5 m ahead of the moving car. It must stop at least 0.5 m before the player, sound its horn once after 5 s and be handed over after 20 s, with the player pushed no more than 0.02 m. Skip 2 hours past `ready` and expect the car back in a place, with a new bill of $56.50. Reload while it is moving and expect no second charge. Ask for a stolen car and expect the refusal. Stop the page between payment and `paid` and expect exactly one payment after the reload.
12. Milestone 3, a yard out of reach. Follow check 7, set $200.00, and choose "Pay and have it brought back". Expect $143.50. Skip 599 s and expect no car. At 600 s expect the car within 300 m of where it was taken, or at the first later moment when its spot is out of view, on clear ground and drivable.

### Night

13. Milestone 4, player view. Set `when` to `2026-10-06T21:00:00-04:00`. Capture K and KP. The gate is shut, the shutter is down and the floodlight is on. Expect at least 20 lux on a face at K and at KP, and at least 2 lux at (588.2,176), read with `at` from night-light-rendering. Press E at the bell at 1 s and again at 5 s. Expect the shutter at 121 ± 1 s of play and a bill of $113.00 for a car that came at 13:00 the same day.
14. Milestone 4, wide view. Start at `2026-10-06T16:59:00-04:00`, unpin the clock and capture KW 50, 72 and 90 s later, at 16:59:50, 17:00:12 and 17:00:30. Expect the gate open, about half way and shut. A full move takes 24.9 ± 0.5 s. Stand in the gate line at half way and expect it to stop without touching the player. `query` must list two working bullets, and their notice sign must be readable at 3 m.
15. Milestone 4, edge cases, with the dog turned off. At 21:00 put the player's car in `KA` column 1, rank 1, open the gate with the adapter and drive out. When its centre crosses the outline expect `taken` once, a debt of $56.50, one incident with no witnesses and no fine then, and a clip from a gate camera. Skip 601 s and expect a fine only if `security-cameras` reports the act and the face in that clip. Repeat with a resident at (597,188), facing the gate, and expect a $45 fine at once if perception reports the act and the face. Repeat from rank 2 with another car in rank 1, and expect it unable to leave. Repeat with the gate shut and the car 3 m from it at 11 m/s, set with `drive`, and expect the latch to break and the car to slow. Reload after the escape and expect one debt, payable at the hatch, no second car in the yard and the player's car where it was left.

### The dog

16. Milestone 5, player view. At 01:00 put the dog at (580,178) facing east and the player at (594,174), facing west, √(14² + 4²) = 14.56 m apart. Give no input. Expect the first bark within 0.25 s, the charge 3.0 s later and the first bite after 14.56 − 0.88 = 13.68 m. The dog needs 1.125 s and 5.06 m to reach full speed, then 8.62 / 9 = 0.958 s, so 2.08 s. The first bite comes at 5.2 ± 0.3 s and takes health to 80, the second 1.35 ± 0.05 s later. The fifth, at about 10.6 s, leaves the player `unconscious` for 4 s with the dog 1.5 m away. The player then stands with 25 health and no bite may come for 20 s.
17. Milestone 5, wide view. Capture KW by day with the dog in its pen, at night on its loop, during the warning, at the bite and at the fence. Walk past the pen by day at 2 m and expect one bark. Follow the dog for 120 s at night. It must stay inside the outline, never enter a car, wall or pen side, and slide its feet by at most 0.02 m in a step.
18. Milestone 5, edge cases. Open the gate with the adapter and run out during the warning, from (592,180) to the south. Expect no charge. Start running at the charge from 4 m inside the gate with the dog 15 m away. The player covers 4 m in about 0.7 s, so expect no bite and the dog barking inside the line for 10 s. Stand the player on a base 1.5 m high, then in a car, and expect barking and no bite. Put the dog at (594,174) facing east and the player 13 m behind it at (581,174). Walk to (581,180) and expect nothing. Run toward the dog and expect a warning only once inside 12 m. Punch the dog three times and expect it down for 21 s, then in the pen for three days. Hit another with a car at 10 m/s and expect 11 health left, and one at 13 m/s and expect the vet. Give the framework's `dog-behaviour` stand-in control and expect exactly one owner steering it.
19. Milestone 5, hearing. Put a resident 30 m from the barking dog, outside in clear weather, and expect `perception` to report a heard `bark` and no crime. One 60 m away must hear nothing. Bite the player once with the game's walked dogs present and expect their rules and numbers unchanged.

### Wrecks

20. Milestone 6, player view. Put a crushed sedan in `KW` beside an undamaged one, with the player at (579,171), yaw 0. Show all 14 models in turn, by day and in rain. A reviewer who has only the list must recognise each body and its damage. Width must stay within 0.05 m of the body and no hole may show the ground through a closed panel.
21. Milestone 6, wide view. Capture VW before and after a truck visit. Use ten wrecks with eight due, at 05:55 on Wednesday 7 October 2026. Turn the camera away, skip to 06:01, and expect the six oldest gone, four left and six `scrapped` events.
22. Milestone 6, edge cases. Leave an unowned wreck at 13:00 on 6 October. It is due 75 local days later, on 20 December, and must leave on Wednesday 23 December at 06:00, not on the 16th. Do the same with a wreck owned by the player and one owned by a named resident, skip to 1 March 2027 and expect both still there with a bill of $565.00. Put a wreck in `mcmurray` and expect it at `victoria` seven days later under the same hold ID. Watch the corner from 05:55 to 08:01 and expect nothing to vanish and the load kept for next week.

### Both cities

23. Milestone 7, player and wide view. Capture VP, VW, MP and MW and a matching pair for `bleams` and `strasburg`, by day and at night. `audit.mjs` must print 173 ordinary, 14 wreck and 6 long places, 152 filler cars, 4 dogs, 9 cameras and 5 floodlights, with evidence for each. Skip seven single days and expect some filler cars to change each time, none in view, with `victoria` always 88% full.
24. Milestone 7, edge case. In test copies remove one yard's data, add the same place twice and shift one row by 1 m. Expect one named error for each. Bring a yard's page in and out 20 times and expect the same number of cars, dogs, lights and listeners. If `world-streaming` has no ground at a yard yet, report the live view as not done.
25. Milestone 7, detail. At VP, VW, KP and KW capture the yard with normal detail and again with everything at full detail, by day, at night and with 0.05 m of snow. At most 1% of the pixels covered by this item may differ by more than 8 of 255, chosen. Move a camera from 20 to 30 m and from 65 to 75 m from a wreck in 0.1 m steps and compare the two levels by the same rule.
26. Milestone 7, speed. At VP and VW with every place filled, both dogs loose and one car being moved, record 120 updates in three runs after 10 s of warm-up, with this item's work wrapped in `scope` from `performance-budget`. Take the 114th of 120 in order, then the middle of the three. The chosen limits are 1.0 ms on desktop and 2.0 ms in the 844×390 touch layout, 150,000 and 65,000 main triangles, 30 and 16 draws and 12,583,152 bytes of desktop textures. Record the same views without this item first. At most 73 ordinary cars may be near. A save with all 187 car places and 6 long places held must stay under 100,000 bytes, about 518 a hold.

At every milestone the tests named in Interfaces must still pass.

## Out of scope

- Choosing which cars are towed, tow charges, police seizures and returning stolen cars: `towing-and-impound`.
- Tow trucks, hooks and flatbeds: `tow-trucks`. Driving one for pay: `job-tow-truck-driver`. The crooked yard owner: `strand-tow-yard`.
- Crushed-car stacks, cranes and recyclers, including 21 Manitou Drive and 116 Bridge Street East: `heavy-industrial-yards`.
- Bending metal in play: `vehicle-damage-and-deformation`. Burning cars: `vehicle-fire`. Clearing the road: `wrecks-and-debris-cleanup`. Taking parts: `salvaging-materials`.
- Fence wire, holes, gates and climbing: `chain-link-fences` and `fence-climbing`. Recordings and later identification: `security-cameras`.
- Public stalls and other gravel lots: `surface-parking-lots`. Pole lights in lots: `parking-lot-lights`.
- Other dogs: `dog-breeds` and `dog-behaviour`.
- The office inside, furniture and staff lives: `enterable-interior-runtime` and `employers-and-workplaces`.
- Making the yards' ground playable: `world-streaming`.
