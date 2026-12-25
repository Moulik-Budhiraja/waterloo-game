# Self-storage facilities

## Summary

Build the self-storage places of Waterloo and Kitchener: rows of drive-up units with roll doors, climate-controlled halls and yards of rented shipping containers, all behind a keypad gate or door. Fifteen real sites are placed from map records and aerial pictures, under invented names. One, 368 Phillip Street, is in the playable map. Every rented unit belongs to a named household and holds that household's things. The player can store belongings, lose access by not paying, and bid when a unit is sold.

## References

All pages were read on 24 December 2026. No footage was watched. Values without a source are chosen.

- [OpenStreetMap shop key](https://wiki.openstreetmap.org/wiki/Key:shop) and an extract dated 24 December 2026. It has 12 `shop=storage_rental` features at 11 places in both cities.
- [Kitchener Building Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Outlines/FeatureServer/0), edited 8 December 2026. Code 531, "Mini-warehousing", marks four sites. Take row sizes, positions and storeys.
- [Kitchener 2026 aerial imagery](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer), no flight date. Take roofs, aisles, gates, door colours, boats and containers. Its licence forbids reuse, so only measure.
- [Waterloo aerial imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, spring 2026. Take 368 Phillip Street (L-shaped flat roof, maroon band, no gate, no outdoor units) and 70 Belcan Place.
- [YouPackWeStore](https://youpackwestore.com/), the business at 368 Phillip Street. Barcoded, climate-controlled racks for students, from $10 a month. The public cannot enter.
- [50 Frobisher Drive, Waterloo](https://www.storagecafe.com/storage/on/waterloo/waterloo-frobisher-drive/), page dated 2026. Take the climate-controlled rents, codes and hours.
- [329 Stirling Avenue South, Kitchener](https://www.publicstorage.com/ca/en/self-storage-on-kitchener/7802.html). Take the drive-up rents and the $29 administration fee.
- [StorageAtlas Waterloo](https://storageatlas.co/ontario/waterloo), a directory: more addresses, and $199 a month for a 20-foot container.
- [Janus model 650 door sheet](https://www.janusintl.com/hubfs/janus_2019/pdf/model650.pdf). A hand-operated steel curtain up to 10 by 10 feet, a 9½-inch barrel, a pull rope and one latch on the right for any padlock. The [product page](https://www.janusintl.com/products/self-storage-doors) gives the 26-gauge curtain and the balancing springs.
- [Inside Self-Storage layout guide](https://www.insideselfstorage.com/site-layout/putting-pencil-to-paper-guidelines-for-designing-a-self-storage-site-layout-and-unit-mix), 28 June 2022. Aisles are 20 to 24 feet and no indoor unit is over 150 feet from an entry.
- [SpareFoot industry figures](https://www.sparefoot.com/blog/self-storage-industry-statistic), 9 March 2026. United States average: 77.0% occupied, 18.5 months' stay. No Canadian figure was found.
- [Repair and Storage Liens Act](https://www.ontario.ca/laws/statute/90r25). An unpaid storer may sell after 60 days, with 15 days of written notice. The page refused automated reading: the 60 days come from search text of an older version, the 15 from a [landlords' summary](https://www.icsc.com/uploads/event_documents/How_to_Deal_With_Abandoned_Property_(RT_May1).pdf).
- [Waterloo Regional Police, 28 May 2026](https://wrps.ca/node/41509). Thieves cut a gate lock and two unit locks at a Kitchener storage yard.

## Player experience

**A good facility.** The player stops beside a keypad and presses E. Four beeps, a green light, and the gate moves. Inside, rows of numbered doors run away on both sides. The lock clicks, the latch slides, the curtain rattles up and daylight falls on the player's boxes, exactly where they left them. Nearby, a neighbour carries boxes to a van.

**A bad facility.** The doors are painted on, every unit holds the same six boxes, and the player's things have moved.

**Renting.** At the counter or the screen beside it, E lists the sizes, rents and free units. One key picks a size and shows the first bill, and one more pays. The player gets a unit, a four-digit code, a lock and its keys, and sets things down inside like anywhere else. A car fits in a 10 by 20 foot unit.

**The racks.** For $10 a month an attendant tags one item and carries it to the racks. Later the player asks for it back.

**Not paying.** A notice warns of each step: a late fee, then a dead code and a red lock on the door, then a notice with a sale date. Paying at any point puts everything back.

**A sale.** On some Saturdays people bid aloud around one open door and the player joins with E.

**Breaking in.** The player can follow a car through the gate, climb the fence or break a door open, with noise and marks. The owner notices on the next visit.

## Behaviour and numbers

### Words used here

A **unit** is one rentable room or container, and its **holder** rents it. A **row** is a drive-up building with outside doors. A **hall** has units along indoor corridors.

Positions are metres east and south in game coordinates. Yaw 0 is north and −π/2 east.

### Unit sizes

The building grid is 1.524 m, with partitions 0.05 m thick.

|Code |Size (ft) |Clear inside, wide × deep |Door width |Indoor rent |Drive-up rent |Most objects|
|---|---|---|---|---|---|---|
|`S25` |5 × 5 |1.47 × 1.47 m |1.07 m |$76.37 |— |10|
|`S50` |5 × 10 |1.47 × 3.00 m |1.07 m |$146.24 |$128.00 |18|
|`S100` |10 × 10 |3.00 × 3.00 m |2.64 m |$206.36 |$183.00 |30|
|`S150` |10 × 15 |3.00 × 4.52 m |2.64 m |$271.36 |$208.00 |40|
|`S200` |10 × 20 |3.00 × 6.05 m |2.64 m |$411.10 |$249.00 |50|
|`BOX` |20-foot container |2.35 × 5.90 m |2.34 m |— |$199.00 |50|
|`RACK` |rack space |1.40 × 1.10 × 1.20 m high |none |$10.00 |— |1 item, up to 15 kg|

Indoor rents are the regular ground-floor rents at 50 Frobisher Drive. Drive-up rents are the in-store rents at 329 Stirling Avenue. Rents are for one month before 13% tax. Door widths and object limits are chosen. The 15 kg stays below the 20 kg that Inventory lets a person carry, wallet included.

Doors are 2.13 m high (7 feet). Rows have eaves at 2.75 m. Hall partitions stand 2.44 m high, with wire mesh up to the ceiling at 3.0 m. The 0.24 m barrel ends at 2.37 m. All chosen.

### Row layout

Work out doors from each row's measured length L and width W, in this order.

1. n = floor((L − 0.6) / 3.048), the number of 3.05 m modules. The rest is blank panel, split between both ends.
2. If W is under 8 m, both long sides hold 10-foot-deep units. From 8 m, one side holds n `S200`. From 11.5 m, both do.
3. On a 10-foot-deep side, every third module is split into two `S50`. The other modules are `S100`.

Example: a 68.2 m row 6.0 m wide has n = 22. Each side has 14 `S50` and 15 `S100`, so 58 units in all. The shortest row, 20 m, has n = 6. Below 3.648 m, n is 0 and the row is refused.

The split and the deep side, which faces the wider aisle, are inferred. If the measured width is too small, shrink both depths in proportion, at most 0.30 m, at the 5.5 m shed. If it is larger, close the space between.

### Hall layout

Unmeasured halls are inferred. The number of units is floor(floor area × 0.62 / 7.2). The 0.62 is the chosen rentable share, and 7.2 m² the average of the chosen mix: 20% `S25`, 35% `S50`, 30% `S100`, 10% `S150` and 5% `S200`. Corridors are 2.1 m wide and run in loops. No door is more than 45.7 m from an entry or fire exit.

### The live building, 368 Phillip Street

This is OpenStreetMap building 133938886, an L of 1,044 m² with its floor at 8.61. Locally, u runs west from corner (182.84,−889.59), and v runs south.

`x = 182.84 − 0.8954u + 0.4477v` and `z = −889.59 + 0.4452u + 0.8942v`.

The long wing is u 0 to 44.05 and v 0 to 16.9. The east wing is u 0 to 17.0 and v 16.9 to 34.5. The one public door stays where it is, at (179.13,−859.03), which is u 17.0, v 25.7. The outside gains only the maroon canopy, a sign and one fire exit. Today's slope up to the door stays.

No floor plan is public, and the real business keeps the public out. The game adds a hall of units beside the racks, so that the player can rent somewhere. The audit labels the hall `invented for play` and the racks `inferred`.

|Part |u |v |What is there|
|---|---|---|---|
|Lobby |10.0 to 16.75 |22.2 to 34.2 |Counter at u 10.5, screen at (14.8,28.9), free-unit board|
|Racks |0.24 to 9.8 |17.2 to 34.2 |Four faces of 10 bays × 3 levels = 120 spaces|
|Loading room |10.0 to 16.75 |17.2 to 22.0 |Four trolleys|
|Keypad door `K1` |13.0 |22.0 |1.5 m wide, lobby to loading room|
|Corridor 1 |2.34 to 41.7 |3.29 to 5.39 |Doors of ranks A (north) and B (south)|
|Corridor 2 |2.34 to 41.7 |11.49 to 13.59 |Doors of ranks C (north) and D (south)|
|Links |0.24 to 2.34 and 41.7 to 43.8 |3.29 to 13.59 |Join both corridors|
|Fire exit `X1` |43.9 |4.34 |West wall, 1.0 m wide, opens outward to (144.45,−865.65), ground 8.518|

From u 0.24 the racks need 1.2 + 1.8 + 2.4 + 1.8 + 1.2 = 8.4 of 9.56 m across, and 15.0 of 17.0 m along. The spare strip lies behind the counter's staff door, with a 1.0 m aisle across each end. Ranks and corridors take 16.40 of the long wing's 16.42 m.

Each rank has 25 grid steps from u 2.34 to 40.44.

|Rank |Depth |Units |Numbers|
|---|---|---|---|
|A |3.05 m |12 `S100`, then 1 `S50` |101 to 113|
|B |4.57 m |12 `S150`, then a blank panel |201 to 212|
|C |1.52 m |25 `S25` |301 to 325|
|D |3.05 m |23 `S50`; steps 7 and 8 are the opening to the loading room, u 11.48 to 14.53 |401 to 406 and 407 to 423|

That is 13 + 12 + 25 + 23 = 73 units.

### The roll door

The door is one ribbed steel curtain on a sprung barrel, lifted by hand. It is a new stock named `curtain` for `exterior-door-family`, 0.80 to 3.05 m wide, at that family's fixed height of 2.1336 m. Ribs are 19 mm deep and 76 mm apart (chosen). Its mass is 5 kg per m² plus 4 kg for the bar, 2.64 × 2.13 × 5 + 4 = 32 kg (chosen). Springs carry it, so a door stays wherever it stops.

Press E once within 1.20 m of the latch. Times are chosen.

|Moment |Own lock on |No lock on|
|---|---|---|
|Hand on lock or latch |0.30 s |0.30 s|
|Key turned, lock off and in the pocket |0.90 to 1.20 s |skipped|
|Latch free, others can see the door is open |1.45 s |0.55 s|
|Curtain moving |1.45 to 3.05 s |0.55 to 2.15 s|

E on an open door closes it: hand on rope at 0.30 s, bar down at 1.70 s, latch in at 1.95 s, and lock on at 2.55 s if the player carries it. The player can keep walking.

- **Cancel.** Moving more than 1.20 m from the latch stops the door at its present height, or leaves the lock on. E carries on from there.
- **Reverse.** E while the curtain moves turns it round within 0.10 s.
- **Early press.** An E in the last 0.20 s runs at the end.
- **Something in the way.** The closing bar stops on contact and rises 0.10 m, without hurting or moving anything.
- **From inside.** The latch always opens from inside. A lock cannot go on while a person or animal is in the unit.
- **No key.** The lock rattles at 0.30 s and E ends at 0.65 s.

**Cars inside.** Today a driver gets out 1.61 m beside the car's centre and needs 0.33 m more. A 3.00 m unit gives only 1.50 m, so nobody could leave the car. In a unit, getting out puts the driver 0.90 m outside the open door, and E there gets back in.

A container has two steel leaves, 1.17 m each. E turns the key by 1.20 s, swings the handle by 1.80 s and opens the right leaf by 3.60 s. A second E opens the left leaf. A leaf stops when it touches a person.

### Keypads, codes and gates

A code has four digits and is unique at its site. Never issue 0000 or 1234. The player's own code is in the rental panel and is entered with one press.

E at 0 s, first digit at 0.30 s, then one digit every 0.25 s, Enter at 1.30 s. The green light shows until 1.80 s, and then the gate or door acts. Without a code, E opens a panel with buttons 1 to 9, 0, Clear and Enter, in that order. Digit keys 1 to 9 and Esc already work in panels; add 0 and Backspace. In a car, E at a pad in reach comes before getting out.

A wrong code shows red for 0.50 s. Three in 60 s lock the pad for 60 s and send `padAlarm`. With 56 codes in use, one guess in 179 succeeds.

**Hours.** Codes work from 6:00 to 22:00 every day. Otherwise the pad shows "Opens at 6:00". Leaving never needs a code: the gate opens for any car or person 3 m inside it for 0.5 s, and `K1` and `X1` push open.

**The rolling gate** is 7.32 m wide and moves at 0.30 m/s. It opens fully, stays until nothing has crossed its line for 10 s (chosen), then closes. The gate stops on contact, backs 0.30 m and waits 1.0 s. A driver reaches the pad within 1.50 m (chosen).

**`K1`** is a steel door that opens in 1.0 s, stays open 5 s and closes in 1.5 s (chosen). It stops on contact. Until milestone 4 lets the player rent, it opens without a code.

### Rent, bills and lateness

|Line |Amount |Source|
|---|---|---|
|First month, full |from the size table |regular rents|
|Administration, once |$29.00 |329 Stirling Avenue|
|Lock and two keys, once |$18.00 |chosen|
|Late fee, once for each unpaid month |$20.00 |chosen|
|Tax |13% of the sum, rounded to a cent |`economy`|

A first `S25` costs 76.37 + 29.00 + 18.00 = $123.37, tax $16.04, total $139.41 by card. Economy rounds cash to 5 cents, so $139.40 in cash. A rack space costs only 10.00 + 1.30 = $11.30. The player starts with $45.00, enough for a rack space but not a unit.

Rent falls due at 9:00 on the same day of each month, or the last day of a shorter month. Automatic payment is on by default for card rentals and needs the player's debit card on them that day. A holder may leave at any time with the unit empty and unlocked, without a refund for a part month (chosen).

Unpaid rent follows local calendar days, counted from the oldest unpaid due date:

|Day |What happens|
|---|---|
|0 |A notice says the rent is due and how to pay|
|5 |The late fee is added and a notice sent|
|8 |The code stops working. A red lock is fitted over the holder's lock. The holder can still walk or drive out|
|60 |A notice with the sale date is taped to the door and sent|
|75 and after |The unit is sold on the next Saturday at 11:00|

Days 5 and 8 are chosen. `messaging-backend` only carries texts between people who know each other, so this item saves its own notices, shows each for 4 s with `connections.notify` and lists them in the rental panel. Before milestone 7 an unpaid bill only waits. If someone is inside on day 8, the red lock waits. Paying the whole debt at the counter, screen or rental panel restores everything at once.

Example: rent an `S25` on 6 October 2026 and never pay again. Rent is due on 6 November, the fee comes on 11 November, the red lock on 14 November and the notice on 5 January 2027. Day 75 is Wednesday 20 January, so the sale is on Saturday 23 January. By then three months are owed, each $76.37 and $20.00 plus $12.53 tax: 3 × 108.90 = $326.70.

**What a sale takes from the player.** Keys, cards, documents, photographs, anything an unfinished quest needs and any vehicle wait at the counter for ever, free of charge. Everything else is sold. Money above the debt goes to the player's bank account.

### Who holds which unit

Occupancy is 77% at every site: 56 of 73 units at Phillip Street. Its racks follow the student year (chosen): 114 of 120 full from May to August, and 72 from September to April.

1. Give each of the 1,000 households in `population.json` a number from `seed('storage:' + household)`. One hundred, or 10%, hold a unit from the start (chosen).
2. Only `h0001` and `h0002` have homes on the live map, and they rank 211 and 219. Give both a unit, then the lowest 98. Put 30 of the 100 at Phillip Street, these two included, and spread 70 over the other sites by unit count, largest remainder first.
3. Other rented units and rack spaces have no name yet. The first time one is opened, billed late or visited, take the next household in the same order and save it for good. Nobody gets a second until every household has one.

Each month 1 in 18.5 rentals ends and new ones restore the occupancy, at 3:00 and never in an open, watched or player's unit.

### What the units hold

Pick one of these for each rental from its own seed. Shares are chosen.

|Kind |Share |Typical contents|
|---|---|---|
|Between homes |30% |Boxes, couch, bed frame, mattress, lamps, rug|
|Too much stuff |25% |Boxes, chairs, old television, toys, small shelves|
|Seasons |15% |Skis, winter tires, patio chairs, decorations, bicycle|
|Small business |12% |Shelves, stock boxes, tools, folding tables, signs|
|Student |10% |Plastic bins, mini-fridge, desk, desk chair, bicycle|
|From a relative |5% |Dark wood furniture, china, photo albums, a clock|
|Nearly empty |3% |One to three objects|

Except for the last kind, a unit holds 40% to 95% of its object limit, drawn evenly: 12 to 28 in an `S100`. Moving boxes are 0.41 × 0.32 × 0.32, 0.46 × 0.46 × 0.41 and 0.46 × 0.46 × 0.61 m (chosen).

Place large pieces against the back and sides first, then boxes in stacks of at most four, heavy ones low. In units 3 m wide, leave a path 0.60 m wide to the back. Keep 0.02 m between objects and 0.15 m behind the curtain. Drop an object after 20 tries.

Contents are planned from the seed. The first accepted press on the door makes them real, in one Inventory batch, before the hand reaches the lock at 0.30 s. Then build their shapes at most eight per update, front row first. The latch is free at 0.55 s at the earliest, 33 updates later, so 50 shapes are ready before a gap shows. After that the unit is never planned again.

When `storedCars` from `sports-and-performance-cars` lists a car as `unit`, give it an `S200` of its own at the nearest open site.

### Residents' visits

Each household visits about once in 30 days, twice as likely on a Saturday or Sunday, between 9:00 and 20:00 (chosen). A visit lasts 8 to 25 minutes. The visitor enters the code, opens the door, carries one to four real things in or out, locks and leaves. They carry only what Inventory lets a person hold: 20 kg in all and 1.2 m long. The home code runs the bodies of `h0001` and `h0002`, so those two do not visit until a routine planner exists. With 56 units, expect about 1.9 visits a day at Phillip Street.

A visitor who finds the lock broken or a thing missing stops, looks for 4 s and files a theft report. `container-contents` decides which missing things they notice. If the player is inside, they stay 3 m away, tell the player to leave and remember it.

The report is this item's own saved record. The holder also gets a resident `fact`, because a memory's `objects` accepts only IDs that the resident model knows. Today's code has no trespass rule, fines theft only for cars, and its police and gossip handle only the station shove. The crime items will read these reports.

### The rack counter

Racks work in office hours, with one attendant: 8:30 to 17:30 Monday to Saturday and 9:00 to 16:30 on Sunday.

Press E at the counter with an item in hand or on the back. The attendant takes it at 1.0 s, prints a tag at 3.0 s and walks to the first free space. Fetching starts when the player asks. Either trip takes 20 s of handling plus the path there and back at 1.3 m/s. The farthest space is under 25 m away, so the longest trip is 20 + 50 / 1.3 = 58 s. The item waits on the counter for 2 minutes, then goes back free.

The attendant refuses, by name, an item over 15 kg or too large, a living thing, food that spoils, fuel or fireworks, a weapon and anything known to be stolen (chosen).

### Breaking in

The latch and its lock together have 100 condition points. A blow of 30 damage with a tool costs 15, so six leave 10 and the seventh breaks it. Below 25 the latch is bent and takes twice as long to slide. This is the rule in `building-access-and-locks`. A bolt cutter takes 4.0 s (chosen).

A blow carries 40 m, the curtain 25 m and a container leaf 20 m (chosen). Perception takes 16 m off for each wall, so two walls leave 8 m of a blow. Until `chain-link-fences` adds its mesh layer, a fence counts as a wall for both sight and sound.

A car that hits a curtain below 3 m/s stops with no mark. From 3 to 9 m/s it dents the curtain up to 0.15 m and the door jams at half height. Above 9 m/s the curtain leaves its guides and shares the car's momentum: a 1,480 kg sedan at 10 m/s keeps 1,480 × 10 / 1,512 = 9.8 m/s, and then hits what is inside. Partitions and containers do not move. All chosen.

A broken door hangs until staff fit a new lock at the next 9:00, or a new curtain on the third morning. The holder gets a new key.

### Sales

The player's own unit is sold under the rule above. Residents' rentals reach a sale at 0.5% a month, 56 × 0.005 = 0.28 at Phillip Street, only in the two lowest income bands. In 20% of cases the holder pays that morning and the sale is called off. All chosen. Residents' rent and bids are only records here, because few residents have an Economy account.

- A notice at the door and the board announce it a week before.
- At 11:00 an attendant cuts the lock and raises the door. Two to six buyers and the player look for 60 s from outside a tape.
- Bidding starts at $20. Steps are $10 up to $200 and then $25. E bids the next step.
- Each resident buyer has a private limit: the resale value of what can be seen from the door × an even draw from 0.3 to 0.9. A buyer bids 1.5 to 4.0 s after being outbid.
- After three calls 3 s apart without a bid, the last bidder wins.
- The winner pays at once by cash or card, plus tax. If the player cannot pay, the next highest buyer gets it.
- The winner has 48 hours to empty the unit. What is left goes to the site.
- Photographs, letters and identity papers go to the counter for the old holder.

### Light, sound and air

Hall corridors are lit in zones of 8 m that turn on within 0.3 s of movement and off after 5 minutes. Residents see by the room's baked light map, so its reading must follow the zones. Aim for 100 lux at the floor when on and 5 when off. Rows have a wall lamp every 12 m, lit from sunset to sunrise, with at least 5 lux mid-aisle. Halls stay at 18 °C. Drive-up units and containers follow the outdoor temperature. All chosen.

## States and edge cases

### Unit states

`vacant` → `rented` → `overlocked` → `noticed` → `sale` → `clearing` → `vacant`. Payment turns `overlocked`, `noticed` and `sale` (before the first bid) back into `rented`. A holder who leaves goes straight to `vacant`. `broken` and `open` are separate marks that any state can carry. Staff shut open vacant units at 22:00.

### Interrupted, failed or late

- **Renting.** Economy and Inventory save separately, so save the intended rental and its serial first, then pay, then hand over lock, keys and code. On loading, `economy.receipt` for that serial says whether to finish or drop it. Pressing twice pays once.
- **Last free unit taken** while the panel is open: refuse and show the new count.
- **Reload while a door moves.** It loads open if the latch was free, otherwise shut and locked. A gate loads shut unless something is in its line.
- **Contents.** One batch registers whole or throws, so the save holds either the seed or the full set. Retry on the next update; after 0.50 s the door stays shut and warns once. If only shapes fail to load, plain boxes stand in.
- **A site's shapes fail to load.** Show the shell with shut doors and no prompts.
- **Late results.** Every load carries its start number. Free older results.
- **An error in `update`** releases this feature without saving, so call `ctx.checkpoint()` after each change.
- **Rooms unload** about 55 m from their doors and are rebuilt. Attach doors and objects again from `rooms.rendered` and free them in `room.cleanup`.
- **Turning this item off** (a QA call; the host can only stop everything) returns building 133938886 to its present interior in one update, removes everything it added and keeps the records. Anyone inside is moved to the public door.

### Moments that could go wrong

- The player loses the key. In office hours staff cut the lock and sell a new one for $18.00 and tax.
- The player stores something stolen. The item keeps its true owner. Police may later open the unit through `search`.
- Things dropped in somebody else's unit stay the player's. At 22:00 staff take things from vacant units to the counter.
- The player parks in a unit and shuts the door. The car keeps its place and damage. The door does not close with the car within 0.10 m of the curtain.
- Power cut (only a test fault today). Codes and lamps are off. Gates and `K1` open by hand from inside.
- Fast clock changes. Bills and notices come in date order, and a sale waits for the next Saturday at normal speed.

### Weather, season and time

`surface-weather-layer` puts snow on roofs, aisles and boats. Rain is loud on row roofs and faint in halls. From June to August yards hold half as many boats and trailers (chosen). Around 1 May and 1 September the racks change by at most eight items a day.

### What is saved

Site records only for what changed: rentals, codes, named households, lock and door state, debts, sale records, rack spaces, opened units and the last visit of each. Objects, money and cars are saved by their own systems. The limit is 40,000 bytes. Estimates to measure in milestone 5: a rental takes 160 bytes and an opened unit 60, so 193 records and 93 opened units take 36,460.

## Interfaces

Use the usual folders for this ID in `src/things/`, `tools/things/` and `public/assets/things/`. Register through `setup(ctx)` with `version: 1`, `accepts`, `save`, `ctx.signal` and `ctx.onCleanup`. Name a feature in `requires` only when its code folder exists. A missing name or an error in `setup` stops every feature and the map, so catch errors and start with the present interior.

### What this item provides

`ctx.get<Storage>('self-storage-facilities')` offers the calls below to features that name it in `requires`. None exists today. Values are copies. Unknown names and kinds are refused.

- `sites(city?)` and `read(site)` give outline, gate, pads, office hours, families, evidence and whether it can be reached.
- `units(site, filter)` and `unit(id)` give size, state, door pose, room box, `open`, `broken` and what the asker may know. Only staff, police and the holder see the holder's name.
- `quote(site, size)`, `rent(actor, site, size, tender, serial)`, `leave(actor, unit, serial)`, `payDebt(actor, unit, tender, serial)`.
- `enter(actor, pad, code)` answers `open`, `wrong`, `closed`, `suspended` or `locked`.
- `visit(household, unit, reason)` books a resident's visit and returns a cancel function.
- `cut(lock, actor, tool)` removes or damages a lock.
- `search(unit, authority)` opens a unit for the police and leaves a notice.
- `place(unit, car)` and `release(unit, car)` hold a vehicle.
- `gateLog(site, from, to)` lists codes used and pad alarms, but nobody who slipped in behind.
- `setContents(unit, plan, producer, serial)` lets a story or crime fill a unit that has never been opened.
- `observe(fn)` queues `rented`, `left`, `opened`, `closed`, `entered`, `padAlarm`, `breached`, `overlocked`, `noticed`, `restored`, `saleStarted`, `sold`, `calledOff`, `racked`, `fetched` and `visitEnded`, once each, for the next update. Remove a listener that throws, and warn about one that takes over 1 ms.

### For other items

No wishlist item depends on this one. Related items get hooks:

- `lock-picking` uses `cut` and the lock's condition. `crime-burglary` and `heist-planning` use `units`, `gateLog`, `setContents` and `observe`.
- `box-trucks-and-moving-rentals` uses the aisles and `visit`. `building-elevators` serves the upper floors.
- `sports-and-performance-cars` uses `place`. `commercial-unit-tenancy` and `business-hours-and-staffing` later take over the office hours and attendant.

### What it uses

The two dependencies have specs and no code yet, as have `chain-link-fences`, `container-contents`, `pick-up-and-hold` and `vehicle-framework`. The rest exists today.

- **Building shell generator.** Use `planShell`, `stageShell`, `shell`, `applyShellState` and `onShell`. Until it exists, `shell.ts` here builds the same rows and halls.
- **Building access and locks.** It gives self-storage separate gate, stall and unit scopes. `bind` each site, with one lock for each pad and unit, and ask `decide` who may pass. This item checks the code and the rental and hands that over as proof. That spec names no keypad, so this item supplies the `code` credential. Until it exists, `access.ts` answers from the rental record.
- **Exterior door family.** Add the stock `curtain` in `commercial.ts`, `fit.ts`, `mechanism.ts` (its saved stock names), `operator.ts` (lifting by hand; only motors move a curtain today), `tracks.ts`, `graphics.ts`, `parts.ts`, `damage.ts` and `sound.ts`. The powered `rolling` stock, 1.72 to 5.05 m wide, stays unchanged. `X1` is the `service` stock with `exitOnly` and a `credential` that refuses from outside. `door-handling` owns the hand and the press.
- **Chain-link fences.** `registerRun` with the site outlines, family `industrial-barbed-kitchener` or `industrial-barbed-waterloo`, and one rolling gate. Until it exists, `fence.ts` here makes posts, mesh, a solid barrier and the gate. `K1` is this item's own door.
- **Inventory.** Place loose objects with `{anchor: unit, city, room, level, xyz, q}`, because `at` lists by anchor alone. A rack space is a `bin` with a 15,000 g limit and a count of 1. Keys are definitions with `credentials`. `closure: 'locked'` guards only what is nested in a parent, so `access.ts` enforces the red lock. Only an object's own provider may `give` or `sell` it. So a sale is one payment, then one `give` per provider with the old owner as actor, saved as a list and finished on loading. Things put aside use `move`; `lodge` needs a loss case. Every `register` rebuilds and saves the whole journal. `container-contents` measured 3 to 9 ms for 19 objects in a young game and a median of 64 ms, 143 at most, in a full one. Several small batches cost more, so use one until its milestone 4 fixes this.
- **Container contents.** Use its objects and its rule for what an owner notices. Until it has code, use plain moving boxes and this item's own definitions, and treat every missing object over $20 as noticed.
- **Pick up and hold.** Until it exists, E inside an own open unit offers "Put in" and "Take out", using the first free place.
- **Economy.** `registerPrices` at every start, then `quote` and `settle` for the first bill. Open one `till` account for each operator as actor `world`; cash sales need that kind. A `schedule` has a fixed end, no cancel and no tax, so on each due date this item calls `issue` as the operator, with tax inside the cents, and automatic payment calls `pay` as the player with the card. Read the day steps from `obligations`.
- **Resident model.** Use `seed` and household records. The attendant is one of the 161 adults marked `between jobs`, with a saved `assignment`. No routine planner exists, so this item makes the bodies of attendant, visitors and buyers, joins each to its person with `bind` so that others can see and hear it, walks it in from out of view and releases it. The player can talk only to people in `crowd.selected`, so until `crowd.ts` gets the `guests` hook in `personal-records` these bodies answer only E at the counter.
- **Perception.** `emit` with serials from 1. `bang` and `rattle` are not among its sound kinds, so always pass the range `R`, or the event is refused. It decides who noticed.
- **Vehicles.** Today's `Car` records with `store` and `unstore` in `src/driving.ts`. `physics-and-ragdoll` saves a moved car's place and `damage-model` its marks. Cars have no fuel.

### Existing code to change

- `src/interiors.ts`: in `buildInterior` add `if(storagePlace(r.l.b.id))return storageInterior(r)` before the shop line.
- `src/levels.ts` needs no change: `storeys` already gives this building one level. The new builder sets `r.h`, `r.headroom` and `r.soffits` for ceilings at 3.0 m, and 4.2 m over the racks. Today's is 3.37 m.
- `src/lighting.ts` and `fixedRooms` in `night-light-rendering`: this building already has a baked map, `133938886_1.webp`, of the old interior. Bake the new one with `tools/lightmaps.mjs` under a second name and choose by interior.
- `src/buildings.ts`: draw the canopy and sign after the generic walls. A skin chosen like `clubSkin` would replace the whole outside.
- `src/layout.ts`: the public door stays the only entry. Cut `X1` with `exteriorOpening`, hide its automatic glass leaves, and keep the steel leaf shut when this item is off.
- `src/driving.ts`: `landing` and `nearby` for a car in a unit. `src/physics.ts`: floor heights of rows.
- `title` in `src/interiors.ts` and the phone directory show the real business name today. Show the invented one.
- `src/things/world-streaming/local.ts`: stage and release a site with its cell.
- `src/connections.ts`: the panels, 0 and Backspace. `src/main.ts`: `walk.storage` for tests.

Swap the live building's interior in one update, by unloading and loading the room, and undo it all on failure. The old interior stays as the fallback, and `tools/map.mjs` needs no change. Keep these tests passing: `home`, `commercial` and `damage` in `exterior-door-family`; `city`, `commerce` and `ledger` in `economy`; and `rooms`, `reconstruction`, `world-streaming`, `night-light-rendering`, `interaction-arbitration` and `inventory-and-ownership` in `tests/`.

## Coverage

### Fifteen sites

OpenStreetMap has 11 places, one with two features. One more building is mapped only by name, two come from code 531, and one from the city's outlines and a directory: 11 + 1 + 2 + 1 = 15.

|ID |Address |Centre (x,z) |Evidence |Rows |Units|
|---|---|---|---|---|---|
|`phillip` |368 Phillip St, Waterloo |(170,−872) |OSM, live |hall |73 + 120 racks|
|`belcan` |70 Belcan Pl, Waterloo |(655,−2592) |OSM |2 rows, hall 2,700 m² |26 + 232 = 258|
|`hayward` |176 Hayward Ave |(5938,5020) |OSM and code 531 |15 rows |826|
|`victoria` |1545 Victoria St N |(8390,−160) |OSM and code 531 |1 row, 5 halls 7,209 m² |26 + 620 = 646|
|`shirley` |2444 Shirley Dr |(9280,−1130) |code 531 |10 rows |349|
|`fairway` |555 Fairway Rd S |(7770,5665) |code 531 |6 rows, hall 2,701 m² |224 + 232 = 456|
|`weber` |409 Weber St W |(3245,849) |OSM |hall 10,908 m² |939|
|`stirling` |329 Stirling Ave S |(4571,3520) |OSM |hall 6,379 m² |549|
|`overland` |49 Overland Dr |(5712,4499) |OSM |3 storeys × 3,823 m² |987|
|`queen` |675 Queen St S |(3790,3117) |OSM name |2 storeys × 3,177 m² |547|
|`ottawa` |50 Ottawa St S |(5562,3208) |OSM |quarter of 10,147 m² |218|
|`gage` |240 Gage Ave |(2099,2648) |OSM |1 row, 28 containers |42 + 28 = 70|
|`hofstetter` |Hofstetter Ave |(9790,5120) |city outlines, directory |96 containers |96|
|`manitou` |110 Manitou Dr |(7544,6499) |OSM |office, 16 containers |16|
|`lancaster` |351 Lancaster St W |(4635,−16) |OSM |office only |0|

That is 6,030 units, 1,493 of them in rows, plus 120 rack spaces. Hofstetter's 96 and Gage's 28 lie inside counts by eye of 90 to 100 and 25 to 30. Manitou's 16, Ottawa's quarter and Weber's single storey are inferred. Use the city's two storeys for Queen, not OpenStreetMap's four.

`audit.mjs` in the tools folder must print this table, each site's size mix and every evidence label.

**Not placed.** Keep 20 Shirk Place, 37 sheds without an operator, and 14 more directory addresses in `candidates.json`.

### Where they can be played

Today's playable ground is a circle of 1,300 m around (−21.24,30.51). Only `phillip` is inside. The others ship as data, are shown on isolated pages, and come into play when `world-streaming` brings ground there.

Placement data has three families: `sites`, `rows` (outlines with facing and evidence) and `yard` (gates, pads, lamps, stored boats).

### Names

Five invented operators run the sites: Blue Hasp Storage (`phillip`, `manitou`, `gage`), Long Aisle Self Storage (`hayward`, `victoria`, `overland`, `queen`, `ottawa`), Tallowood Storage (`weber`, `stirling`, `fairway`), Cedar Latch Storage (`shirley`, `belcan`, `lancaster`) and Harbour Row Containers (`hofstetter`). Kitchener's Business Directory has none. Search Waterloo and Ontario names before release. All signs show 519-555-0146.

### Variants

Roll doors in five colours, by site: maroon (`fairway`, observed), orange (`fairway` hall, observed), and blue, white and dark green elsewhere (inferred). One container in four colours, four padlocks and one red lock. Row roofs: white metal, the same with solar panels (`hayward`), green shingle (`shirley`), brown shingle hip (`fairway`) and red ribbed metal (`gage`). Three stored vehicles: a covered boat on a trailer, a travel trailer and a covered motorhome. Counted by eye: 20 at `hayward`, 20 at `shirley`, 12 at `belcan` and 8 at `victoria`.

### The kit yard, for tests only

It is 24 by 20 m on the soccer field, centred at (588.2,172.3), only with `?qa`. The floor is −2.135 at the centre and falls 0.006 m for each metre east and 0.013 m for each metre south. Each building stands level at its highest corner, so sills rise at most 0.19 m, with a 1.0 m ramp. No wall, tree or water is in the kit or its approach. The kits of `tow-and-impound-yards`, `heavy-industrial-yards` and `chain-link-fences` use the same place, so refuse to start two.

- Fence corners (576.2,162.3), (600.2,162.3), (600.2,182.3) and (576.2,182.3).
- **Row N**, six `S200`, `N1` to `N6`: x 577.50 to 595.79, z 162.9 to 169.0, doors on the south side. Door centres are x 579.02, 582.07, 585.12, 588.17, 591.22 and 594.26.
- **Row E**, doors on the west side at x 597.0, 3.05 m deep, z 169.50 to 181.69. `E1` and `E2` are `S100` with centres z 171.02 and 174.07. `E3` to `E6` are `S50` at z 176.36, 177.88, 179.41 and 180.93.
- The gate opens from (584.5,182.3) to (591.82,182.3). Its leaf slides east along the inside to x 599.14, so the west side clears first.
- The pad stands at (584.6,187.5), 1.07 m high for drivers, with one at 1.40 m on its other face for people on foot.
- An office block from (576.5,178.0) to (579.5,181.6), and one container at (578.5,174.0), doors facing east.

An SUV (`body` 1) 1.93 m wide in line with x 586.2 needs the gate clear to 586.2 + 0.965 + 0.6 = 587.77, which is 3.27 m or 10.9 s after it starts.

## Art direction

The look is orderly and dull, and personal behind each door. Outside: ribbed white metal, faded doors, tire marks and weeds. Inside: polished concrete, white partitions, bright doors and mesh.

The reference is the present `rolling` door at 3 m. The new curtain is the same metal, thinner, with real ribs and a visible roll. One Blender script makes all models as GLB. `material-library` supplies the surfaces.

Unit numbers are 0.10 m high, black on white, left of the door at 1.60 m. The gate sign gives name, hours, telephone and "Code required" in English and French.

|Part |Near |Middle |Far|
|---|---|---|---|
|Door with guides, latch, lock and number |1,400 triangles to 15 m |220 to 45 m |24|
|Row shell, each |1,200 at all distances | | |
|Container |3,000 to 15 m |600 to 60 m |60|
|Contents of one open unit |12,000 to 15 m |3,000 to 45 m |not drawn when shut|
|Covered boat, trailer or motorhome |2,500 to 20 m |600 to 60 m |120|
|Rest of a yard or lobby |10,000 to 30 m |3,000 to 80 m |800|

At 1280×720 with a 56° view, half a pixel is 11 mm at 15 m and 33 mm at 45 m. Ribs 19 mm deep drawn as a flat sheet at half depth are off by 9.5 mm. The far level keeps outlines within 33 mm.

**Worst view, an aisle at `hayward`.** The aisle is 7.5 m wide, and doors average 2.3 m apart. That puts 26 doors within 15 m, 53 more within 45 m and 747 beyond.

- Doors: 26 × 1,400 + 53 × 220 + 747 × 24 = 65,988.
- Shells: 18,000. Three open units: 36,000. Yard: 10,000.
- Boats and trailers: 19,600. Total: 149,588 triangles in each of the main and shadow passes. The limits are 160,000 each, in 36 main and 18 shadow draws.

On phones, with near to 8 m and middle to 24 m: doors 42,020, shells 4,500, one open unit 6,000, yard 4,000, vehicles 2,400. That is 58,920 of a limit of 65,000, in 18 draws.

**The live hall** from the middle of corridor 2: 40 near and 12 middle doors, shell 12,000 and one open unit 12,000 = 82,640.

Instance doors, shells and containers. A shut unit draws nothing inside. Limits are chosen, none measured.

**Textures.** Four sets of 1024×1024 maps (metal and doors; hall and lobby; containers, vehicles and yard; locks, pads and signs), each with colour, normal and roughness in KTX2. Twelve maps of 1,398,128 bytes make 16,777,536 bytes, 16.0 MiB. Phones load 512, about 4.0 MiB.

**Sound.** Real recordings: curtain up and down, latch, padlock, container bar and leaf, pad beeps, gate motor, trolley, lamp relay, struck lock.

**For every player.** Pad lights show a tick or a cross. Every beep has a caption. Panel text is at least 18 px high at 1280×720, and every choice has a key and a button.

## Milestones

```json
[
  {
    "title": "Drive-up row, hand-lifted roll door and the kit yard",
    "goal": "Build the row rule, the curtain door with its lock and timings, the container and the kit yard, with units that open onto empty rooms and never trap anyone."
  },
  {
    "title": "Keypad gate, codes, opening hours and leaving",
    "goal": "Add the pads, codes, rolling gate and hours, so a code opens the gate and everyone inside can always leave."
  },
  {
    "title": "The live building at 368 Phillip Street",
    "goal": "Replace the generic interior of building 133938886 with the lobby, keypad door, 73 units, loading room and racks."
  },
  {
    "title": "Renting a unit and keeping things in it",
    "goal": "Let the player rent, pay, store objects or a car, and leave again, with monthly rent and everything in its place after a reload."
  },
  {
    "title": "Residents' units, their contents and their visits",
    "goal": "Give rented units to real households with fitting contents, let holders come and go, and make a break-in heard, found and repaired."
  },
  {
    "title": "The rack counter and its attendant",
    "goal": "Let an attendant take, tag, shelve and bring back single items in office hours."
  },
  {
    "title": "Unpaid rent, the red lock and Saturday sales",
    "goal": "Run the steps from late fee to sale, protect what the player must not lose, and let residents and the player bid."
  },
  {
    "title": "All fifteen sites, detail levels and speed",
    "goal": "Place every site with its evidence, and prove that detail levels match and the busiest yard keeps to its limits."
  }
]
```

## Acceptance checks

### Setup for every check

No check here has been run in the game. Node scripts gave positions, ground heights, free standing points and unit counts. None can be set up today: each milestone brings what its checks need. Use the capture harness at 1280×720 with seed 17. Unless a check says otherwise, `when` is `2026-10-06T10:00:00-04:00` and `sky` is `Clear`. Milestone 1 delivers `node tools/things/self-storage-facilities/check.mjs CASE OUTPUT`, a capture adapter registered with `registerCapture('self-storage-facilities', adapter)`, and a `walk.storage` QA handle with `kit(options)`, `enable(on)`, `state()`, `unit(id, fields)`, `item(definition, place)`, `money(cash, bank)`, `drive(body, pose, speed)`, `person(id, pose)`, `strike(unit, damage)`, `visit(unit, household)`, `bids(list)` and `fault(name)`. A field works from the milestone that builds what it sets. `money` also puts the debit card in the player's wallet. `drive` gives its car a numeric `x/z` key, by which the physics save finds it again.

`when` must end in `:00` seconds with Toronto's offset. One tick is 1/60 s and video keeps every second tick. The harness holds the game clock still, so checks that wait on it call `walk.clockQA.unpin()` or `skip` on `walk.clockQA.live()`. Repeat a skip that answers `interrupted`, with a new `id` each time. Reloads and Backspace need a separate browser script, which prepares the kit again. Hold other people and traffic still unless a check names them.

Views use the player camera unless marked fixed. Positive pitch looks down.

- **KU**, in front of `N2`, near its latch: (583.0,169.9), yaw 0, pitch 0.
- **KP**, on foot outside the gate: (588.2,189.0), yaw 0, pitch 0.05.
- **KW**, fixed: from (612, y 6.4, 196), yaw 0.785, pitch 0.259, toward the kit's centre.
- **LO**, outside the live door: (172.86,−855.92), yaw −1.109, pitch 0.03, 7 m from the door.
- **LL**, just inside the lobby: (180.20,−859.57), yaw −1.109, pitch −0.03.
- **LK**, at `K1`: (181.59,−863.06), yaw 0.464, pitch 0.
- **LH**, in front of unit 316: (165.15,−866.95), yaw 0.464, pitch 0.
- **LE**, fixed, down corridor 2: (151.74, y 10.21, −860.12), yaw −1.109, pitch 0.03.
- **LW**, fixed, over the lot: (157.77, y 22, −823.52), yaw −0.433, pitch 0.262. The one roof below it is at 11.7.
- **HA**, `hayward`'s flat page: eye 1.6 m up in the middle of the longest aisle, looking along it. **HW**: 40 m up at the south-east corner, toward the centre. The adapter prints both.

### Rows and doors

1. Milestone 1, player view. At KU with the player's lock on `N2`, press E at 1.00 s. Expect the lock off at 2.20 s, the latch free at 2.45 s and the curtain fully up at 4.05 s, each ± 0.05 s. The opening is 2.64 ± 0.01 m wide and 2.13 ± 0.01 m high, with the roll visible above. Hold W for 1.0 s, press E and expect the door shut without the lock, because a person is inside. Press E again and walk out.
2. Milestone 1, wide view. Capture KW with all doors shut, then with `N1`, `N4`, `E2` and `E5` open. Expect 12 numbered doors, 6 + 2 of 2.64 m and 4 of 1.07 m. No daylight may show between a shut curtain and its guides.
3. Milestone 1, edge cases. At KU press E at 1.00 s and walk back 1.5 m at 1.50 s. Expect the lock still on. Repeat and walk back when the curtain is half up. Expect it to stay there, and E to finish it. Press E while it moves and expect it to turn round. Close on a box: expect the bar to stop, rise 0.10 ± 0.01 m and leave the box unmoved. Repeat with a resident, unhurt. Without the key expect a rattle and the end at 0.65 s.
4. Milestone 1, contact and data. Drive a 1,480 kg sedan at `N3` with `drive` at 2, 6 and 10 m/s from (585.12,176), facing north. Expect no mark; a dent of at most 0.15 m and a door that stops at half height; and a torn curtain with the car at 9.8 ± 0.2 m/s just after. Run the row rule on 68.2 × 6.0, 20 × 16, 3.65 × 6 and 3.6 × 6 m and expect 58, 12 and 2 units and a refusal. Call `enable(false)` and `enable(true)` ten times and expect the same counts of doors, bodies and listeners.

### Gate and codes

5. Milestone 2, player view. Put the player in an SUV at (586.2,188.0), facing north, with a valid code. Press E at 1.00 s. Expect four digits, the green tick from 2.30 s, the gate moving at 2.80 s and room for the car at 13.7 ± 0.3 s. Drive in without touching the leaf.
6. Milestone 2, wide view. Repeat with a second SUV at (586.2,195.0), driven by `drive`. Record KW as video. Expect both cars inside, one `entered` event and one line in `gateLog`. The gate starts to close 10 ± 0.2 s after the second car clears the line, and takes 24.4 ± 0.5 s.
7. Milestone 2, edge cases. Enter three wrong codes within 60 s. Expect a red cross each time, `padAlarm` once and a locked pad for 60 ± 1 s. Set `when` to `2026-10-06T21:59:00-04:00`, unpin and enter the code at 21:59:30 and 22:00:30. Expect `open`, then `closed` with "Opens at 6:00". Stand at (588.2,179.3), 3 m inside, at 22:05 and expect the gate to open without a code. Stand in the leaf's path and expect it to stop and back 0.30 ± 0.02 m. With `fault('power')` expect the player to push the gate open from inside.

### The live building

8. Milestone 3, player view. Start at LO and walk in, turn to LK, press E at the pad with a valid code from `unit` and walk to LH. Expect no loading pause, the floor at 8.61 ± 0.01 m everywhere inside, a free-unit board readable from LL, and each lamp zone on within 0.3 s of the player entering it. LK to LH is about 24 m.
9. Milestone 3, wide view. Capture LE with lamps on and off and LW by day and at night. LE must show ranks C and D with their numbers and the opening to the loading room. Compare LW with a capture after `enable(false)`. Outside the canopy, sign and `X1` no pixel may differ by more than 4 of 255.
10. Milestone 3, edge cases. The script walks every corridor and must count 73 units, none overlapping, all reachable, none more than 45.7 m of walking from `K1` or `X1`. Push `X1` from inside and expect the player outside at (144.45,−865.65) and no way back in. Use `fault('hall')` and expect the old interior and one warning. Call `enable(false)` with the player at LH and expect the player at the public door and the old interior in one update.

### Renting

11. Milestone 4, player view. At the lobby screen, (182.21,−857.78), set $200.00, press E, choose `S25` and pay cash. Expect $123.37, tax $16.04, cash total $139.40, $60.60 left, one receipt, a code, two keys and a lock on the door. Repeat from $45.00 and expect "$94.40 short" and no change. Pay by card and expect $139.41.
12. Milestone 4, wide view. In the kit rent `N4` and `E1`, drive the sedan into `N4`, get out and stand 0.90 m outside the door, put six boxes in `E1`, shut both and capture KW open and shut. Reload. Expect every box within 0.01 m and 1° of its place, the car within 0.05 m with its damage, and the same codes. Get back in and drive out. Outside sky and foliage no pixel may differ by more than 4 of 255.
13. Milestone 4, edge cases. Rent on 31 October 2026 by card with $1,000 in the bank and automatic payment. Expect one payment of $86.30 for an `S25` on 30 November, 31 December, 31 January and 28 February. Press the pay key twice and expect one payment. Let a resident take the last free `S150` first and expect a refusal and no money moved. Stop the page between payment and the handover with `fault('commit')`, reload and expect one payment and the unit rented. Leave with a box inside and expect a refusal. Empty it, leave, and expect the unit `vacant` and no bill the next month.

### Residents

14. Milestone 5, player view. Force units `N2` "between homes" at 95% and `N5` "seasons" at 40%. Expect at most 47 and 20 objects, a clear path of 0.60 m to the back, stacks of at most four and no object cutting into another or a wall. At KU take a still at every tick from the press until the door is open. No object may appear after the gap has reached it.
15. Milestone 5, wide view. Call `visit('E2','h0395')`, the first household in the draw, whose people have no body on the map yet. Take a KW still every 600 ticks until `visitEnded`. Expect the person to enter by code, carry an object in or out, lock and go within 25 minutes, with one copy of every object in Inventory throughout.
16. Milestone 5, edge cases. Call `strike('E2', 30)`. Expect six blows to leave 10 points and the seventh to break the lock. A resident at (590.0,194.2) must hear it, because 20.1 m + 16 for the fence = 36.1 of 40. One at (586.0,203.4) must not: 30.2 + 16 = 46.2. With the mesh layer built, the second hears it too and one 60 m away does not. Take the most valuable object, skip two days, call `visit` and expect the holder to stop for 4 s and one saved theft report naming that object, and none before. Expect the lock replaced at 9:00. Run the assignment and expect 100 households, 30 at `phillip` with `h0001` and `h0002`, and 70 elsewhere. Name 45 unnamed units through `unit`, 56 − 30 = 26 at `phillip` and 19 elsewhere, and expect 45 different households, the same after a reload.

### Racks

17. Milestone 6, player view. At (183.69,−861.31), facing the counter with yaw −1.109, hand over a backpack of 6 kg at 1.00 s with $45.00. Expect the bill $11.30, $33.70 left, the item in the attendant's hands at 2.0 s and tagged at 4.0 s. Ask for it back and expect it on the counter after 20 s + path / 1.3, at most 58 s, with the path the adapter prints.
18. Milestone 6, wide view. Record from a fixed camera in the rack aisle, (184.91, y 10.21, −870.85) toward (192.07,−856.54), while the attendant shelves one item and brings another. Expect 72 of 120 spaces full, no item passing through a rack or a person, and feet sliding at most 0.02 m in a step.
19. Milestone 6, edge cases. With `item`, offer a 16 kg box, a live fish, a can of fuel and a thing the attendant has a `fact` about as stolen, and expect four named refusals. Set `when` to 17:31 and expect "Closed". Leave a fetched item for 121 s and expect it back on the rack, free. Reload during a trip and expect the item in one place only.

### Unpaid rent and sales

20. Milestone 7, player view. Rent an `S25` by cash on 6 October 2026 at 10:00, put in a lamp, a chair and an identity card, then skip one day at a time. Expect notices on 6 November and 11 November, a red lock and dead code on 14 November, a notice on 5 January 2027 naming 23 January, a debt then of 2 × 108.90 = $217.80, and on 23 January 3 × 108.90 = $326.70. From 1.3 m the red lock and the notice must be readable.
21. Milestone 7, wide view. Hold a sale in the kit at `N3` with three buyers forced to limits of $90, $130 and $210 and the player at (583.0,173.5). Record KW. Without the player, the $210 buyer must win at $130 or $140, depending on who bids $130 first. Repeat with the player answering every bid and expect the player to win at $200 or $225, which is $226.00 or $254.25 with tax. Every object must become the player's once, also when the page stops after the payment and reloads. The tape, buyers and attendant must leave.
22. Milestone 7, edge cases. Pay everything on 22 January and expect the red lock gone, the old code working and no sale. Let the unit be sold and expect the identity card at the counter, the lamp and chair gone and any money above the debt in the bank. Stand inside the unit on 14 November and expect no red lock until the player leaves. With the rental of check 20, skip from 1 November to 1 March at once. Expect the notices in date order and the sale on the next Saturday, 6 March 2027 at 11:00.

### All sites

23. Milestone 8, player and wide view. On isolated pages capture a player view at a door and one from 40 m up for all 15 sites, by day and at night. `audit.mjs` must print 15 sites, 6,030 units, 120 rack spaces and 140 containers (96 + 28 + 16). Lay all 35 rows over the 2026 pictures privately and expect each within 1.0 m.
24. Milestone 8, edge cases. In test copies remove one site's data, make a row 3 m long and add one site twice. Expect one named error for each and the other sites unchanged. Drive a 5.2 m car with a 5.5 m turning radius from the gate to the farthest door and back at each site with rows and expect no contact. Bring `hayward` in and out 20 times and expect the same counts. Report live views without ground as not done.
25. Milestone 8, detail. At KU, KW, LE, HA and HW capture normal detail and again with everything at full detail, by day, at night and with 0.05 m of snow. At most 1% of the pixels covered by this item may differ by more than 8 of 255 (chosen). Compare the levels by the same rule from 12 to 18 m and from 40 to 50 m from a door in 0.1 m steps.
26. Milestone 8, speed. At HA with three units open and 20 stored vehicles, and at LE with one unit open and lamps on, record 120 updates in three runs after 10 s of warm-up, with this item's work wrapped in `scope` from `performance-budget`. Take the 114th of 120 in order, then the middle of the three. The limits, chosen, are 1.0 ms on desktop and 2.0 ms in the 844×390 touch layout, plus the triangle, draw and texture limits above. Record the views without this item first. While a unit fills, no update may take more than 4.0 ms, apart from the one that registers its objects. Report that one alone, in a new game and with 300 objects issued, without a limit until `container-contents` milestone 4. The save must stay under 40,000 bytes.

The tests named in Interfaces pass at every milestone.

## Out of scope

- General shells: `building-shell-generator`. Who may pass a door: `building-access-and-locks`.
- Picking and prying: `lock-picking`. Larger crimes: `heist-planning` and `crime-burglary`.
- Boxes: `container-contents`. Moving trucks: `box-trucks-and-moving-rentals`.
- Lifts: `building-elevators`. Until then, `overland` and `queen` have stairs.
- Apartment lockers: `apartment-corridors-and-cores` and `underground-residential-garages`.
- Fences: `chain-link-fences`. Cameras: `security-cameras`.
- Working at a storage site or owning one.
