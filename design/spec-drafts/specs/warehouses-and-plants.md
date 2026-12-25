# Warehouses, distribution centres and manufacturing plants

## Summary

Build the big working buildings of both cities: concrete-panel warehouses with rows of dock doors, cold stores, modern plants, and older block, brick and metal plants with stacks, silos and tanks. Two are inside today's playable ground, at 435 and 388 Phillip Street in Waterloo, and both become real buildings with floors, columns and doors that open. The kit also covers truck courts, sunken docks, fenced yards and stacked stock. It then builds 224 candidate footprints, 190 in Kitchener and 34 in Waterloo. Later items bring racks, machines, trucks and workers.

## References

All pages, data and pictures were read on 24 December 2026. No footage was watched and no street-level picture was found. Clear heights, column spacing, stacks and panel sizes have no source and are marked chosen.

- [Waterloo aerial imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, spring 2026, 10 cm. Take the parts and positions of 435 and 388 Phillip Street given below. Measure from it and never ship it.
- [Kitchener 2026 aerial imagery](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer), layer 48, no flight date. Its licence does not allow reuse, so measure only. Take the dock rows, courts, silos and tanks.
- [Kitchener Building Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Outlines/FeatureServer/0), edited 8 December 2026. Take the 946 active industrial outlines, their storeys and assessment codes.
- [Kitchener Business Park areas](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Business_Park/FeatureServer/0). Huron Business Park covers 5,280,416 m². Take the outline.
- [OpenStreetMap](https://www.openstreetmap.org/copyright), read through Overpass, data of 24 December 2026. Take Waterloo's footprints, mapped loading docks, tanks, silos and chimneys.
- [Blue Giant, dock height](https://www.bluegiant.com/architects/planning-and-design/dock-height/), no date. Take the common dock height, 1.219 to 1.321 m, and the steepest plate slope, 10% for electric trucks and 15% for gas or diesel.
- [Blue Giant, door size](https://www.bluegiant.com/architects/planning-and-design/door-size/), no date. Doors 9 ft wide suit trailers 8 ft 6 in wide, and 8, 9 and 10 ft are the usual heights. Take 9 by 9 ft, 2.743 m.
- [Blue Giant, truck berths](https://www.bluegiant.com/architects/planning-and-design/truck-berths/), no date. Take berths 12 ft, 3.70 m, from centre to centre.
- [Blue Giant, leveler width and length](https://www.bluegiant.com/architects/planning-and-design/leveler-width-and-length/), no date. Take a plate of 6 by 8 ft and the standard lip of 0.406 m.
- [Blue Giant, dock bumpers](https://www.bluegiant.com/architects/planning-and-design/dock-bumpers/), [dock types](https://www.bluegiant.com/architects/planning-and-design/dock-types/) and [dock approach](https://www.bluegiant.com/architects/planning-and-design/dock-approach/), no date. Take bumpers 4 to 5.5 inches thick, a dock face at least 4 inches out, and a sunken approach that falls at most 10%.
- [Blue Giant, dock access](https://www.bluegiant.com/architects/planning-and-design/dock-access/), no date. A 65 ft truck needs 135 ft, 41.1 m, of clear ground, and asphalt needs a concrete strip where trailer legs stand. Take the court depth and the strip.
- [Waterloo Zoning By-law 2018-050](https://www.waterloo.ca/media/ybpnbhdm/zoning-bylaw.pdf), consolidated spring 2026. Take the loading space counts in Tables 6I and 6K, and the fence and screen around outdoor storage.
- [Kitchener Zoning By-law 2019-051, Section 5](https://app2.kitchener.ca/appdocs/Zonebylaw2019/PublishedCurrentText/SECTION%205%20-%20Parking,%20Loading,%20and%20Stacking//Section%205.pdf), April 2026. Take 6 m from the street line to loading spaces.
- [Tilt up, Wikipedia](https://en.wikipedia.org/wiki/Tilt_up), 2 January 2026. Take the visible joints between tall panels.

## Player experience

**A good one.** The player comes round the back of a plant off Phillip Street. Three dock doors stand a metre and a quarter above the asphalt, black bumpers scarred, one door rolled up. Through it they see a deep lit hall with rows of steel columns. A stair leads to a plain steel door. On a cold morning a white plume leans off the stack across the road.

**A bad one.** The building is a stretched box with painted doors. The dock is at ankle height. An open door shows a black rectangle.

**What the player can do.** Walk in through an open door or up the stair, run a dock door from the wall switch, stand on the plate, hide behind stock, ram a yard door, and leave by the back.

## Behaviour and numbers

### Words used here

Positions are metres east (x) and south (z) in game coordinates, and heights are the game's y. A **module** is one repeat of a wall. A **sill** is the edge of a dock floor above the ground outside. A **live** building stands on playable ground today. The others are drawn on isolated pages until `world-streaming` reaches them.

Along a named wall, **s** is the distance in metres from its first corner and **o** is the distance outward.

### Which buildings belong here

**Kitchener.** Take every active outline with subcategory INDUSTRIAL, except assessment codes 580 and 575 (divided units), 531 (self-storage), 590, 558 and 560 (utilities), and 593 and 512 (pits and concrete). Keep the rest if the net footprint is at least 2,000 m², a chosen limit, or if the code is 510, 513, 516, 528, 529 or 550 (heavy works, food, cold store, fuel) and the footprint is at least 200 m².

A node script over the downloaded outlines gives 190 buildings and 1,364,944 m², median 4,293 m², largest 47,226 m². Of these, 45 lie in Huron Business Park, 4 in Grand River West, 4 in Bridgeport and 137 elsewhere.

Sixteen have three or more storeys. Give one to `early-industrial-factory-buildings` when `building-classification` dates it before 1951. The 1913 plant at 101 Glasgow Street goes to `kitchener-business-and-industrial-parks`.

**Waterloo.** The city's footprint layer has no industrial type. Take OpenStreetMap buildings tagged `industrial`, `warehouse` or `manufacture` of at least 2,000 m². That gives 34 without East Campus Hall, 287,748 m² in all, median 6,149 m². The largest is 31,773 m².

**The wishlist's counts.** Kitchener's 234 industrial and 35 warehouse outlines still hold. For Waterloo use this extract's 93 industrial buildings, 11 warehouses and 10 tanks, not 176, 39 and 37.

Smaller buildings belong to `light-industrial-units`.

### Families

|Family |Look |Rule |Kitchener |Waterloo|
|---|---|---|---|---|
|`tilt` |Tall plain concrete panels, few windows, a long dock row |Code 530 or OSM `warehouse` |44 |5|
|`highbay` |Very tall insulated metal box with lower docks in front |Code 529 |1 |0|
|`plant-modern` |Metal panels over a concrete base, glass office front |Other codes, built 1985 or later |21 |see below|
|`plant-older` |Block or brick below, ribbed metal above, joined halls of different heights |Other codes, built before 1985 |14 |see below|

In Kitchener 110 more plants have no year. Their family comes from the era in `building-classification`, and `plant-older` is the fallback. The same goes for Waterloo's 29 plants. An observed look beats the rule.

### Walls, floors and roofs

|Part |Value |Source|
|---|---|---|
|Module width |Wall length ÷ ⌈length ÷ 7.40⌉ |7.40 m is two dock berths|
|Wall and slab |0.24 m and 0.18 m |[building-shell-generator](building-shell-generator.md)|
|Columns |11.10 m apart, or half the hall where it is under 24 m deep |Three berths, chosen|
|Clear height |`tilt` 8.5 m, `highbay` 20 m, `plant-modern` 8.0 m, `plant-older` 6.0 m |Chosen|
|Parapet |0.90 m above the deck, 0.40 m on `plant-older` |Chosen|
|Panel joint on `tilt` |20 mm wide, 12 mm deep, filled |Chosen|
|Rib on metal siding |Every 0.153 m |The game's present wall|
|Office front |12 m deep, two storeys, street side, over 4,000 m² |Seen at 50 Northland Road; size chosen|
|Floor load for vehicles |24 kPa |Chosen|

The 140.29 m wall at 435 Phillip Street is 19 modules of 7.38 m. A wall that carries docks starts its modules at the first dock instead, so no joint crosses a door.

Known heights beat the table. The two live buildings keep their `campus.json` heights.

### Docks

One dock is this set of parts.

|Part |Value|
|---|---|
|Berth |3.70 m from centre to centre|
|Door |Sectional, 2.743 m wide and 2.743 m high, powered, 8 s for a full stroke|
|Sill |1.25 m above level ground, allowed 1.20 to 1.32 m|
|Bumpers |Two, 0.254 m wide, 0.508 m high, 0.114 m thick, tops 0.05 m below the sill|
|Dock plate |1.829 m wide, 2.438 m long, flush with the floor when stored, lip 0.406 m|
|Plate load |13,600 kg, chosen|
|Shelter |Fabric pads 0.30 m wide and 0.40 m deep at both sides and the head|
|Guide lines |Yellow, 0.10 m wide, 12 m long, at each side of the berth|
|Landing strip |Concrete, 3.0 m wide, centred 12.0 m from the wall|
|Signal |One red and one green lamp, red above green, at the left jamb, 2.0 m above the sill outside and 1.5 m inside|

Bumper width, shelter, lines, strip place and signal are chosen.

A dry van's floor is 1.226 m up in [semi-trucks-and-trailers](semi-trucks-and-trailers.md), so on level ground it stands 1.250 − 1.226 = 0.024 m below the floor. Plate and lip are 2.438 + 0.406 = 2.844 m long, so at the 10% limit they bridge 0.284 m up or down. Beyond that the plate refuses with "too high" or "too low", and the door stays usable for people.

**The plate cycle** takes 8.5 s: 4.0 s to rise 0.25 m, 1.5 s to throw the lip and 3.0 s to settle on the trailer. It starts only when a trailer has stopped within 0.10 m of the bumpers, the door is fully open and nobody stands on the plate or in the trailer's first metre. To store it, the same times run backwards.

**How many docks.** Use the larger of two numbers. The first is the by-law's: 1 for 250 to 2,500 m², 2 to 4,000, 3 to 10,000 and 4 above. The second is footprint ÷ 1,000 for `tilt` and `highbay` or ÷ 2,500 for plants, rounded up, both chosen. An observed count beats both.

|Footprint |Plant |Warehouse|
|---|---|---|
|2,000 m² |1 |2|
|4,001 m² |3 |5|
|10,001 m² |5 |11|
|47,226 m² |19 |48|

The row must fit: at most ⌊(wall length − 3.0) ÷ 3.70⌋ docks on one wall. Docks left over are dropped and listed by the audit. The dock wall is the longest wall that does not face a public street, has 41 m of clear ground, and lies at least 6 m from the street line. If none has 41 m, take the deepest and use straight-truck docks, which need 18 m, chosen.

The rule asks for 860 docks in Kitchener and 150 in Waterloo. Observed counts change 435 Phillip Street from 3 to 1, 388 from 6 to 4 and 299 Trillium Drive from 34 to 14: 1,010 − 2 − 2 − 20 = 986, before the fit rule.

**Dock forms.** `flush` is the normal one. `notch` sets two or more docks back into the building by 4 m, as at 1560 Battler Road. `well` sinks the ground for a building whose floor is at yard level: it falls 1.25 m at 8% over 15.6 m, between 0.20 m walls with a 1.07 m rail and a drain at the bottom, as at 50 Northland Road. `grade` is a door at ground level with a ramp no steeper than 8%.

**Grade doors** are 3.658 m wide and 4.267 m high, or 3.048 m high under a low roof, both chosen.

### The truck court

The court is asphalt at least 41 m deep from the dock wall. The first 13 m is concrete, as at 1560 Battler Road, and it falls 1% away from the wall for drainage. The outer edge has a 0.15 m curb. Trailer spots along the far edge are 3.70 m apart and 16.2 m long, where the picture shows them.

### 435 Phillip Street, `phillip-435`

This is map building 133938875, 5,013 m² with a perimeter of 392.7 m. Today `phillipWarehouse` in `src/city-facades.ts` paints it on a hollow box 10.55 m high on a base at 12.55. Family `plant-older`. Its invented operator is Pikestaff Steel Works.

|Part |Build|
|---|---|
|Main hall |The southern 23.2 m of depth along the 140.29 m south wall, but only 9.16 m deep in the western 15.8 m, where the outline leaves an open notch. Top at 23.10|
|North bay |The rest of the outline, 7.3 to 19.1 m deep, top at 20.15, a chosen 7.60 m above the base because the picture shows it lower|
|Offices |Two blocks with gravel roofs at the north-east, centred on (−98,−1152) and (−84.4,−1154.3), top at 16.55, chosen. The second looks 5.7 m further north in the picture, which is outside the map outline|
|Floor |12.65, 0.10 m above the map's base|
|South wall |Block to 2.05 m, dark band, then light ribbed siding, the colours used today: 0xc1b49e, 0x62534b and 0xbec0ba|
|Wall stack |On the south wall at (−151.04,−1085.21), radius 0.266 m, from 2.63 m above the base to 2.18 m above the roof edge, top at 25.28, as drawn today|
|Roof ventilators |Four round turbines 1.25 m wide at (−66.5,−1143.3), (−87.0,−1133.0), (−107.4,−1122.6) and (−157.5,−1099.0)|
|Roof cooler |7.0 × 4.5 × 3.0 m with two 2.4 m fans, and a 0.5 m flue 3 m tall beside it. The picture puts it at (−124,−1125), across the step between the roofs. Build it 2.1 m north at (−124.9,−1126.8), all on the north bay|
|Grade door |3.658 × 4.267 m on the north wall at (−116.32,−1145.15)|
|Service door |On the south wall at (−120.33,−1100.15), where today's wall paints a brown door. The ground there is 12.10, so three risers of 0.183 m|

Bay depth, ventilators and cooler were measured from the picture, where roof height shifts things by up to 3 m. The grade door is inferred. Building 133938875 is 10.55 m high and `city-skyline.ts` skips city buildings under 12 m, so neither live building has a skyline mass today.

The north wall runs from (−105.48,−1150.30) to (−191.63,−1109.33), and the door is at s 12. The ground is 12.45 one metre out and 12.40 three metres out. The floor is 0.20 to 0.25 m higher, so the ramp is 0.25 ÷ 0.08 = 3.1 m long.

### 388 Phillip Street, `phillip-388`

This is map building 133938876, 12,639 m² with a perimeter of 527.5 m, 5.08 m high on a base at 9.76. Its top is 14.84. Family `plant-older`. Its invented operator is Larkfield Components. Walls get painted block to 1.2 m and ribbed siding above, both inferred.

The floor is at 9.88. Under a 0.40 m parapet, a 0.16 m deck and 0.50 m joists the clear height is 14.84 − 0.40 − 0.16 − 0.50 − 9.88 = 3.90 m.

**Ground under both floors.** Today's ground stands above them: at 331 of 5,022 one-metre samples inside 435, up to 12.69, and at 2,539 of 12,641 inside 388, up to 10.31. Cut the drawn ground 0.12 m inside the wall lines with convex pieces added to `pits` in `src/excavation.ts`. `excavate` cuts a triangle by the first piece it finds only, so extend it to use every piece that touches the triangle. The cut stays if a model fails, because the closed box hides it.

**The dock wall** runs from (172.71,−955.62) to (234.92,−984.20), 68.46 m. Outward is (0.4175, 0.9087). The ground dips here, so docks fit without digging.

|Opening |s |Wall point |Ground 1 m out |Sill|
|---|---|---|---|---|
|Stair door |1.9 |(174.44,−956.41) |8.62 |1.26 m|
|`D1` |5.0 |(177.25,−957.71) |8.607 |1.273 m|
|`D2` |8.7 |(180.62,−959.25) |8.622 |1.258 m|
|`D3` |12.4 |(183.98,−960.80) |8.681 |1.199 m|
|Yard door `G1`, 3.658 × 3.048 m |50.0 |(218.14,−976.49) |9.722 |0.158 m, a 2.0 m ramp|

`D3` rounds to 1.20 m. The picture shows two loading spots about 7 m further along, near (186.8,−962.6) and (189.6,−963.0), but the ground there leaves only 1.11 to 1.01 m. So the three docks stand where the sill is right. This is chosen. Those two marks lie against or behind the map's wall, so put the steel plate at (187.6,−960.8), 1.5 m out, and a pad for a roll-off bin at (191.0,−960.0), 3.7 m out.

In a node script a strip 3.6 m wide in front of each dock is free from 1 m to 40 m out, and the ground rises from about 8.6 to 9.5. Each dock stops a trailer 0.114 m from the wall: `D1` at (177.30,−957.61), `D2` at (180.67,−959.15), `D3` at (184.03,−960.70). Trailers 2.591 m wide leave 1.109 m between them.

The stair has seven risers of about 0.18 m, treads of 0.28 m, a landing 1.2 m square and a 1.07 m rail. It falls away from `D1`, toward s −0.4, clear of the first berth.

**The roof** is dark between two white parts, as in the picture, with a glazed strip 12.5 m long and 4 m wide at (213,−1005) and 14 small roof units left to `commercial-building-services`.

### The fenced yard at 388 Phillip Street

|Run |Path |Length |Evidence|
|---|---|---|---|
|West |(209.73,−972.52), on the wall, to (221.6,−940.1) |34.52 m |Observed|
|Shed side |(221.6,−940.1) to (231.5,−944.6) |10.87 m |Inferred|
|South |(231.5,−944.6), (256.5,−956.2), (270.0,−962.5) |42.46 m |Observed|
|East |(270.0,−962.5) to (257.5,−989.5) |29.75 m |Observed|
|North |(257.5,−989.5) to (229.88,−995.09), on the east wall |28.18 m |Inferred|

That is 145.78 m of fence, and the building closes the rest. The west line is cut at the map's wall. The north line passes behind the bundle at (242,−990). The ground rises from 9.6 at the west side to 11.7 at the east. Use family `industrial-barbed-waterloo` from [chain-link-fences](chain-link-fences.md) with dark green slats on the west and south sides, because the by-law asks for a screen.

The gate is inferred: one rolling gate, 7.32 m clear, from (233.31,−945.44) to (239.95,−948.52). Its 10.25 m leaf slides east behind the fence to (249.25,−952.84), inside the 27.56 m first leg. It is open from 07:00 to 16:00 on working days.

Inside stand a metal shed 10.0 by 6.5 by 2.8 m at (227,−947.5), four tarped stacks 2.4 m wide with centres from (213.4,−967.6) to (219,−957), moved up to 1.5 m so they clear the fence, 26 bundles of long metal in two rows from (242,−990) to (250,−968), one timber crate at (256.5,−958.5) and a worn concrete slab. Other positions are observed and sizes are read from the picture. A person can climb a stack up to 1.2 m high with today's jump and hide behind it. A car stops against it.

### Stacks, silos and tanks

|ID |Place |What to build |Evidence|
|---|---|---|---|
|`stack-bend` |(4796.8,2819) |Free-standing round masonry stack, 1.7 m wide at the foot, 1.4 m at the top, 22 m high |Seen; height chosen|
|`silos-manitou` |(7592.3,7807.5), (7601.5,7806.0) |Two white steel silos 6.1 m wide, 14 m high, a catwalk between and a rusty duct with a fan house |Seen; height chosen|
|`silos-kingsway` |(7612,4157), (7609.5,4175) |Two white silos 2.5 and 3.5 m wide, 13 m high, on the plant's west wall |Seen; height chosen|
|`silo-lancaster` |(4576,−1283) |Four joined concrete cylinders 5.5 m wide, 24 m high, with a head house |Seen; height chosen|
|`tanks-fuel` |(4807,720) |One flat steel tank 22.3 m wide, 9 m high, with a spiral stair; four upright tanks 3.4 m wide, 9 m high, at (4804.5,743.5), (4809.5,743), (4805.5,748.5) and (4810.7,748), inside a 0.9 m wall |Outline and picture; heights chosen|
|`tank-gas` |(841,−4324) |One upright gas tank 2.2 m wide, 8 m high, on three legs with a finned coil |OSM; size chosen|
|`tanks-digester` |(2605,−2038), (2618,−2079) |Two round tanks 31.9 m wide, wall 7 m, domed ribbed cover rising 4 m |OSM gives 799 m² each; heights chosen|

That is one free stack, five silos and eight tanks, counting the joined cylinders as one silo. The wall stack at 435 Phillip Street makes a second stack. This item models no spill. The tank record offers `contents: fuel` to `fire-ignition-and-spread`.

OpenStreetMap also has two tanks at (−381,−2731) and (−383,−2736). The 2026 picture shows a fenced pad and no tanks, so leave them out. The silo at (1976,−4903) stands among farm sheds and belongs to `farm-outbuildings`. The campus tanks belong to the campus.

### Working hours

Hours come from `commercial-unit-tenancy`. Until it exists use this chosen table on working days, with the clock's public holidays closed.

|Building |At work |Doors that stand open|
|---|---|---|
|`phillip-435` |07:00–15:30 |Grade door 08:00–11:00 when the air is 5 °C or warmer|
|`phillip-388` |07:00–15:30 |`D2` 09:00–15:00 when the air is 5 °C or warmer; `G1` 09:00–12:00 at the same limit|
|Other `tilt`, `highbay` |06:00–22:00 |A dock with a trailer in it|
|Other plants |07:00–23:00, two shifts |One grade door in three, by a hash of its ID, at 12 °C or warmer|

Any other door is shut and a person inside opens it with the wall switch. Doors in the door family start locked, so unlock the motor with `schedule(key, false)`, and give the outside `keySwitch` an `authorize` that answers by hours. A powered request is a toggle: it opens a shut door, closes an open one and stops a moving one. So read the door first and send a request only when its state is wrong. A closing door whose path is not clear answers `protected`; ask again every second, chosen.

### Light, steam and sound

**Lamps.** One wall lamp for each pair of docks, 4.50 m above the court, 1,000 cd, range 30 m, aimed 30° out from straight down, with a full beam to 50° and none past 75°. The first two at 388 Phillip Street are at s 6.85 and s 10.55, height 13.12. At s 8.7 and 6.0 m out, each is √(36 + 20.25 + 3.42) = 7.72 m away and gives 1,000 × 0.583 × 0.9956 ÷ 59.67 = 9.72 lux on level ground, so the two give 19.4 lux. They run from dusk to dawn. A closed building keeps them on.

**Hall lights** hang at the clear height H. Each has 150 × H² candela, which gives 150 lux straight below, or 2,282 cd at 388 Phillip Street. They stand every 11.1 m, are on during hours, and one in ten stays on at night. Register only the 12 nearest to an open door or to the player inside.

**Steam.** A running stack makes a white plume in cold air. Its length is 4 + 0.6 × (10 − T) metres, held between 4 and 22, with T in °C. At 10 °C it is 4 m, at 0 °C it is 10 m, and from −20 °C down it stays 22 m. Between 12 and 15 °C it fades out, and above 15 °C there is none. It leans from vertical by atan(wind ÷ 5), at most 75°: 0° in still air and 63° at 10 m/s. All chosen. It ends with the shift over 60 s. It has at most 24 soft cards, fades with distance and casts no hard shadow.

**Roof fans** turn at 180 turns a minute while running, and round ventilators at 12 turns a minute for each m/s of wind, up to 240. Between 0 and 1 m/s they stand still.

**Sound.** Dock doors use the door family's sounds. The plate adds a pump hum and a steel clang. `ambience-industrial-areas` plays the fans, coolers and stacks from `sources`. Source levels at 3 m are chosen: cooler 72 dB, stack fan 68 dB, compressor 70 dB, plate 78 dB.

### Damage

`damage-model` gives a hit floor(min(40, v) × √(min(4,000, m) ÷ 60)) points, divided by 2 for metal and 4 for masonry or steel, from 100.

|Hit |Metal door loses |Block wall loses|
|---|---|---|
|1,480 kg sedan at 10 m/s |24 |12|
|1,480 kg sedan at 20 m/s |49 |24|
|Truck of 4,000 kg or more at 5 m/s |20 |10|
|Truck of 4,000 kg or more at 20 m/s |81 |40|

- A door section breaks on the third 20 m/s hit from a sedan: 51, then 2, then 0. It falls inside as a loose body of its own mass, and the sections above follow the door family's rule. `G1` has six sections of 0.508 m, so breaking the bottom three opens 1.52 m, enough for a sedan. Car hits already reach the doors. Today a broken section only leaves a receipt in `releases(key)` and the rest of the door jams, so this item reads the receipt and places the loose section until `breakage-and-debris` does.
- A block module breaks on the fifth such hit: 76, 52, 28, 4, 0. It leaves a rough hole 3.6 m wide and 2.0 m high with rubble. The siding above stays and hangs from its rails. Today each straight wall between two corners is one breakable `masonry` part in `damage-model/world.ts`, and five such hits open its whole length. The modules replace those parts, and a save with an old broken wall loads with the new wall whole.
- A `tilt` panel holds up the roof, so it only marks and chips. Register it as not removable.
- A stack, silo or tank is fixed and only marks. Register masonry stacks and concrete silos as `masonry` and the rest as `steel`. Falling ones wait for `building-destruction-layers`.
- The car gets the opposite push and its own damage.
- A person hit by a closing dock door stops it, and it goes back up, by the door family's rule.

## States and edge cases

|State |What changes|
|---|---|
|`working` |Hall lights, open doors, fans, plume, signals live|
|`closed` |Doors shut, one hall light in ten, lamps by night, no plume|
|`vacant` |No operator sign, no lights inside, dust on the glass, gate chained|
|`no power` |Lamps, hall lights, fans and plates dead. A person inside presses Release, then lifts the door by hand in 16 s, the door family's manual time|
|`docked` |Signal red outside, plate may run|
|`failed` |The old block and wall stay, on the cut ground|

- **Door open, no truck.** The dock is an open edge 1.20 to 1.27 m high. A fall from it does no harm, because the model counts falls from 9 m. Walking up is blocked, but today's jump climbs edges up to 1.84 m, so a player can climb in. Keep that.
- **Truck leaves with the plate out.** The lip drops in 0.5 s, the plate goes back to floor level, and anybody on it stays standing on the plate. Someone in the gap falls to the court.
- **Truck leaves with a person in the trailer.** They ride with it.
- **Trailer too high, too low or crooked.** The plate refuses and says why. More than 3° or 0.15 m off centre is crooked, chosen.
- **Two trucks for one dock.** The dock belongs to the first reservation. The second is told `in-use`.
- **Something in the door's path.** The door stops and goes back by the door family's rule.
- **Player inside at closing.** Lights drop and doors shut. The stair door always opens from inside.
- **Cold and heat.** A door that stood open shuts when the air falls 1 °C below its limit and opens again 1 °C above it, so it does not flutter.
- **A hall is not a `Room`.** `rooms.active` stays empty, and nothing that waits for a room happens. Drawing the roof inside `Architecture.group` makes the point `covered`: rain and snow stop, while wind, outside air and outside sound stay. `Physics.roof` must return the hall's ceiling, or the camera and jumps pass through it. `perception` gives a person inside half of daylight and nothing from lamps after dark. `manufacturing-and-warehouse-workers` must supply a scene with the hall lamps before residents notice things there at night.
- **Rain and snow.** None falls in a hall. Within 3 m of an open door the floor gets wet in rain, chosen. Snow lies on roofs, courts, stacks of stock and tank tops from `surface-weather-layer`. Working fans and stacks keep 0.5 m around them bare.
- **Ground does not fit.** If a planned sill, rounded to 0.01 m, is outside 1.20 to 1.32 m, choose the floor again. If none fits, use `well`, then `grade`, and say so in the audit.
- **Footprint with a hole or an arm under 6 m wide.** Docks and doors skip those walls. The hall follows the real outline.
- **Reload.** Door poses and damage come back from their own owners. This item saves plate state for docks in use and nothing else. A plate that was moving loads as stored.
- **Leaving and coming back.** Halls, courts, yards, docks, lamps and stock load and unload as one set. The switch happens at once.
- **Broken data.** A building that fails keeps its old box, wall and barriers, with one warning naming it.
- **Turned off.** Remove everything here except the cut under the floors, give back the old drawing and collision, and release docks, lights, fences and sound sources.

## Interfaces

Put code, Blender sources and exports in `warehouses-and-plants/` under `src/things/`, `tools/things/` and `public/assets/things/`. Register through `setup(ctx)` with `version: 1`, `accepts`, `save`, `ctx.signal` and `ctx.onCleanup`. Put only features whose code folder exists in `requires`. A `requires` name without code, or an error thrown or rejected in `setup`, stops every feature and the map. An error in `update` stops this item and everything that depends on it. So catch each site's work, also after an `await`, warn, and leave the old building.

### What this item provides

`ctx.get<Industry>('warehouses-and-plants')` offers these calls. None exists today. Values are copies. An unknown site, dock, state or event name throws an error that names it.

- `sites(filter)` and `site(id)`: footprint, city, family, address, state, evidence, floor height, clear height, hall polygons, columns, floor load, court and yard polygons, and whether it is live.
- `docks(site)`: ID, wall point, outward direction, sill, form, door ID, plate state, trailer stop point, clear length ahead, lamp, and the inside pose where goods are taken.
- `openings(site)`: grade, stair and office doors with door IDs, sizes and ramps.
- `reserveDock(dock, owner)` returns a release function or `in-use`. `plate(dock, 'out' | 'stored', actor)` returns `ok`, `no-trailer`, `door`, `occupied`, `too-high`, `too-low`, `crooked` or `no-power`.
- `spots(site)`: poses with a kind: `forklift-parking`, `break-table`, `smoking`, `time-clock`, `trailer-parking`, `roof-ladder` and `bin-pad`.
- `sources(site)`: sound sources with place, kind, level and a `running` flag.
- `fit(site, owner, batch)`: another owner fills the hall. It removes this item's stand-in goods in the same update and gives them back on release.
- `setWork(site, state, owner)`: overrides hours for a strike, a fire or a mission, and returns a release.
- `on(kind, fn)`: `opened`, `shut`, `docked`, `plate`, `shift`, `broken`, `ready` and `removed`. Listeners run after the change is complete. One that throws is removed with a warning, and one with long work must queue it.

### For the items that depend on this one

- `industrial-interiors`: `site`, `docks`, `openings` and `fit`. Keep 4.0 m clear inside each dock, and 1.5 m around columns for guards.
- `kitchener-business-and-industrial-parks`: `site` and `setWork`, and a builder call `plan(record)` that accepts its own measured record for a named plant. That record beats the rules here.
- `manufacturing-and-warehouse-workers`: `openings`, `docks`, `spots` and `shift`.
- `ambience-industrial-areas`: `sources`, `sites` and `on('shift')`.
- `goods-movement-truck-trips`: `docks`, `reserveDock` and trailer spots through `semi-trucks-and-trailers`.
- `cn-kitchener-yard`: a spur-side door is an opening with `rail: true` and a floor 1.20 m above the rail, chosen.
- `forklifts-and-pallet-jacks`, which has no spec yet: the door, load and slope limits above, and parking spots. A vehicle wider than 1.8 m or taller than 2.6 m must refuse the plate.
- `job-warehouse-worker` and `heist-warehouse-truck`: `docks`, `plate`, `reserveDock`, `setWork` and hall poses.

### What it uses

- **Shell generator**, a spec without code. Ask for plans through `planShell`. Until then build the same shapes here, behind one file `shell.ts`.
- **Commercial unit tenancy**, a spec without code. Read `building`, `unit`, `branch` and `hours`. Until then use the tables above and the two invented names. A site with several units shows one operator for each occupied span.
- **Exterior doors**, built. Use `sectional` for docks and grade doors and `service` for people. No building calls `bind` yet, only the family's test page. One bad cut refuses the whole `bind`, so bind each door by itself. Today it accepts powered doors only 2.1336 m high and throws for any other height, and `service` doors only 1.000 by 2.144 m. The change is below.
- **Semi-trucks**, a spec without code. Call `registerDock` with the stop point, direction, sill, clear length and path, and listen for `docked` and `left`. If its `turn` refuses a full rig at 388 Phillip Street, the docks serve straight trucks.
- **Chain-link fences**, a spec without code. `registerRun` for the five runs and the gate. Until then draw 1.829 m posts and mesh with a solid barrier and a gate leaf that moves by the same numbers, in one file.
- **Roof kit**, a spec without code. Ask `planRoof` for flat, monitor and sawtooth roofs. Until then build flat ones here.
- **Built services**: `placement-data` for sites, docks and stock; `material-library` ; `night-light-rendering` through `register`; `damage-model` through `bindOwner`, `registerPart` and a chained `locate`, as the door family does; `physics-and-ragdoll` through `registerBody`; `level-of-detail` through `registerPart` and `registerOpening`; `world-streaming` through `register(provider)`; `wind-field`, `temperature-and-comfort` and `game-clock` for plume, fans and hours; `sign-face-generator` and `localized-text-system` for the name boards, dock numbers and notices in English and French; `asset-pipeline` for all models.

### Existing code to change

- `src/city-facades.ts`: `phillipWarehouse`, called at line 409 for building 133938875, stays for good as the fallback before the new shell is ready and after a failure.
- `src/buildings.ts` (`Architecture`): skip the box and walls of a building while this item draws it. Today it draws one from 440 m and drops it past 485 m.
- `src/layout.ts` (`Plan.floor`) and `src/physics.ts` (`shells`, `roof`): for a building without `visit`, `floor` returns the ground, and no hook lets another item set it. Add hooks for the floor with its dock edge, stair and ramps, for the ceiling, and for taking a building's shell barriers out and putting them back. Swap drawing, floor, ceiling and barriers in one update and undo all on failure.
- **Two kinds of collision.** The walker, camera and `perception` read only grids such as `physics.walls` and `physics.outdoor`. So walls, columns, rails and stock go there. The solver for cars and loose bodies reads those grids too, but samples `plan.floor` every 2 m, so a dock edge would become a slope. Give it fixed bodies for dock edges and floors through `registerBody`.
- `src/aerial.ts`, `src/hud.ts`, navigation and wind keep the same footprints.
- `world-streaming` needs no edit. Register a provider of this item's own. One that rejects while staging fails the player's whole move, so catch inside it and stage the old building.
- `tracks.ts`, `fit.ts`, `commercial.ts` and `operator.ts` in `src/things/exterior-door-family/`, and the kit scripts `commercial.mjs`, `powered.mjs` and `kit.mjs` in its `tools/things` folder: let a powered door have a height. The code fixes four sections of 18 kg and checks the Blender rail tables against that one height, so each new height also needs its own rail model and table. 2.1336 m stays the default with the same result as now. Add 2.7432, 3.0480 and 4.2672 m. Sections number round(height ÷ 0.5334), so 4, 5, 6 and 8. Clear depth needed inside is height + 0.610 m: 2.744 (today's 2.7436), 3.353, 3.658 and 4.877 m. Mass follows area from today's 72 kg: 92.6 kg for a dock door, 137.1 kg for 3.658 × 3.048 m and 192.0 kg for 3.658 × 4.267 m. Keep the 0.45 m a sectional door needs above the opening. At 388 Phillip Street the dock head is 9.88 + 2.743 = 12.62 and needs 13.07, below the joists at 13.78. The yard door needs 9.88 + 3.048 + 0.45 = 13.38.
- `src/west-dock.ts` and buildings 133938887 and 133938874 stay as they are.

Keep these tests passing: every `tests/city*.test.mjs`, plus expanded-approaches, world-streaming, damage-model, free-roam and traffic in `tests/`, and `home.test.mjs`, `commercial.test.mjs` and `damage.test.mjs` in `src/things/exterior-door-family/`. Do not edit `campus.json`. Delete no other file.

## Coverage

|Site |Family |Footprint |Docks asked for |What it proves|
|---|---|---|---|---|
|435 Phillip Street, Waterloo, live |`plant-older` |5,013 m² |1 grade |Joined halls, wall stack, roof plant|
|388 Phillip Street, Waterloo, live |`plant-older` |12,639 m² |3 flush, 1 grade |Sills, court, yard, stock|
|1560 Battler Road, Kitchener |`tilt` |15,002 m² |16, two or more in notches |Panels, long dock row|
|299 Trillium Drive, Kitchener |`highbay` |33,779 m² |14 |Tall cold store, roof pipes, trailer spots 4.0 to 4.4 m apart|
|300 Northfield Drive East, Waterloo |`plant-modern` |31,773 m² |13 |Roof monitors, 40 to 45 m court, staff bridge|
|50 Northland Road, Waterloo |`tilt`, older finish |19,648 m² |20 |Wells and office front|
|255 McBrine Drive, Kitchener |`plant-modern` |17,803 m² |8 |Joined volumes, rack yard|
|2481 Kingsway Drive, Kitchener |`plant-older` |23,460 m² |10 |Roof monitors, silos|

For each named preview, draw what the 2026 picture shows and list what is inferred.

`node tools/things/warehouses-and-plants/audit.mjs` must print 190 and 34 candidates, the families, 986 docks asked for, docks placed, docks dropped by the fit rule, 53 Kitchener sites in the three business parks, and one line of evidence for each site. It also prints each site passed to another item.

**Variation.** Each family has three wall colours, two base finishes, two office fronts and three states of wear, chosen by a hash of the footprint ID. That is 3 × 2 × 2 × 3 = 36 looks. Two sites under 150 m apart may not share a look.

**Models to build in Blender:** wall modules for four families (plain, window, louvre, door, corner: 5 × 4 = 20), one dock set, one well, one grade door frame and ramp, one stair, two stacks, three silos, four tanks, one cooler, one ventilator, one fan house, four stock pieces, one shed, one pallet stack and one lamp.

## Art direction

The reference is the game's own concrete, brick and metal in `material-library`, seen in daylight at 5 m. Match its edge softness and scale of detail.

- **Concrete panels:** faint pour lines, lift points filled in a slightly different grey, rust streaks under rails, darker where water runs down the joints.
- **Metal siding:** real ribs 0.038 m deep up to the middle distance, dents near the ground beside doors, slightly faded on the south side.
- **Block:** joints every 0.20 m by 0.40 m, one or two repainted patches.
- **Docks:** the most worn place. Black rubber scars on the wall, polished plate edges, oil and salt marks, torn shelter fabric on one dock in five, chosen.
- **Halls:** pale floor with tyre arcs, yellow column guards to 1.1 m, open steel joists, white deck. Inside an open door place six stacks of wrapped pallets between 4 and 8 m from the wall until `industrial-interiors` calls `fit`.
- **Plume:** soft, lit by the sky and thin at the edges.
- **Names:** use only invented names and plain lettering. No real operator's name, logo or colour scheme appears. The Kitchener directory and this OpenStreetMap extract hold neither Pikestaff nor Larkfield. Search again before release.

|Part |Near, to 25 m |Middle, to 90 m |Far|
|---|---|---|---|
|Wall module |3,000 triangles |700 |90|
|Dock, whole |9,000 |1,800 |160|
|Stack, silo or small tank |4,000 |900 |120|
|Large tank |8,000 |1,800 |200|
|Hall seen through all open doors |30,000 |6,000 |500|
|Roof fittings, whole building |10,000 |3,000 |400|
|Yard stock at `phillip-388` |20,000 |6,000 |600|

At 56° and 720 lines a metre covers 27.1 pixels at 25 m and 7.5 at 90 m, so each lower level keeps its outline within half a pixel, 18 and 66 mm. Ribs become a normal map only past 90 m. Past 440 m the two live buildings vanish today. Give each building one far mass of at most 300 triangles with the same roof colour, drawn by this item, because `city-skyline.ts` skips city buildings under 12 m. For all 224 that is 67,200 triangles.

`level-of-detail` takes limits in projected pixels, not metres, and each lower level needs a `proof` function. It also picks levels only from the Arts court's presenter. Until milestone 7 makes it pick everywhere, with pixel limits worked out from the distances above, this item switches by distance itself.

**Worst case on desktop** is 1560 Battler Road with 16 open docks and the player 10 m from the wall. Within 25 m lie 2 × √(25² − 10²) = 45.8 m of wall: 13 docks and 7 modules. The outline of about 530 m has 72 modules. 13 × 9,000 + 3 × 1,800 + 7 × 3,000 + 65 × 700 + 30,000 + 10,000 = 228,900 triangles. The limit is 240,000, for the main view and again for shadows. **On phones** the near level ends at 8 m. At 6 m from the wall that leaves 3 near docks and 2 near modules: 3 × 9,000 + 13 × 1,800 + 2 × 3,000 + 70 × 700 + 6,000 + 2,000 = 113,400, with a limit of 120,000.

Draw limits are 60 for the main view and 30 for shadows on desktop, and 40 and 16 on phones. Join modules of one building, level and material. All limits are chosen and none has been measured.

**Textures.** Use the shared library for walls, floor and roof. This item adds three 1024 × 1024 sets, for dock parts, industrial metal and yard stock. Each has colour, normal and roughness in KTX2: 9 × 1,398,128 = 12,583,152 bytes with smaller copies. Phones load the 512 size, 9 × 349,552 = 3,145,968 bytes.

**For every player.** Red and green dock lamps also differ by place, red on top. Refusals from the plate are shown as text at least 18 px high at 1280×720. Dock numbers are 0.40 m high. Moving doors and plates have captions such as "[dock door, left]".

## Milestones

```json
[
  {
    "title": "435 Phillip Street as a real plant with halls, stack and roof fans",
    "goal": "Build the older plant family and replace the painted box at 435 Phillip Street with its two hall heights, offices, wall stack, roof ventilators, cooler and a lit walkable hall, and teach the powered door kit other heights so that one 4.267 m grade door works."
  },
  {
    "title": "Working docks and the truck court at 388 Phillip Street",
    "goal": "Build the dock set, add the 2.743 and 3.048 m doors, and open three docks, a yard door and a stair door at 388 Phillip Street with correct sills, plates, bumpers, court and a visible hall."
  },
  {
    "title": "The fenced yard with stacked metal and tarped stock",
    "goal": "Add the 146 m fence, rolling gate, shed, tarped stacks, bundles and slab beside 388 Phillip Street, all solid, and usable as cover."
  },
  {
    "title": "Concrete warehouses, the cold store and modern plants",
    "goal": "Build the tilt, highbay and modern plant families with notched and sunken docks, and show the six named buildings on isolated pages against what the 2026 pictures show."
  },
  {
    "title": "Free stacks, silos and storage tanks",
    "goal": "Build the free stack, the five silos and the eight tanks at their measured places, with ladders, pipes, walls and bases, and leave out the two that no longer exist."
  },
  {
    "title": "Shifts, lamps, steam, power cuts and damage",
    "goal": "Make doors, hall lights, dock lamps, fans and plumes follow hours, weather and power, offer sound sources and work poses to later items, and let doors and block walls break."
  },
  {
    "title": "All candidate sites in both cities, detail levels and speed",
    "goal": "Plan and audit all 224 candidate footprints, place docks by rule, prove that reduced detail matches full detail from the ground and the air, and keep the busiest dock row inside its limits."
  }
]
```

## Acceptance checks

### Setup for every check

No check here has been run in the game. Node scripts checked the counts, sills, ground heights, clear strips and sums above, that the five player poses stand on free ground, and that no wall or post crosses their lines to V1's stack, V2's door, `D2` and `G1`. The rest needs the game.

Use the capture harness at 1280×720, scale 1, seed 17, en-CA and America/Toronto. Unless a check says otherwise `when` is `2026-10-06T10:00:00-04:00`, a Tuesday, `sky` is `Clear`, the air is 15 °C and the wind is 2 m/s from the west. Pin air and wind with the built fixture `environment-state`: `{global: {celsius: 15, wind: [2, 0]}}`, where wind is metres a second toward the east and the south. Milestone 1 delivers `node tools/things/warehouses-and-plants/check.mjs CASE OUTPUT`, a capture adapter registered with `registerCapture('warehouses-and-plants', adapter)`, and a `walk.warehouses` QA handle with `state()`, `air(celsius)`, `skip(minutes)`, `door(id, open)`, `trailer(dock, height, offset, angle)`, `work(site, state)`, `power(site, on, circuit)`, `hit(part, mass, speed)`, `level(name)` and `fault(name)`. `trailer` puts a plain box the size of a dry van at a dock until semi-trucks exist. Until milestone 6 brings hours, `door` sets every door a check wants open.

`when` must end in `:00` seconds with Toronto's offset. The harness never reloads a page, so a browser script does. Hold other people and traffic still.

Player views use the normal player camera, 56°, on the ground at the point given. A fixed view's pitch is positive downward.

- **V1**, lawn south of 435: (−128,−1070), yaw 0.987, pitch −0.10. The wall stack is 27.6 m away.
- **V2**, north yard of 435: (−124.05,−1161.40), yaw −2.698, pitch −0.05. The grade door is 18.0 m away.
- **VW**, fixed wide view: (−60, y 36, −1030), yaw 0.682, pitch 0.192, toward (−125, y 16, −1110).
- **P1**, court of 388: (194,−938), yaw 0.562, pitch −0.03. `D2` is 25.1 m away.
- **P2**, close to `D2`: (183.12,−953.80), yaw 0.430, pitch −0.05, 6.0 m from the wall.
- **P3**, inside the yard: (240,−962), yaw 0.985, pitch 0. The yard door is 26.2 m away.
- **PW**, fixed wide view: (222, y 33, −905), yaw 0.268, pitch 0.270, toward (200, y 10, −985).

The harness refuses a pose outside the game's 1,300 m circle, so it cannot reach the other sites. Milestone 4 delivers `node tools/things/warehouses-and-plants/page.mjs SITE POSE OUTPUT`, which draws one site in a browser on an isolated page. Isolated pages have flat ground at 0, plain boxes for neighbours, the same sun, and the game's own walker and physics. **BP** is the player 10 m from the middle of the dock wall at 1560 Battler Road, looking along it at 45°. **BW** is 60 m out and 25 m up, looking at the middle of that wall. The other pages use the same two poses, called **XP** and **XW**.

### 435 Phillip Street

1. Milestone 1, player view. Capture V1 and V2 at 0 s. From V1 expect the block base to 2.05 m, ribbed siding above, and the round stack from 2.63 m above the base to a top at 25.28 ± 0.02. From V2 expect the lower north bay in front of the higher hall and an open door 3.658 by 4.267 m with lit columns behind it. From V2 hold W for 12 s, about 23 m, of which 18 m lead to the wall. The player must cross the ramp without a jump, pass the door and end at least 4 m inside on the floor at 12.65 ± 0.01.
2. Milestone 1, wide view. Capture VW. Expect two roof heights 2.95 ± 0.02 m apart, four ventilators, a cooler with two turning fans and two office blocks. Over the 2026 picture in a private image, outer corners must match the map outline within 0.05 m, and each roof fitting must lie within 3 m of its place in the picture.
3. Milestone 1, edge cases. Force the model to fail and expect today's painted wall, box and collision back in one update with one warning, and every other feature still running. Make its area provider fail too and expect the player's move to finish. Turn the item off and on ten times and expect the same number of meshes, bodies, lights and listeners. Walk along the inside and outside of all 16 walls and expect no gap wider than 0.02 m and no way through except the doors. Nowhere inside may drawn ground show above the floor, and the camera must stay under the ceiling. In rain nothing may fall inside. Building 133938874 must look the same before and after, within 4 of 255 for each pixel.

### Docks

4. Milestone 2, player view. Capture P1 and P2. Expect `D1` and `D3` shut and `D2` open, sills of 1.27, 1.26 and 1.20 ± 0.01 m above the ground 1 m out, two bumpers and one number at each dock, and a lit hall behind `D2` with at least three rows of columns. From P2 walk to the stair door at (174.44,−956.41), climb the seven risers, go in and come to the edge of `D2`. Press E at the inside switch of `D1`, 0.35 m beside the opening, and expect it open in 8.0 ± 0.1 s. Then drop from `D2` to the court and expect W alone not to bring the player back up, and a jump to do so.
5. Milestone 2, wide view. Capture PW with a test trailer at `D1` and `D3`. Expect trailers square to the wall with tails 0.114 ± 0.02 m from it, and none cutting into a shelter by more than 0.05 m. Add one at `D2` and expect 1.109 ± 0.02 m between neighbours. Expect the dark roof between two white parts and the glazed strip.
6. Milestone 2, plate. At `D1` the trailer floor is 8.607 + 1.226 = 9.833, so 0.047 m below the floor. Run the plate and expect it on the trailer after 8.5 ± 0.1 s with a slope of 0.047 ÷ 2.844 = 1.7 ± 0.2%. Walk across both ways without a step. Repeat with trailer floors 0.28 m above and below the dock floor and expect a slope of 9.8%. At 0.29 m expect `too-high` and `too-low`.
7. Milestone 2, edge cases. Ask for the plate with the door shut, with nobody's trailer there, with a person on it, with the trailer 4° crooked and with it 0.16 m off centre, and expect the named refusal each time and no movement. Drive the trailer off with the plate out and a person on it. The lip must drop in 0.5 ± 0.05 s and the person must stay standing. Stand under the closing door and expect it to go back up without pushing the player more than 0.05 m. Reserve `D2` twice and expect one `in-use`. Reload while a plate moves and expect it stored.
8. Milestone 2, doors. Run the door family's three test files, then build one powered door of each height: 2.1336, 2.7432, 3.0480 and 4.2672 m. Milestone 1 already passes this for the first and last. Expect 4, 5, 6 and 8 sections, no section outside its track by more than 0.005 m at any of 100 positions, and the first door identical to today's in all part positions.

### The yard

9. Milestone 3, player view. Capture P3. Expect the open yard door behind a 2.0 m ramp and tarped stacks to its left, with shadows on the ground. Turn to yaw 0 and expect the two rows of bundled metal and the north fence behind them. Walk through the gate at (236.63,−946.98) from the road, round the tarped stacks and in at `G1`, without a stop longer than 0.5 s.
10. Milestone 3, wide view. Capture PW. The fence must measure 145.78 ± 0.10 m, gate included, with no bundle outside it. Count 26 bundles, four tarped stacks, one crate and one shed. Over the 2026 picture in a private image, at least 24 of 26 bundle centres must lie within 1.5 m.
11. Milestone 3, edge cases. Start at 15:59 and let 16:00 pass. This milestone brings the gate's own hours. Expect it to close in 24.9 ± 0.5 s, and to stop without touching a player who stands in its line. Drive a sedan at 10 m/s into a tarped stack and into a bundle. The car must stop or turn aside without passing through, and its damage must follow the model. The game has no crouch, so call `walk.perception.probe` with its third argument `true`, an observer standing at (232,−960), yaw 1.811, and one `motion` point 0.90 m above the ground at (217.5,−956.45), behind the 1.2 m stack at (219,−957). Expect nothing visible. Raise the point to 1.58 m, a standing head, and expect it seen. Remove the fence service and expect the stand-in fence with the same path.

### Warehouses

12. Milestone 4, player view. Capture BP with 16 docks, half of them open, and XP at 299 Trillium Drive, 300 Northfield Drive East, 50 Northland Road, 255 McBrine Drive and 2481 Kingsway Drive. A reviewer given only the six pictures and the four family names must name each family. Panel joints on `tilt` must be 20 ± 2 mm wide and never cross a door.
13. Milestone 4, wide view. Capture BW and XW for the same six. Battler Road must show 16 docks at 3.70 ± 0.01 m and at least two docks in a notch 4 m deep. The cold store must stand at least 10 m above its dock roof. Outlines must match their source polygons within 0.10 m. A list for each page must name what is observed and what is inferred.
14. Milestone 4, edge cases. On the 50 Northland Road page drive the test trailer down a `well`. The ground must fall 1.25 ± 0.01 m at 8.0 ± 0.2%, the trailer's roof must clear the wall by at least 0.10 m and the rail must stop a person. Plan four made-up footprints: one 6.5 m wide, one L-shaped, one with a courtyard and one whose only open ground is 17 m deep. Expect no dock on a wall that cannot hold one, no overlap and one named reason for each refusal.

### Stacks, silos and tanks

15. Milestone 5, player view. On isolated pages stand 20 m from each of the seven groups, pitch −0.30. Expect round outlines with no visible corner, ladders with real rungs, and each foot resting on a base with no gap over 0.01 m. Walk once around `tanks-fuel` outside its 0.9 m wall and once along the catwalk side of `silos-manitou` without getting stuck.
16. Milestone 5, wide view. Capture each group from 80 m away and 30 m up. Measure widths of 22.3, 31.9, 6.1, 3.4 and 1.7 ± 0.05 m. The totals must be 1 free stack, 5 silos and 8 tanks.
17. Milestone 5, edge cases. The audit must refuse the two mapped tanks at (−381,−2731) and (−383,−2736) with the reason "not in the 2026 picture", and pass the silo at (1976,−4903) to `farm-outbuildings`. Hit the stack, a silo and the large tank with a 16,000 kg body at 20 m/s and expect 40 points off each, nothing falling and the vehicle stopped. In 0.10 m of snow expect it on flat tops, less on the dome where it is steeper than 30°, and none on walls.

### Work, weather and damage

18. Milestone 6, player view. At V1 capture the stack at −20, 0, 10 and 16 °C, one case for each, with the plant working. Expect plumes 22, 10 and 4 m long, ± 10%, and none at 16 °C. At 0 °C with 10 m/s of wind expect a lean of 63 ± 5° away from the wind. At 06:55 expect no plume and shut doors; at 08:05 expect the grade door open.
19. Milestone 6, wide view. Set `when` to `2026-10-06T21:00:00-04:00` and capture PW and P2. Expect lamps on, one hall light in ten, and doors shut. At (183.12,−953.80), on the ground facing up, read `at` from `night-light-rendering`, which adds up every light in the city. Cut only the circuit `wall-lamps` and read it again. The difference must be 19.4 ± 2 lux. Then cut the whole site. Expect still fans, and `D1` opened by hand from inside: one press on Release, one on Lift, then 16.0 ± 0.2 s.
20. Milestone 6, edge cases. Move the air between 4.6 and 5.4 °C ten times with `air` at 10:00 and expect no door to move. Set Christmas Day and expect both live sites closed. Use `skip` from 15:29 to 15:31 with the player inside 388 and expect the doors to close, the lights to drop and the stair door to open from inside. Call `setWork` with `vacant` and then release it, and expect the scheduled state again. Give `fit` a test batch and expect the six pallet stacks gone in the same update and back after release.
21. Milestone 6, damage. Hit the bottom section of the shut `G1` with a 1,480 kg sedan at 20 m/s three times and expect 51, 2 and 0 points, that section loose on the floor and the switch dead because the door has jammed. Do the same to the next two and expect the sedan to fit through. Hit one block module of 435 five times at the same speed and expect 76, 52, 28, 4 and 0 and a hole a person can pass. Reload after each and expect the same state. A `tilt` panel hit twenty times must still stand.

### Both cities

22. Milestone 7, player and wide view. The audit must print 190 and 34 candidates, 986 docks asked for, and the docks placed and dropped. Capture XP and XW for ten sites chosen by seed 17, five in each city, by day and at 21:00. Every placed dock must have 18 m or more of clear ground, stand 6 m or more from the street line and have a sill of 1.20 to 1.32 m, unless it is `well` or `grade`.
23. Milestone 7, edge case. In a test copy remove one footprint, give another the same ID, turn a third inside out and give a fourth 400 storeys. Expect one named error for each and all others unchanged. Two sites under 150 m apart may never share a look. Run the build twice and expect identical files. Move a page in and out 20 times and expect the same number of docks, lights and bodies. If `world-streaming` has no ground at a site yet, report its live view as not done.
24. Milestone 7, detail. Capture V1, V2, P1, P2, P3, VW, PW, BP and BW with normal detail and again with everything at full detail, by day, at night and with 0.05 m of snow. At most 1% of the pixels covered by this item may differ by more than 8 of 255, chosen. `check.mjs` moves its own camera for the rest, because the harness has no such path. Move from 20 to 30 m and from 85 to 95 m from a dock in 0.1 m steps, and fly from (0, y 150, −700) to (0, y 150, −1250) at 40 m/s, and apply the same rule to every frame. No door, stack or plume may pop in view.
25. Milestone 7, speed. At BP with all 16 docks open and trailers at eight, and at P2 with the yard loaded, record 120 updates in three runs after 10 s of warm-up, with this item's work inside `scope` from `performance-budget`. `scope` measures only while a recording session is connected, so the script starts one. Take the 114th of 120 in order, then the middle of the three. Chosen limits are 0.5 ms on desktop and 1.0 ms in the 844×390 touch layout, 240,000 and 120,000 triangles, 60 and 40 main draws, 30 and 16 shadow draws, and 12,583,152 bytes of new textures on desktop and 3,145,968 on phones. Record the views without this item first. A save with every dock in use at both live sites must stay under 5,000 bytes.

At every milestone the tests named in Interfaces must still pass.

## Out of scope

- Small divided units: `light-industrial-units`. Old factories: `early-industrial-factory-buildings`. Lofts: `factory-loft-conversions`.
- Scrap, gravel, concrete and trailer-only yards: `heavy-industrial-yards`. Self-storage: `self-storage-facilities`.
- Racks, machines and goods: `industrial-interiors`. Forklifts: `forklifts-and-pallet-jacks`.
- Trucks, turning, trailers and trips: `semi-trucks-and-trailers` and `goods-movement-truck-trips`.
- Workers, jobs and break-ins: `manufacturing-and-warehouse-workers`, `job-warehouse-worker` and `heist-warehouse-truck`.
- Named plants and parks: `kitchener-business-and-industrial-parks` and `north-waterloo-business-parks`.
- Rooftop units, meters and small shop docks: `commercial-building-services`. Solar panels: `rooftop-equipment-and-solar`. Loading lanes behind shops: `service-lanes-and-loading`.
- Staff parking: `surface-parking-lots`. Bins: `dumpsters-and-donation-bins`.
- Fence wire, holes and climbing: `chain-link-fences`. Large signs: `business-signage-family`.
- Farm silos: `farm-outbuildings`. Treatment plants: `kitchener-works-yard-and-wastewater-plant`.
- Background sound: `ambience-industrial-areas`. Falling walls and stacks: `building-destruction-layers`. Fire: `fire-ignition-and-spread`.
