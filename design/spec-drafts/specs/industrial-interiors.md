# Workshop, warehouse and factory interiors

## Summary

The big working buildings stop being empty halls. 388 Phillip Street becomes a components plant with pallet racks, docks full of goods, 36 machine tools, assembly benches and a night crew. 435 Phillip Street becomes a steel shop with tall racking, bar stock, a press, welding bays and a paint booth. The same planner fills every other large hall, and small industrial units once those exist, with one of nine kinds of workplace, breweries included. Machines run and glow by the clock. A person who gets in after hours finds a tool cage, motion sensors, hiding places and things worth taking.

## References

All pages and data were read on 24 December 2026. The web search allowance was spent, so only pages at known addresses were read. No video was watched or timed. No photograph inside a local plant was found, so every arrangement is inferred.

- [Kitchener Business Directory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Business_Directory/FeatureServer/0), edited 29 January 2026, 1,898 records with industry codes and floor sizes. Take the mix of trades and usual sizes.
- [Kitchener Building Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Outlines/FeatureServer/0), edited 8 December 2026. Take 946 active industrial outlines, 119 of them divided.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) through Overpass, data of 24 December 2026, 17:17 UTC. Take the breweries and their places.
- [TWB Co-operative Brewing](https://twbbrewing.com/), no date. Take a public taproom, open Tuesday to Sunday, with a brewery behind it.
- [Pallet, Wikipedia](https://en.wikipedia.org/wiki/Pallet), 12 December 2026. Take the 48 × 40 × 6.5 inch pallet of 17 kg.
- [Pallet racking, Wikipedia](https://en.wikipedia.org/wiki/Pallet_racking), 5 May 2026. Take frames, step beams, row spacers, column protectors and load signs.
- [OSHA 1910.176](https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.176), no date. Take marked, clear aisles and signs at low clearances. It is an American rule.
- [OSHA 1910.107](https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.107), no date. Take booth air of 100 feet a minute, 3 feet of clear floor all round, lamps behind panels and "no smoking" signs.
- [GFS Ultra XD paint booth](https://globalfinishing.com/product/ultra-xd-paint-booth/), no date. Take the 14 by 9 by 27 ft booth.
- [Tormach 1100MX](https://tormach.com/machines/mills/1100mx.html), no date. Take the small mill, 1.753 by 1.435 m on the floor and 2.438 m high.
- [Lights out, Wikipedia](https://en.wikipedia.org/wiki/Lights_out_(manufacturing)), 21 October 2026. Take the unattended evening run.
- [Stack light, Wikipedia](https://en.wikipedia.org/wiki/Stack_light), 7 September 2025. Take red for a stop, amber for a warning and green for running.
- [Brewery, Wikipedia](https://en.wikipedia.org/wiki/Brewery), 14 December 2026. Take tanks with a cylinder on a cone of about 70°.
- [Barrel, Wikipedia](https://en.wikipedia.org/wiki/Barrel_(unit)), no date read, and [Keg, Wikipedia](https://en.wikipedia.org/wiki/Keg), 28 July 2026. Take 117 litres to a barrel, and the half-barrel keg.
- The reference game for stealth and forced entry is GTA V, from the [game direction](../direction.md). Nothing is copied from it.

## Player experience

**A good one.** The player steps in through the stair door at 388 Phillip Street. Wrapped pallets wait behind two doors. Past them, orange beams and blue frames make long aisles with load signs and scuffed yellow guards. Deeper in, enclosed machines hum under green lamps, and one whose cycle has ended opens its door under an amber lamp. Across the road, blue-white light flickers behind orange screens.

**At night.** The hall is dark except for one lamp in ten. Two machining cells far inside are lit, and their windows glow. A dark shape beside the bulk stacks is a place to stand still.

**A bad one.** Racks pass through columns. Every pallet is the same brown box, machines are grey cabinets with no doors, and every light is on at 3:00.

**What the player can do.** Walk every aisle, climb a low stack, hide, take a carton from an open load, open a drawer, press a machine's stop button, break into the tool cage, and knock a rack down with a vehicle.

**What the player reads.** Lamp colours show what a machine is doing. A lit cell means people, and a blinking sensor has seen something. There is no floating text.

## Behaviour and numbers

### Words used here

Positions in a hall use its own frame: **s** is metres along a named wall and **t** is metres straight into the building. World positions are metres east (x) and south (z), and heights are y above the hall floor unless a y is given.

|Hall |Zero point |s direction (east, south) |t direction (east, south) |Floor y |Clear height|
|---|---|---|---|---|---|
|`phillip-388` |(172.71,−955.62), west end of the dock wall |(0.9087,−0.4175) |(−0.4175,−0.9087) |9.88 |3.90 m|
|`phillip-435` |(−176.52,−1072.81), west end of the south wall |(0.8992,−0.4375) |(−0.4375,−0.8992) |12.65 |9.39 m in the main hall|

World = zero point + s × s direction + t × t direction. The clear height of 435 is its 23.10 m top less 1.06 m of parapet, deck and joists, less the floor.

A **bay** is one opening of a rack, a **position** holds one pallet, a **load** is a pallet with goods, a **cell** is the square between four columns, and a **programme** is the kind of work a site does.

### The nine programmes

|Programme |What fills the floor |Kitchener records |Median floor|
|---|---|---|---|
|`pallet` |Racks, bulk stacks, staging lanes, packing. The cold form adds white insulated panels and strip curtains |182 |464 m²|
|`trade` |Benches, shelves, a chop saw, pipe and wire racks, a caged store |97 |278 m²|
|`fabrication` |Bar and sheet stock, saw, cutting table, press brakes, welding bays, paint booth |66 |1,672 m²|
|`assembly` |Bench rows, roller conveyors, test stands, parts bins |51 |1,393 m²|
|`print` |Presses, cutter, paper pallets, drying racks |38 |445 m²|
|`machine` |Machining cells, inspection room, bar racks |28 |1,393 m²|
|`wood` |Panel saw, edge bander, clamps, dust collector, spray booth |23 |1,579 m²|
|`food` |Steel tables, mixers, ovens, wash-down floor, cold room |12 |13,470 m²|
|`brewery` |Brewhouse, tanks, cooler, kegs, malt store |0 |none|

The counts come from a script over the 1,898 records, 497 in codes 31–33, 41, 238, 484, 488 and 492–493. Medians use only records that state a size. Breweries come from OpenStreetMap.

**Choosing a programme.** Use the first that applies: a pinned record in this spec, the tenant's trade from `commercial-unit-tenancy` once that has code, then a draw, labelled inferred. The draw is `hash(siteId) mod 10,000 ÷ 10,000` with `hash` from `material-library`. A `tilt` or `highbay` hall is always `pallet`, and code 529 gets the cold form. A plant draws from the 218 manufacturing records, with upper limits fabrication 0.3028, assembly 0.5367, print 0.7110, machine 0.8394, wood 0.9450 and food 1. A small unit draws from all 497, in the order of the table above. `brewery` is never drawn.

### Pallets and loads

|Part |Value |Source|
|---|---|---|
|Pallet |1.219 deep × 1.016 wide × 0.165 m, 17 kg |Pallet page|
|Load, with pallet |1.05 to 1.35 m high, 130 to 900 kg. Bulk loads are all 1.35 m |Chosen|
|Load kinds |Wrapped cartons 40%, open cartons 15%, plastic bins 10%, drums 5%, sacks 8%, steel stillage 12%, empty pallets 10% |Chosen, they add to 100%|
|Carton |0.40 × 0.30 × 0.29 m, 6 kg |Chosen|
|Open load |Up to 4 layers of 3 × 3 cartons, 1.20 × 0.90 m and 1.325 m high |Fits 1.35|

A full load of cartons is 233 kg. Each load turns by up to 2° and sits up to 0.03 m off centre, by hash.

### Racks

|Part |Value |Source|
|---|---|---|
|Frame |1.067 m deep, posts 0.076 m square |42 inches, chosen|
|Beam |2.438 m clear, 0.102 m high, orange `#D8641C`; frames blue `#27477A` |Chosen|
|Bay pitch |2.438 + 0.076 = 2.514 m |Sum|
|Gaps in a bay |(2.438 − 2 × 1.016) ÷ 3 = 0.135 m |Sum|
|Beam tops |At 1.60 m, 3.20 m and so on |0.102 + 1.35 + 0.148 to lift|
|Pallet overhang |(1.219 − 1.067) ÷ 2 = 0.076 m front and back |Sum|
|Double row |2 × 1.067 + 0.305 flue + 2 × 0.076 = 2.591 m deep |Flue chosen|
|Room under the ceiling |0.457 m |18 inches, chosen|
|Aisle |3.80 m |See below|
|End guard and post guard |Yellow steel, 0.40 m high |Chosen|

**Beam levels.** The count is ⌊(clear height − 0.457 − 1.35) ÷ 1.60⌋, and loads also stand on the floor.

|Hall |Clear |Beam levels |Top of the top load |Loads high|
|---|---|---|---|---|
|Too low |3.406 m |0, so no rack |1.35 m |1|
|Lowest that fits |3.407 m |1 |2.95 m |2|
|388 Phillip Street |3.90 m |1 |2.95 m |2|
|`plant-older` |6.0 m |2 |4.55 m |3|
|`plant-modern` |8.0 m |3 |6.15 m |4|
|`tilt` |8.5 m |4 |7.75 m |5|
|435 Phillip Street |9.39 m |4 |7.75 m |5|
|`highbay` |20 m |11 |18.95 m |12|

**Aisle width.** A forklift facing a rack needs its turning radius, the distance from front axle to forks, and the load's length. With chosen truck sizes that is 1.99 + 0.42 + 1.219 = 3.629 m. When the forklift item has its own sizes, recompute this and keep the larger.

**Rows and columns.** A column with its guard takes 0.90 m. On an 11.10 m grid a double row runs midway between two column lines, which leaves (11.10 − 0.90 − 2.591) ÷ 2 = 3.80 m of aisle on each side, with the columns between aisles. If column lines are closer than 11.09 m, use a single row 1.5 m from one line, which needs 0.45 + 1.05 + 1.219 + 3.80 + 0.45 = 6.97 m. Below that use bulk stacks. Rows run toward the docks. A row stops 3.80 m short of any wall it points at.

**How full.** 82% of positions hold a load at the two Phillip Street halls. Other sites hold 70% to 95%, by a hash of the site and ISO week, and change only while the hall is not loaded. The filled positions are the first ones in a seeded order, so a fuller week adds loads and moves none.

**Bulk stacks.** Loads stand on each other two high, at most 2.70 m, in blocks of 4 by 4 with 0.12 m gaps. A block is 5.24 by 4.42 m.

### 388 Phillip Street, Larkfield Components, `machine`

Column lines are read from `site('phillip-388').columns`. That spec gives their spacing and not where they start. The numbers here take lines at whole multiples of 11.10 m in s and t. If the built lines are shifted, shift every cell and rack row equally and let the audit print the new positions.

|Zone |Place in s and t |Contents|
|---|---|---|
|Staging lanes |2.40 m wide at s 5.0, 8.7 and 12.4, t 4.4 to 9.6 |`D1` 6 loads, `D2` kept empty so the hall shows from the court, `D3` 8 loads|
|Packing |s 15.2 to 20.8, t 0.5 to 7.4 |Bench, shipping desk, stretch wrapper|
|Racks |Double rows centred at s 5.55, 16.65 and 27.75, t 14.5 to 39.72 |3 × 2 × 10 = 60 bays, 240 positions, 197 filled|
|Bar stock |s 59.68 to 62.42, t 3 to 9.1 and 13.1 to 19.2 |Two double-sided arm racks 3.2 m high for 6.1 m bars|
|Sawing |s 45.2 to 53.5, t 14.2 to 20.2 |Two band saws and cut blanks|
|Machining |18 cells, centred at s 5.55 to 61.05 and t 49.95, 61.05 and 72.15 |36 machines|
|Assembly |9 cells, centred at s −27.75 to −5.55 and t 38.85 to 61.05 |72 benches in facing rows of four|
|Rooms |s −30 to −2, t 14.6 to 20.6 |Tool cage 6 × 6, floor office 4.4 × 4, break room 9 × 6, washrooms 6 × 4.4 m|
|Finishing |s 2.5 to 27.5, t 101 to 110 |Paint booth centred at (16.65,105.45), masking bay, mixing room|
|Bulk stock |12 cells, centred at s −27.75 to −5.55 and t 83.25 to 116.55 |12 × 32 = 384 loads|

A node script laid out these 213 pieces on the map outline. None overlaps another, crosses a wall, comes within 1.5 m of a column, or stands in the 4 m inside a dock, the 8 m inside the yard door or the stair door's path.

**One machining cell.** Around the cell's centre, two machines stand 2.30 m to either side with their backs 3.60 m toward the docks. Each is 3.00 m wide, 2.40 m deep and 2.70 m high. The cell at (16.65,61.05) holds two vertical mills. In front are a 1.80 m bench, a trolley, and one pallet in and one out. Of the 36, 22 are vertical mills, 10 are lathes and 4 are the small mill at its real size, chosen. Every machine has a window, panel, chip bin and stack light.

### 435 Phillip Street, Pikestaff Steel Works, `fabrication`

|Piece |Place in s and t|
|---|---|
|Tall single rack row, 15 bays, 15 × 2 × 5 = 150 positions, 123 filled |s 18.0 to 55.79, t 0.40 to 1.62|
|Three arm racks for 6.1 m bars |From s 59.6, 67.4 and 75.2, t 25.0 to 27.74|
|Band saw, cutting table 4.6 × 2.6 m, sheet stock |s 78 to 81, 64 to 68.6 and 70.5 to 73.6, from t 14|
|Two press brakes, 3.6 × 1.8 × 2.7 m |From s 45 and 52, t 14.2 to 16|
|Six welding bays, 3.66 × 3.00 m, orange screens 2.10 m high |s 88 to 109.96, t 0.40 to 3.40|
|Five pairs of trestles with work on them |s 89 to 109.6, t 5.4 to 7.0|
|Paint booth, mixing room, drying racks |s 112 to 120.36, 122.5 to 125.5 and 122.5 to 130.5, t 14.2 to 21.6|
|Tool cage 6 × 6 m, break table |s 30 to 36 and 20 to 26, t 14.2 to 20.2|
|Finished goods, shipping lane of 8 loads |s 2.5 to 14, t 1.0 to 4.4; s 92 to 96.5, t 33 to 37.5|

The way in from the grade door, s 83.95 to 87.60, t 26 to 38.6, and the service door's path at s 62.5 stay clear. The same script checked these 27 pieces with columns at t 11.58 and 31.1.

### The paint booth

The booth is 4.394 × 8.357 × 3.353 m outside and 4.267 × 8.230 × 2.743 m inside, with folding doors at one end and an exhaust chamber at the other. At 0.508 m/s across the open face the fan moves 5.95 m³/s. The round exhaust duct is 0.86 m wide, chosen. The duct stops at the roof deck. Keep 0.91 m of clear floor on every side. Eight lamp panels light it to 1,000 lux, chosen. White walls hold coloured mist, thicker near the filters. A sign in English and French bans smoking.

During hours it runs 20 minutes of `spray`, 10 of `flash`, 30 of `bake` and 20 `off`. In `spray` the doors are shut and mist shows. The room lamps stay on in all but `off`.

### Welding, saws and presses

A welding bay in use flickers between 40% and 100% of 2,500 candela, at 8 changes a second, chosen. The game has no flashing setting. Under the browser's `prefers-reduced-motion`, which `src/atmosphere.ts` reads for lightning, it holds a steady 60%. Arc time is 12 s in every 40 s for each bay, with offsets by hash. It throws at most 24 sparks, which die in 0.6 s. Screens hide the arc itself from outside a bay.

A band saw cuts for 90 s in every 180 s. A press brake bends for 3 s in every 30 s.

### Machines

A machine is `off`, `running`, `waiting`, `stopped` or `broken`. A cycle takes 240 s, chosen. The game clock runs one second for each real second:

|From |To |What happens |Lamp|
|---|---|---|---|
|0 s |2 s |Door slides shut |Green|
|2 s |210 s |Cutting, coolant, moving spindle behind the window |Green|
|210 s |212 s |Door opens |Amber|
|212 s |240 s |Finished part stays in view, then the next blank is there |Amber|

The place in the cycle is (clock seconds + hash) mod 240, so it is right after a time skip, a reload or a walk away. The part changes at 239 s, or while nobody looks when a worker owner is absent. A machine used by a worker instead waits in `waiting` until that owner reports the load.

**The stop button.** Each machine, saw, press and conveyor has one red button at 1.10 m. The player presses E within 1.20 m. The aim point stands 0.03 m in front of the machine's barrier, since the resolver drops an aim behind one.

1. 0 s: the hand starts to reach.
2. 0.35 s, contact, chosen: the machine becomes `stopped`, its lamp goes red, and `stopped` is reported once. This is final.
3. 0.35 to 1.85 s: the spindle runs down.
4. 0.70 s: the hand is free.

Leaving reach or being hit before contact cancels with no change. A second press in the first 0.70 s is ignored. `interaction-arbitration` does neither by itself, so this item measures the distance each update and refuses the second press. Pressing E on a stopped machine twists the button out at the same contact time and gives `off`. It runs again at the start of the next shift, or when a worker starts it.

### Shifts and lights

The building's owner decides when a site is `working` or `closed` and runs hall lights, doors and docks. This item adds what happens at its own machines.

|Period at 388 Phillip Street |State of the site |What runs|
|---|---|---|
|07:00–15:30, working days |`working` |29 of 36 machines (80%), saws, benches lit, booth|
|15:30–23:00, working days |`closed` |6 machines run unattended with their inner lamps on|
|23:00–07:00, nights that begin Sunday to Thursday |`closed` |The night crew: cells centred at (16.65,49.95) and (27.75,49.95), 4 machines, 3 workers' places, two cell lamps|
|Other times and holidays |`closed` |Nothing|

A shift belongs to the day it starts on, so a night that begins on a public holiday does not run and one that began the evening before does. The site stays `closed` for the night crew, so the docks stay shut.

435 Phillip Street works 07:00 to 15:30 and has no night crew. Of the other plants of at least 4,000 m², those with hash mod 6 = 0 run a third shift and never close from Sunday 23:00 to Friday 23:00. This item asks for that with `setWork`. A `pallet` hall of at least 10,000 m² with hash mod 3 = 0 does the same from 22:00 to 06:00. The shares are chosen.

**Lamps.** Each lit cell has one lamp 3.40 m above the floor. To give 500 lux on a bench 0.90 m high it needs 500 × 2.50² = 3,125 candela. Register it with a range of 12 m, chosen, whose fade leaves 499 lux. A running machine's window glows at 60 candela. Register at most 8 lamps at once, nearest first. Stack lights, sensors and screens glow but light nothing.

**Sound at 3 m**, chosen: mill cutting 74 dB, lathe 73, saw 80, press 82, welding 76, booth fan 72, compressor 70, wrapper 66, conveyor 64. Play the 6 nearest, one voice each. Use real recordings, with captions such as "[saw, ahead]".

### Breweries

This plan is for a unit 18 m wide and 30 m deep with at least 5.0 m clear. x runs from the left wall and y from the front.

|Piece |Place |Size|
|---|---|---|
|Taproom, seats and bar |y 0 to 8.0 |Left to the tenant. A glass wall 2.40 m high closes it|
|Brewhouse: mash vessel and kettle on a platform |x 6.6–11.6, y 9.6–12.2 |Platform 0.90 m high with four steps|
|Eight fermenters, 10 barrels |x 16.0–17.22, y 9.6–23.63 |1.22 m wide, 1.83 m apart, 2.79 m high|
|Two serving tanks, 10 barrels |x 13.2–14.42, y 9.6–12.65 |1.22 m wide, 2.60 m high|
|Floor drain |Between them, x 14.6–15.8 |0.20 m grate, floor falls 1%|
|Walk-in cooler and keg stand |x 0.4–5.4, y 8.6–18.8 |5.0 × 6.0 m and 40 kegs|
|Cleaning cart, keg washer, canning table |x 6.6–11.4, y 13.6–19.2 | |
|Malt store and mill |x 0.4–4.4, y 23.6–27.4 |Two pallets of 25 kg sacks|
|Staging by the back door |x 7.0–10.6, y 21.0–24.8 |6 loads|

**Tank size.** Ten barrels are 1,173 litres. With a quarter more for foam the tank holds 1.467 m³. Inside 0.075 m of insulation the radius is 0.535 m, the 70° cone is 0.764 m deep and holds 0.229 m³, and the cylinder is 1.377 m tall. With legs of 0.50 m and a lid of 0.15 m the top is at 2.79 m. The same sums give 3.72 m for 30 barrels at 1.70 m wide and 5.15 m for 100 barrels at 2.50 m wide. Use the largest that leaves 0.60 m to the ceiling and fits the tenant's record. Without a record use 10 barrels.

**A batch** fills one tank and 1,173 ÷ 58.67 = 20 half-barrel kegs. A keg is 0.592 m high and 0.436 m wide, 13.5 kg empty and 73.3 kg full. Each tank has a day in a 14-day cycle, by hash and date: 7 days fermenting with a bubbling hose, 5 cold with frost on the valve, 1 emptying and 1 being cleaned with its lower hatch open.

### Other small workshops

For other sizes keep the order and repeat the middle module while a whole one fits.

|Programme |Test unit |Front to back|
|---|---|---|
|`trade` |12 × 24 m |Counter and shelves; two benches and chop saw; pipe and wire racks along one wall; caged store 3 × 3 m; van space 3.5 × 7 m at the roll-up door|
|`wood` |24 × 40 m |Bench room; panel saw with 5.5 m clear around the blade line; edge bander; clamp rack; booth; sheet stock; dust collector 2 × 2 × 4 m by the back wall|
|`print` |15 × 30 m |Counter; pre-press desk; press 6 × 2 m; cutter; drying racks; 12 paper loads at the back|
|`food` |24 × 60 m |Changing room with boot wash; four lines of steel tables 12 m long; mixers; ovens; cold room 8 × 6 m; packing; lanes|
|`assembly` |24 × 48 m |Receiving racks; four bench rows beside a 24 m roller conveyor; test stands; packing|

A small unit leaves 1.20 m to its public door and 0.90 m on staff routes, as [shop layouts](shop-layout-generator.md) require.

### Breaking in

**Ways in** are the doors that the building already has. This item adds no opening.

**Motion sensors** sit 2.40 m up, one inside each outside door and one at each main cross-aisle. 388 Phillip Street has five: stair door, docks, yard door, and the columns at (22.2,44.4) and (0,33.3), both facing the docks. 435 has four: service door, grade door, tool cage and offices. A sensor sees 12 m within 45° to either side, along a clear line. Test that line against the grids, as `crosses` in `src/things/perception/scene.ts` does, and not with `Perception.probe`, which in the dark sees movement only within 4 m. Mount it 0.05 m clear of its column. It trips when a person has moved in view for 0.5 s, then waits 5 s. A tripped sensor blinks red twice a second for 5 s. All chosen. A person who stands still or stays behind goods or a wall does not trip it.

Sensors report `tripped` at all times. Alarms belong to `home-security-alarms`. Until it exists a trip only blinks. The sensors in a lit night cell are switched off while the crew works.

**The tool cage** is steel mesh 2.40 m high with one door and a keyed lock. Each mesh panel is 1.50 m wide and breaks as metal. The lock belongs to `property-access-and-keys`. Until that exists only breaking a panel gives a way in.

**Worth taking.** Fill stores through [container contents](container-contents.md) with three role rows from this item.

|Store |How many |Contents, by seed|
|---|---|---|
|Tool chest, 5 drawers |One in each cage, one for every 4 benches |4 to 8 hand tools, 1 to 3 measuring tools|
|Cage shelf |3 in each cage |2 to 4 power tools, 1 to 3 boxes of cutters, 1 reel of copper wire|
|Office desk |One in each office |A laptop in 60%, keys to one door in 30%, a cash envelope of $20 to $180 in 20%|

Loads belong to the operator. An open load gives single cartons of the programme's goods. A sealed load gives nothing until someone cuts its wrap with a blade in hand, which opens it. A taken carton or tool is theft by the usual rules and never comes back until a restock at the next working shift start, at most 9 cartons for each open load.

**Taking a carton** belongs to `pick-up-and-hold`. Until it exists this item offers it: E within 1.20 m, contact at 0.35 s, chosen, when the carton moves from pile to both hands in one Inventory change, and free movement at 0.70 s. Leaving reach before contact takes nothing. If the change is refused, the carton stays. Only the top layer can be taken.

### Damage

A crash reaches a fixed piece only through the damage model's `locate`, which today knows walls, street furniture, cars and doors. So chain it as `src/things/exterior-door-family/damage.ts` does: keep the old function, answer for this item's lines by `faceId('outdoor', line, line.r)`, and put the old one back on stop. Never set `placement` on a line, or the model takes it for wooden furniture.

Points lost come from the built damage model: ⌊min(40, speed) × √(min(4,000, mass) ÷ 60)⌋, halved for metal.

|Hit |Points |Rack frame loses, from 100 |Hits to break|
|---|---|---|---|
|4,000 kg truck at 3 m/s |24 |12 |9|
|4,000 kg truck at 5 m/s |40 |20 |5|
|1,480 kg car at 10 m/s |49 |24 |5|
|1,480 kg car at 20 m/s |99 |49 |3|
|4,000 kg or more at 20 m/s |163 |81 |2|

- **Rack frame, metal.** Below 75 points the post bends 0.03 m at the hit, and below 25 it bends 0.08 m. At 0 the frame falls, both its bays lose their beams, and every raised load in them becomes a loose body of its own mass. One frame at 435 drops up to 16 loads. Taller racks drop 16 bodies at a time, lowest first, and the next when those rest or after 3 s. Frames at either side stay, so nothing runs down the row.
- **A falling load** of 500 kg from 1.60 m lands at 5.60 m/s, 16 points. From 6.40 m it is 11.21 m/s, 32 points. What it hits pushes back equally, as in a vehicle crash, and a person is hurt by the damage model's rules. An open load breaks into at most 12 loose cartons, and the rest lie as a fixed heap.
- **Machines, presses, saws and tanks** are fixed and register as steel, a quarter of the points. At 0 a machine is `broken`, dark, and leaks a pool 1.5 m wide.
- **A brewery tank** at 0 empties over 20 s and wets the floor within 4 m for 30 minutes of game time.
- **Benches, booth panels, screens, mesh and office walls** break at 0 and stop blocking. Booth and mesh are metal, benches wood, screens plastic, office walls drywall.
- **Paint, solvent, welding gas and sawdust** are published as `fuel` with place and litres or kilograms. `fire-ignition-and-spread` decides if anything burns. Nothing here explodes by itself.
- **Repair.** A broken frame, bay or machine comes back at the third working shift start after the break, when nobody is within 40 m. Call `beginRepair`, `advanceRepair` with `working`, then `finishRepair` with `replacement` and `clear`. A repair that skips a step is refused.

## States and edge cases

|State of a site |What shows|
|---|---|
|`empty` |The owner's own hall and its six stand-in stacks|
|`planned` |Data only. Nothing drawn or solid|
|`ready` |All pieces, bodies, lamps and stores together, in one update|
|`shell only` |The plan failed. The owner's stand-ins return, with one warning naming the site|
|`gone` |Unloaded. The clock carries on by formula|

- **Loading.** Plan off the play thread, load models, then swap in one update. Drop a result that arrives after a stop, a newer plan or an unload. If one model fails, use a plain solid of the same size and colour, say so in the audit, and keep the site.
- **Someone in the way.** Leave out any piece whose place holds a person or a car, and check again each second.
- **Power cut.** Machines, lamps, sensors, booth and fans stop at once. When power returns, machines are `off` until the next shift start.
- **Shift ends with the player inside.** Machines finish their cycle, at most 240 s, then turn off, and cell lamps go out. No door locks a person in.
- **Time skip.** States come from the clock, and several skipped shift starts restock once.
- **Stopped machine at shift start.** A button left pressed keeps it `stopped`. Only a worker or the player releases it.
- **Weather.** Rain and snow never fall inside. The cold form stays at −18 °C or 3 °C, by hash, in every season.
- **Climbing.** Today's `grab` in `src/physics.ts` catches a ledge up to 1.84 m above the feet, also in mid-air. A standing jump rises 0.97 m and a running one 1.26 m, so they reach 2.81 and 3.10 m. A climb also needs 1.90 m free above the ledge, read from the `roof` hook that the building owner adds. So a person can climb a 1.35 m load anywhere, and a 2.70 m stack in any hall of at least 4.60 m. At 388 Phillip Street they cannot, because 3.90 − 2.70 = 1.20 m. No one can stand on a load that has a beam or another load above it.
- **Walls, glass, floors.** Reach, sensors, theft and sight stop at walls, closed doors and full racks. Mesh stops a body but not sight or a sensor. A gap in a rack where no load stands lets sight and small objects through.
- **Residents.** Without `manufacturing-and-warehouse-workers` nobody works here and every place stands empty. Machines still run by the clock.
- **Forklift item absent.** Parked trucks are fixed shapes. Loads stay put, except after a break.
- **Reload.** Save taken cartons, opened wraps, pressed buttons, moved loads and the day of a break, only where they differ from the plan. Their owners save part damage, objects and doors. A loose load saves its resting pose. Store one short row for each changed load with its count of cartons, never one for each carton. The limit is 20,000 bytes for a full save, chosen. At the limit `pick` refuses, because forgetting a theft would bring the goods back. Inventory also keeps every carton change in its own save, outside that limit.
- **New tenant.** Plan again when the hall is unloaded, and keep objects the player owns.
- **Turned off.** Call the owner's release and leave the hall as it was.

## Interfaces

Put code in `src/things/industrial-interiors/`, Blender sources and scripts in `tools/things/industrial-interiors/` and exports in `public/assets/things/industrial-interiors/`. Register a default `thing.ts` through `setup(ctx)` with `version: 1`, `accepts`, `save`, `ctx.signal` and `ctx.onCleanup`.

An error in `setup`, or a name in `requires` without code, stops every feature and the map. An error in `update` stops this item and its dependents. So list only installed features, and catch each site's work, also after an `await`.

### What this item provides

`ctx.get<IndustrialInteriors>('industrial-interiors')` offers these calls. None exists today. Values are copies. An unknown name throws an error that names it.

- `sites(filter)` and `read(site)`: programme, evidence, zones, state, shift, fill and pieces.
- `plan(hall, programme, seed, pins)`: a pure function that returns pieces, routes, stores, sensors and problems. The labs, the audit and named-place items use it.
- `slots(site)`: rack, lane and floor positions with pose, size, load, weight limit and aisle side. A position holds at most 1,000 kg, chosen.
- `take(slot, actor, serial)` and `put(slot, load, actor, serial)`: return `ok`, `empty`, `full`, `too-heavy`, `too-tall`, `blocked` or `stale`. A repeated serial returns the first result.
- `pick(slot, actor, serial)`: one carton, with `sealed`, `hands` and `full-save` as further refusals.
- `stations(site)`: work poses with kind, machine, body place, tool level and capacity. Kinds are `machine`, `bench`, `weld`, `press`, `saw`, `booth`, `pack`, `scan`, `desk`, `brewhouse`, `tank`, `keg` and `time-clock`.
- `machine(id)`, `load(id, owner)`, `start(id, owner)`, `stop(id, actor)`: the cycle above.
- `crew(site, instant)`: places wanted now, by station kind. At 388 Phillip Street it gives 44 by day and 3 at night, chosen.
- `batch(tank, instant)`: day, stage and litres.
- `security(site)`: sensors, cage, stores, ways in and `hides`, each hide with its cover height.
- `sources(site)`: sounds with place, level and `running`.
- `fuel(site)`: places and amounts.
- `on(kind, fn)`: `ready`, `removed`, `state`, `stopped`, `taken`, `placed`, `tripped`, `shift`, `collapsed`, `broken` and `restocked`. Events queue and go out in the next update. A listener that throws is removed with a warning.

### For the items that depend on this one

- `job-warehouse-worker`: `slots`, `pick`, `take`, `put`, the packing station and `collapsed` for a dropped pallet.
- `job-brewery-worker`: `stations`, `batch` and `machine` for the brewhouse, and the route y 8.6 to 24 between tanks and cooler for the tour, at least 1.20 m wide.
- `heist-warehouse-truck`: `security`, `slots`, `tripped` and the docks from the building owner.
- `manufacturing-and-warehouse-workers`: `crew`, `stations`, `load`, `start` and `shift`.

### What it uses

- **[Warehouses and plants](warehouses-and-plants.md)**, a spec without code, finished first. Use `site`, `sites`, `docks`, `openings`, `spots`, `setWork`, `on('shift')` and `fit(site, 'industrial-interiors', batch)`. That spec does not say what a batch holds. Pass `{revision, install(), remove()}`, or adapt here in one file to the form its builder chose.
- **`light-industrial-units`** has no spec. This item needs `units(filter)`, `unit(id)` with outline, floor, clear height, columns, front office line, doors, hours and tenant, and the same `fit`. That item owns them. Until they exist, plan small units only on test pages and list the live ones as not done.
- **[Shop layouts](shop-layout-generator.md)**, a spec without code. For small units call `prepare` with this item's footprints and working space, and `validate` before `publish`. Large halls do not use it. Until then `plan` checks overlap, routes and doors itself.
- **`forklifts-and-pallet-jacks`** has no spec. This item needs a truck's width, turning radius, fork height and `lift` and `drop` events. Until then place two fixed trucks at each hall, 1.15 × 3.35 × 2.15 m, chosen, at its `forklift-parking` spots.
- **Contents and access**: `container-contents` and `property-access-and-keys`, specs without code. Without them stores are closed fronts and the cage rule above applies.
- **Built services**: `placement-data` for pinned pieces, `inferred`; `material-library`; `interior-shell-kit` for rooms, through `openShell` with a bill made here, since its survey lists only map rooms; `physics-and-ragdoll` through `registerBody` for loose loads only; `damage-model` through `bindOwner` and `registerPart`; `inventory-and-ownership`; `interaction-arbitration` for offers; `player-activity-state`, with this item registered for `use` and two-handed `pickup`; `game-clock` through `registerSchedule`, `subscribe`, `now` and `at`; `night-light-rendering` through `register`; `audio-system`; `sound-asset-pipeline`; `perception` through `prepare` for theft and stopping; `sign-face-generator` and `localized-text-system` in English and French; `subtitles-and-captions`; `level-of-detail`; `performance-budget`; `asset-pipeline`; `save-state`; `capture-harness`.

### Collision

Climbing, the camera and residents' sight read the grids in `src/physics.ts`. The player's steps, cars and loose bodies use a solver that builds its walls from the same grids. So put every fixed piece in `physics.outdoor`, never in `physics.walls`, whose lines belong to buildings, or `physics.furniture`, which a room change replaces. A hall is not a room.

- Give each filled position its own box from the bottom of its pallet to the top of its load, so sight passes empty ones. Join two boxes when both places in a bay are full. A full bulk block takes one box for each layer, since a box over 2.40 m high gives no ledge. Split it when a load leaves.
- Give each rack post a round barrier of 0.054 m and each beam a thin line.
- `Bounds` has no remove call, and neither `perception` nor the solver reads a barrier's `breached` flag. Take removed pieces out of the grid cells as `Driving.unstore` in `src/driving.ts` does, and `wake` loose bodies that rested on them.
- `Bounds.box` makes a climbable ledge of any box 0.48 to 2.40 m high and at least 0.65 m on each side. Use `line` for machines' low guards and for tank legs, so nobody climbs them.
- Keep each site to 3,000 barrier lines, chosen. The audit prints the count.
- When a load falls, take out its box, register one body of its size and mass, and put the box back when the body rests. `registerBody` can answer `ok: false`, for example at an overlap over 0.02 m. Then lay a fixed heap at the foot of the bay and warn once.

### Existing code

- `src/main.ts`: add the getter `industrialInteriors` to `walk`, for QA only.
- `src/things/localized-text-system/messages.ts`: add the signs, actions and captions.
- Leave the university's shops, `src/project-shop.ts` and `src/eng-cim-lab.ts`, as they are.
- Delete and move no file. Keep passing, in `tests/`, `engineering`, every `city*`, `damage-model` and `free-roam`, and the tests that the building owner lists.

### Who decides

The building owner decides hall lights, doors, docks, columns and hours. This item decides what stands on the floor, machine states and cell lamps. A third shift is only a request: a strike or a fire set by another owner wins. A tenant's record beats a draw.

## Coverage

|Group |Number |Filled by|
|---|---|---|
|Live halls |2 |388 and 435 Phillip Street, pinned above|
|Other large buildings |224 − 2 = 222 |The planner, as each becomes reachable|
|Kitchener's small industrial buildings |119 divided and 448 other outlines of at least 200 m², 567 in all |The planner, for each unit that `light-industrial-units` publishes|
|Waterloo's small industrial buildings |Counted by that item |The same|
|Breweries |6, below |The brewery plan|

The 567 comes from a script over the 946 active outlines. 190 are large and belong to the building owner, 119 have codes 575 or 580, 448 others reach 200 m² and 115 do not. The last 74 are yards, self-storage and utilities, left out.

**Breweries** in OpenStreetMap, in game metres:

|Place |Position |Note|
|---|---|---|
|Schooner Street, 200 Bathurst Drive, Waterloo |(1080,−4737) |Small unit|
|Short Finger, 20 Hurst Avenue, Kitchener |(5000,3238) |Small unit|
|TWB, 300 Mill Street, Kitchener |(4643,3727) |Small unit|
|Twas Now, 449 East Avenue, Kitchener |(5937,2692) |Small unit|
|Counterpoint, 935 Frederick Street, Kitchener |(6907,432) |No brewery tag, taken from its name|
|Large brewery, 400 Bingemans Centre Drive, Kitchener |(7315,−42) |100-barrel tanks. Its shell comes from the building owner|

The brewery at 137 Glasgow Street belongs to that converted factory's owner. The brewpubs at 15 King Street South, 151 Charles Street West and 319 Victoria Street North belong to their landmark items. Real names are only map keys.

**The audit** is `node tools/things/industrial-interiors/audit.mjs`. It prints every site with programme, evidence, pieces, positions, barrier lines, dropped pieces and reasons. It must show 224 large sites, 390 rack positions at the two live halls (240 + 150), and no piece that overlaps, blocks a door or stands within 1.5 m of a column.

**Variety.** Each programme has three layouts of its middle module, four colour sets for machines, three states of wear, and seven load kinds. That gives 36 looks for each programme. Sites with one programme within 300 m never share a look.

**Models to build in Blender:** rack frame, beam, deck, guard and sign; seven loads; arm rack; two mills, lathe, small mill; saw, cutting table, press brake, welding set and screen; booth; three benches, trolley, tool chest, cage panel; wrapper, scale, conveyor; print press, cutter, panel saw, edge bander, dust collector; mixer, oven, steel table; mash vessel, kettle, three tank sizes, serving tank, keg, keg washer; fixed forklift; sensor; time clock. That is 51 models.

## Art direction

The reference is `bench` in the [art reference set](art-reference-set.md), and the Engineering 7 machine shop for the scale of tools.

- **Shapes.** A mill has a sloped hood, a sliding door with a thick window and a swinging panel. No two neighbouring loads share kind and tint.
- **Floor.** Pale sealed concrete with yellow aisle lines 0.10 m wide, tyre arcs at row ends, oil near machines, burn spots in welding bays and spray outlines beside the booth.
- **Wrap.** Clear film with folds over real cartons, with labels facing the aisle.
- **Wear.** Scraped guards, stained bench tops, and machines clean at the panel but dirty at the base.
- **Brewery.** Brushed steel, wet floor by the drain, white walls.
- **Colour.** Machine bodies in warm white `#E9E7DF`, grey green `#7E8A80`, blue `#2F5D86` or graphite `#3A3F43`. Safety yellow `#E3B21E`. Weld screens `#C9531B`.
- **Text.** Load signs show kilograms in digits 0.05 m high. Bay codes such as `B-07-2` stand on each frame. All names are invented. Copy no maker's name or badge.
- **Light.** Cells are 4000 K, the booth 5000 K, the brewery 3500 K.

|Part |Near |Middle |Far|
|---|---|---|---|
|Load |400 |140 |36|
|Rack bay, 2 loads high |320 |140 |36|
|Rack bay, 5 loads high |640 |280 |72|
|Machine or press |9,000 |2,200 |240|
|Booth |8,000 |2,600 |400|
|Arm rack with bars |3,000 |900 |120|
|Bench or trolley |1,800 |480 |60|
|Tank |3,600 |1,000 |140|

These are triangles for one piece. Near ends at 8 m and middle at 30 m on a laptop, and at 4 and 12 m on a phone. At 56° and 720 lines a metre covers 677 ÷ distance pixels, 23 at 30 m. The far shape must keep every edge within half a pixel, 0.022 m. Where it cannot, move the distance out.

**Worst case.** A script placed every piece of 388 Phillip Street and counted those within 52° of the view.

|View |Near, middle, far pieces |Laptop triangles |Phone triangles|
|---|---|---|---|
|Main lane between machines, (20.7,42.5) |2, 37, 416 |71,028 |28,668|
|Rack aisle, (8.75,13.4) |18, 196, 561 |66,200 |43,068|
|Tall rack at 435, (57,5.5) |17, 105, 41 |25,388 |10,992|

This counts hidden pieces too. The chosen limits are 78,000 for the main view and 22,000 for shadows on a laptop, and 45,000 and 5,000 on a phone. They equal a new item's allowance in the [performance budget](performance-budget.md). Only pieces within 8 m of an open door cast sun shadows.

**Draw calls**: at most 24 main and 8 shadow on a laptop, 12 and 4 on a phone. Draw pieces as instances, grouped by model set: racks, loads, machines, benches, glass, glow, bars and steel tanks. The other allowances are 1 ms on a laptop and 2 ms on a phone.

**Textures**: four 1024 × 1024 sets, for loads, painted machines, shop furniture and brewery or food steel. Each has colour, normal and roughness in KTX2: 12 × 1,398,128 = 16,777,536 bytes, 16.0 MiB, inside the 32 MiB allowance. Phones use the 512 size, 12 × 349,552 = 4,194,624 bytes, 4.0 MiB of 16. Floors and walls use the shared library.

None of these limits has been measured. Milestone 1 first measures the hall without this item.

**For every player.** Lamp states differ by place as well as colour: red on top, amber in the middle, green below.

## Milestones

```json
[
  {
    "title": "Racks, loads and a working shipping area at 388 Phillip Street",
    "goal": "Build the planner, pallets, seven load kinds, racks, staging lanes and packing area, and swap them for the stand-in stacks at 388 Phillip Street with correct aisles, collision and sight."
  },
  {
    "title": "The machining hall, assembly benches and staff rooms",
    "goal": "Fill the rest of 388 Phillip Street with 36 machines in 18 cells, 72 benches, bar stock, saws, rooms and bulk stacks, all solid and all reachable."
  },
  {
    "title": "The steel shop with welding bays and a paint booth",
    "goal": "Fill 435 Phillip Street with the five-high rack row, bar racks, cutting table, presses, six welding bays and a full-size booth, and add the booth at 388 Phillip Street."
  },
  {
    "title": "Machines that run by the clock, and a night crew's cells",
    "goal": "Run machine cycles, stack lights, welding, booth and sound by shift, light the two night cells, and let the player press a stop button."
  },
  {
    "title": "Break-ins, stolen goods and racks that fall",
    "goal": "Add sensors, tool cage, stores, single cartons and hiding places, and let vehicles bend and bring down racks and their loads."
  },
  {
    "title": "Breweries and small workshops",
    "goal": "Build the brewery with real tank volumes and batches, and the trade, wood, print, food and assembly plans, on test pages and in any small unit that exists."
  },
  {
    "title": "Every site in both cities, detail levels and speed",
    "goal": "Plan and audit every large hall and every published small unit, prove that reduced detail matches full detail, and keep the fullest hall inside its limits."
  }
]
```

## Acceptance checks

### Setup for every check

Nothing here has been run in the game. Node scripts over the map gave the positions, clearances, counts and triangle totals. The rest needs the game with `warehouses-and-plants` built.

Use the capture harness at 1280×720, scale 1, seed 17, en-CA, Toronto time. Unless a check says otherwise `when` is `2026-10-06T10:00:00-04:00`, a Tuesday, `sky` is `Clear`, and the built fixture `environment-state` is `{global: {celsius: 15, wind: [2, 0]}}`. Hold people and traffic still. Wait for `industrial-interiors/phillip-388` or `industrial-interiors/phillip-435`, two gates that this item's adapter answers. The harness stops on any page load, so a check that reloads drives the browser itself.

Milestone 1 delivers `node tools/things/industrial-interiors/check.mjs CASE OUTPUT`, an adapter registered with `registerCapture('industrial-interiors', adapter)`, and `walk.industrialInteriors` with `state()`, `fill(site, share)`, `shift(site, name)`, `skip(minutes)`, `hit(part, mass, speed)`, `phase(machine, seconds)`, `carry(slot, load)`, `emptyHands()`, `drop(kg, x, z, height)`, `level(name)`, `pieces(site)` and `fault(name)`. A third tool, `node tools/things/industrial-interiors/page.mjs UNIT POSE OUTPUT`, draws a test unit alone with the game's walker, physics and lamps, because the harness cannot leave the game's 1,300 m circle.

Player views use the player camera, feet at the point given, pitch 0. Yaw 0 looks north. Fixed views count pitch downward.

|Name |Point (x,z) |Yaw |What it faces|
|---|---|---|---|
|R1 |(175.07,−971.45) |0.431 |Down the rack aisle at s 8.75, from t 13.4|
|RW, fixed at y 13.38 |(186.28,−1007.52) |2.523, pitch 0.091 |Over the rack rows toward the docks|
|M1 |(164.55,−1020.32) |2.677 |Machining cells. The mill in the middle of the view is 6.3 m away|
|MW, fixed at y 13.48 |(186.28,−1007.52) |1.302, pitch 0.090 |Across the machining cells|
|A1 |(150.84,−980.24) |0.795 |The assembly benches|
|B1 |(147.55,−1050.26) |0.431 |The booth doors at 388|
|F1 |(−93.67,−1124.24) |−2.444 |Welding bays at 435|
|F2 |(−86.67,−1134.99) |−1.118 |The booth at 435, 4 m away|
|F3 |(−127.89,−1103.14) |2.268 |The five-high rack row|
|FW, fixed at y 19.65 |(−78.15,−1144.92) |2.281, pitch 0.096 |The whole main hall at 435|

If the columns differ from the lines assumed here, the audit moves these points with them.

### Racks and shipping

1. Milestone 1, player view. Capture R1. Expect rack rows two loads high on both sides, orange beams at 1.60 ± 0.01 m, a sign on each bay, and guarded columns down the middle. `pieces('phillip-388')` must report 60 bays, 240 positions, 197 loads, and 6, 0 and 8 loads in the three lanes. The six stand-in stacks must be gone.
2. Milestone 1, wide view. Capture RW. Expect three double rows, each 2.591 ± 0.01 m deep and 25.22 ± 0.02 m long, and at least 3.80 m between a load and a column guard everywhere. No load may touch another, a beam or the ceiling.
3. Milestone 1, walk. Start at (173.94,−957.50), yaw 0.431, inside the stair door. Steer to (169.34,−967.50), then (175.57,−970.36), then (163.13,−997.44) with W held. Expect arrival within 0.10 m of each, no jump and no stop longer than 0.5 s. At R1 walk into a full floor position and an empty one. Both stop a standing player, the first at the load and the second at the beam 1.60 m up.
4. Milestone 1, edge cases. Plan made-up halls 40 × 40 m with clear heights 3.406, 3.407 and 8.5 m and an 11.10 m column grid. Expect 0, 1 and 4 beam levels. With heights at 8.5 m and column lines 11.08, 6.98 and 6.96 m apart, expect single rows, single rows and bulk stacks. Force one load model to fail and expect a plain block of the same size and one warning. Force the whole plan to fail and expect the six stand-in stacks back and every other feature running. Stop and restart the features ten times through `walk.things` and expect the same number of meshes, bodies, barrier lines and listeners each time. Stand the player at (175.07,−971.45) before the swap and expect no push of more than 0.05 m.
5. Milestone 1, sight. Call the built `walk.perception.probe(observer, sample, true)`. The observer is `{world: 'waterloo', x: 172.31, y: 9.88, z: -977.45, yaw: 2.001}`. The sample is `{world: 'waterloo', revision: 0, points: [{role: 'body', detail: 'motion', x: 167, y: 10.48, z: -975}]}`, 0.60 m above the floor across the double row at s 5.55. After `fill(site, 1)` expect no `visible`. After `fill(site, 0)` expect the point seen under the beams, 5.85 m away. Perception sees movement to 4 + 36 × light metres, so this needs a light of 0.052.

### Machines and benches

6. Milestone 2, player view. Capture M1 and A1. Expect enclosed mills with door, window, panel, lamp and chip bin, a bench and pallets beside them, and facing rows of four benches in A1. In M1 no edge of a round part may show a flat longer than 8 pixels.
7. Milestone 2, wide view. Capture MW. `pieces` must report 36 machines, 72 benches, 2 bar racks and 384 bulk loads. The audit must print no overlap, nothing within 1.5 m of a column, and the 4 m inside each dock empty.
8. Milestone 2, edge cases. `navigation` has no routes inside a hall, so flood the collision grids from the stair door in 0.10 m steps with a body 0.45 m in radius. Expect it to reach every station and room door, which proves 0.90 m of width. Then walk one route to each zone. A jump onto a single 1.35 m load must succeed. One at a 2.70 m stack must fail, from the floor and from that load, because only 1.20 m is left below the ceiling. On a test page with a 6.0 m ceiling the same jump from the floor must reach the top.

### The steel shop

9. Milestone 3, player view. Capture F1, F2 and F3. Expect six bays with orange screens 2.10 m high, a booth 3.35 ± 0.01 m high with folding doors, and a rack row five loads high whose top load ends at 7.75 ± 0.02 m. The row must report 150 positions and 123 loads.
10. Milestone 3, wide view. Capture FW. Expect racks, presses, cutting table, bays and booth, with the way in from the grade door empty for its full 3.65 m. Drive a sedan from (−120.39,−1153.50), yaw −2.689, through the grade door, open from 08:00 to 11:00, to s 85.78, t 20 and back out without a touch.
11. Milestone 3, edge cases. Shut the booth doors and expect the player stopped by them and by every wall. Expect 0.91 m or more on all sides of the booth. Capture B1 and expect the same booth with 0.547 m to spare below the ceiling. Fail the booth model and expect a plain box.

### Shifts and controls

12. Milestone 4, player view. At M1 call `phase(machine, 0)` for the nearest mill by day and record 250 s of game time. Expect its door shut at 2 ± 0.1 s, green until 210 s, the door open at 212 ± 0.1 s, amber until 240 s, then green. Expect 29 green or amber lamps in `state()`.
13. Milestone 4, wide view. Capture MW at `2026-10-06T21:00:00-04:00` and `2026-10-06T23:30:00-04:00`. At 21:00 expect 6 machines running and no cell lamp. At 23:30 expect 4 machines and two lit cells. Read `.lux` of `at` from `night-light-rendering` 0.90 m above the floor under the lamp of the cell centred at (27.75,49.95), facing up, with that lamp on and then off. The difference must be 500 ± 25 lux. The docks must stay shut both times.
14. Milestone 4, stop button. At M1 step to 1.0 m from the button and press E at 0 s. Expect no change at 0.34 s, `stopped` once at 0.35 ± 0.02 s, a red lamp, and the spindle still at 1.85 ± 0.05 s. Set it running with `phase` and press again, walking away at 0.20 s: expect no change and no event. Press twice within 0.5 s and expect one event. Leave it stopped, skip to 07:01 the next day, and expect it still red.
15. Milestone 4, edge cases. On Friday 9 October 2026 at 23:30 expect no night crew. On Monday 12 October, Thanksgiving, expect nothing running at 10:00 and 23:30, and at 02:00 the crew that began on Sunday. Cut the power during a cycle and expect every lamp and sensor dark at once and no machine running when it returns. Open the page with reduced motion emulated and expect the arc's brightness to stay within 2%.

### Break-ins and damage

16. Milestone 5, player view. At `2026-10-06T21:00:00-04:00` stand at (176.55,−994.80), yaw 0.431, 10.7 m from the sensor on the column at local (22.2,44.4). Walk forward for 2 s. Expect one `tripped` after 0.5 ± 0.05 s and a red blink at 2 Hz for 5 s. Stand still for 10 s and expect no second one. Then set `fill(site, 1)` and walk back and forth between (169.79,−981.13) and (169.58,−981.59) for 10 s. The sensor at (0,33.3) is in range, but a full row stands between, so expect none.
17. Milestone 5, wide view. From a fixed camera at (163.22,−979.87), 3.0 m above the floor, looking at local (−5,17.6), capture the tool cage before and after one mesh panel is broken. Use `hit` with 1,480 kg at 10 m/s, 24 points each, and expect 76, 52, 28, 4 and 0. After the fifth the player can walk through a gap of 1.50 ± 0.02 m. If `container-contents` has code, open the chest and expect 5 to 11 tools, the same after a reload, and none back after they are taken until 07:00 on a working day. If not, expect a closed front and a report that says so.
18. Milestone 5, cartons. At an open load press E at 0 s. Expect one carton in both hands at 0.35 ± 0.02 s, one Inventory change and one fewer carton. A carton fills both hands, so a further press must refuse with `hands`. Call `emptyHands()`, which sets the carton on the floor in one Inventory change, and take the other 8 of the top layer that way. Then expect the next layer to be offered. Refuse the Inventory change and expect the carton still on the pile. Reload and expect 27 cartons on a load that began with 36.
19. Milestone 5, falling rack. At F3 hit the frame between the seventh and eighth bays with 1,480 kg at 20 m/s three times. Expect 51, 2 and 0, a 0.03 m bend, then a 0.08 m bend, then a fall. With both bays full by `fill`, expect 16 loose loads of their own mass, the two neighbouring frames standing, and all bodies at rest or asleep within 12 s. A person is 1.74 m tall, so with the player at F3 call `drop(500, -127.89, -1103.14, 3.34)`, which lets a loose load fall with its underside 1.60 m above the head. Expect one hit of 15 to 17 points before the body's own rules. Skip three working shift starts with the player 60 m away and expect the rack whole.
20. Milestone 5, edge case. Take 500 cartons and open 200 wraps, then save. Expect at most 20,000 bytes from this item and a clean load, and print how much Inventory's own save grew. `take` and `put` the same serial twice and expect one change. Put a 1,001 kg load in a rack and expect `too-heavy`.

### Breweries and small units

21. Milestone 6, player view. On the test page for `brewery` stand at x 12, y 15, looking toward the tanks. Expect eight tanks with cones, legs, hoses, valves and gauges, 2.79 ± 0.01 m high and 1.83 ± 0.01 m apart, and a drain in front. Print the volume of the tank mesh's inside. It must be 1.467 m³ ± 2%.
22. Milestone 6, wide view. Capture each of the six test units from its front wall, 0.6 m below the ceiling, looking to the back. A reviewer with only the pictures and the six names must name each one. Pieces must follow the order in the tables, and the public door must keep 1.20 m.
23. Milestone 6, edge cases. Set one tank's day to 1, 8, 13 and 14 and expect fermenting, cold, emptying and cleaning. Break a full tank and expect it empty after 20 ± 0.5 s and a wet floor to 4 m. A brewery planned in a unit 8 × 12 m must give one named reason and no pieces, and one in 18 × 44 m more tanks, none cut in half. If no small unit is live, the check reports `light-industrial-units: absent` and passes on the pages alone.

### Both cities

24. Milestone 7, coverage. Run the audit twice, in source and reverse order, and expect identical bytes, 224 large sites, 390 positions at the two live halls, six breweries and no overlap. Capture ten sites chosen by seed 17, five in each city, on test pages, from inside the first door and from a high corner. Give one site an unknown programme, one a height of 2 m and one no door. Expect one named problem each and the others unchanged.
25. Milestone 7, detail. Capture all ten views with normal and with full detail, at 10:00 and at 23:30. At most 1% of the pixels this item covers may differ by more than 8 of 255, chosen. Move from 6 to 10 m and from 28 to 32 m from a rack, a mill and a load in 0.1 m steps under the same rule. Do the same from outside at (183.12,−953.80), yaw 0.430, looking through the open `D2`, at 10:00 only, because `D2` is shut after 15:00.
26. Milestone 7, speed. At local (20.7,42.5), yaw 0.431, and at R1, by day with 29 machines running, record 120 updates in three runs after 10 s, with this item's work inside `scope` from `performance-budget`. That call measures only in a connected session, so the script starts one. Record the same views first with this item off. Take the 114th of 120 in order, then the middle run. The limits are those in Art direction: 1 ms and 100,000 triangles on a laptop, 2 ms and 50,000 in the 844×390 touch layout, with their calls and texture bytes. The audit must print at most 3,000 barrier lines for each site.

At every milestone the tests named above must still pass.

## Out of scope

- Walls, roofs, columns, docks, hall lights, working hours and yards: `warehouses-and-plants`. Small units' shells, fronts and doors: `light-industrial-units`.
- Driving trucks and moving loads: `forklifts-and-pallet-jacks`. Loose boxes, hand trucks and empty pallets elsewhere: `moving-boxes-dollies-and-pallets`.
- People at work and shift traffic: `manufacturing-and-warehouse-workers`. Jobs: `job-warehouse-worker` and `job-brewery-worker`. The truck theft: `heist-warehouse-truck`.
- Alarms, calls and guards: `home-security-alarms`, `alarm-and-security-hardware` and `job-security-guard`. Picking locks: `lock-picking`. Cameras: `security-cameras`.
- Making things: `metalworking-station`, `woodworking-station` and `laser-cutting-and-cnc`.
- Repair garages: `auto-repair-and-tire-shops`. Hardware stores and shop stockrooms: `hardware-and-home-improvement-interiors` and `back-of-house-rooms`.
- Taprooms: the tenant's items. Brewpubs: their landmark items.
- Named plants: `kitchener-business-and-industrial-parks` and `north-waterloo-business-parks`.
- Fire: `fire-ignition-and-spread`. Falling walls: `building-destruction-layers`. Rooftop ducts: `commercial-building-services`.
