# Cargo vans and trades vans

## Summary

Waterloo and Kitchener get the working vans that fill their job sites, plazas and driveways. Nineteen fictional bodies cover model years 2008 to 2026, from a small delivery van to a 6.97 m high-roof one, in the proportions of Ontario's registry. About half are plain white. Others carry one of 46 invented local firms, in lettering that breaks over door gaps and wears with the paint. Rear and side doors open on real hinges and rails, onto shelves and 28 kinds of tools and stock that the player can carry off one at a time. A repeatable pass turns 97 of the map's 6,663 parked cars into cargo vans. Traffic and homes use the same draw.

## References

Pages read on 23 and 24 December 2026. "Excerpt" means only a search result was seen. Every count comes from Node scripts on [the test world](../../tests/world.mjs), and every driving figure from a Node prototype. The game, a browser and Blender could not run, so no acceptance check has been run.

**How many, which and how old**

- [Ontario Vehicle Population Data 2025](https://data.ontario.ca/dataset/vehicle-population-data), published 27 January 2026: 8,223,713 fit passenger vehicles and 1,516,212 commercial ones up to 4,500 kg. From model year 2008 the cargo vans among them are 141,139, of which 6,851 are three rarer models.
- [Statistics Canada table 23-10-0308](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=2310030801): vans of every kind are 6.5% of Ontario's light vehicles.
- [Kitchener Business Directory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Business_Directory/FeatureServer/0), edited 29 January 2026, 1,898 firms, such as 21 in plumbing and heating with 457 staff, 18 electrical with 370 and 4 janitorial with 261. Basis of the trade weights.

**Shape and size**

- [2026 Transit specifications](https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2026/specs/2026_Ford_Transit_Specs.pdf), Ford, 2026: the main source for sizes, openings, floors, masses and gears.
- Wikipedia size tables for the [Sprinter](https://en.wikipedia.org/wiki/Mercedes-Benz_Sprinter), [ProMaster](https://en.wikipedia.org/wiki/Ram_ProMaster), [Express](https://en.wikipedia.org/wiki/Chevrolet_Express), [E-Series](https://en.wikipedia.org/wiki/Ford_E-Series), [Transit Connect](https://en.wikipedia.org/wiki/Ford_Transit_Connect) and [NV200](https://en.wikipedia.org/wiki/Nissan_NV200). Other curb weights: Edmunds and Kelley Blue Book excerpts.
- [GTA V's Burrito](https://gta.wiki/w/Burrito_(second_generation)), excerpt: a stock van plus a few painted firms.

**Lettering, shelves, ladders and theft**

- [Electrical Safety Authority](https://esasafe.com/contractors/display-your-licence/): an electrical contractor's vehicle shows its licence number after "ECRA/ESA Lic", in black or white letters at least 2.54 cm high, on the back or both sides.
- [Ontario Federation of Agriculture fact sheet](https://ofa.on.ca/wp-content/uploads/2022/10/OFA-Fact-Sheet-Farm-Vehicles-and-the-Commercial-Vehicle-Operator-Registration-October-2022-1.pdf), October 2022: trucks up to 8,164 kg need not display the owner's name.
- [Sign letter chart](https://signazon.com/help-center/sign-letter-height-visibility-chart.aspx), excerpt: 4 in letters read best at 40 ft and are readable to 150 ft.
- [Adrian Steel shelving brochure](https://www.adriansteel.com/wp-content/uploads/2026/03/AdrianSteel_NextGen_ShelvingBrochure_MAR2026.pdf), March 2026: shelves 14 or 16 in deep and 46 in high in low-roof vans, with steel or mesh partitions.
- [Weather Guard drop-down rack](https://jmesales.com/weather-guard-2291-3-01-ezglide2-extended-mid-high-roof-drop-down-ladder-rack), excerpt: for medium and high roofs, 2.36 m long.
- Werner D1224-2 product page at Zoro, excerpt: a 24 ft aluminium extension ladder is 3.66 m long when closed and weighs 15.2 kg.
- [CTV Kitchener](https://www.ctvnews.ca/kitchener/article/police-investigating-after-tools-property-stolen-from-work-van), 25 January 2021: tools stolen from a parked work van. [Simply Business](https://www.simplybusiness.co.uk/knowledge/trades/how-to-keep-tools-safe-in-a-van/), March 2026, excerpt: thieves use the rear doors, the side door and smashed windows. A Canadian insurer survey, undated excerpt: C$1,600 lost on average.
- Dauphin Ford and CarGurus excerpts, 2026: C$59,900 for the cheapest new Transit, and C$20,733 on average for a 2016 medium-roof one.

**The current game**, read at `e18b1ca4`: [car placement](../../src/stalls.ts), [traffic](../../src/traffic.ts), [inventory limits](../../src/things/inventory-and-ownership/graph.ts), [incidents](../../src/city-state.ts) and [vehicle handling](vehicle-handling-physics.md). There are four car bodies and no cargo van that drives. The [catering van](../../src/plaza-van.ts) at the plaza and the box van at [the west dock](../../src/west-dock.ts) are fixed props and stay.

## Player experience

A cargo van is a tall white box with a short nose, recognisable at 150 m. From 10 m the player reads whether it is a plumber, an electrician or a cleaner. Some have no name, only a ladder on the roof and rust at the sills.

The player tries the handle. Usually it clicks and stays shut. On one van in seventeen the door swings out, and a lamp lights a steel shelf with a drill case, coils of wire and a stepladder. The player lifts the case out. The gap stays on the shelf. Somebody across the lot may have seen it.

It drives high, slow and heavy. Loaded, it needs a quarter more road to stop.

A bad version is a white box with painted-on doors, a logo stretched across glass, an empty bay behind "Electric", or a tool that vanishes into a menu.

## Behaviour and numbers

Sizes with no source here are chosen by proportion from the listed sheets.

### Bodies

IDs and make keys are working names and never appear on screen. `fictional-vehicle-makes` supplies names and badges.

|No.|ID|Make key|Years|Length|Roof|Wheelbase|Empty kg|Weight in family|
|---|---|---|---|---|---|---|---|---|
|162|`ta-s`|`detroit-1`|2015–2026|5.585|2.088|3.299|2,247|20|
|163|`ta-l`|`detroit-1`|2015–2026|6.035|2.106|3.749|2,293|20|
|164|`ta-m`|`detroit-1`|2015–2026|5.982|2.573|3.749|2,360|30|
|165|`ta-h`|`detroit-1`|2015–2026|5.982|2.784|3.749|2,404|18|
|166|`ta-x`|`detroit-1`|2015–2026|6.703|2.804|3.749|2,514|12|
|167|`ea-s`|`detroit-1`|2008–2014|5.504|2.095|3.505|2,583|70|
|168|`ea-x`|`detroit-1`|2008–2014|6.012|2.110|3.505|2,650|30|
|169|`ga-s`|`detroit-3`|2008–2025|5.692|2.078|3.429|2,386|72|
|170|`ga-x`|`detroit-3`|2008–2025|6.200|2.083|3.937|2,470|28|
|171|`ra-l`|`detroit-2`|2014–2025|5.413|2.290|3.454|2,118|25|
|172|`ra-h`|`detroit-2`|2014–2025|5.413|2.565|3.454|2,180|30|
|173|`ra-x`|`detroit-2`|2014–2025|5.998|2.565|4.039|2,290|45|
|174|`sa-s`|`german-van`|2010–2019|5.926|2.446|3.665|2,450|55|
|175|`sa-h`|`german-van`|2010–2019|6.965|2.814|4.326|2,650|45|
|176|`sb-s`|`german-van`|2020–2025|5.932|2.446|3.665|2,530|55|
|177|`sb-h`|`german-van`|2020–2025|6.967|2.817|4.325|2,730|45|
|178|`ca`|`detroit-1`|2010–2013|4.590|2.014|2.912|1,530|1|
|179|`cb`|`detroit-1`|2014–2024|4.820|1.830|3.060|1,682|1|
|180|`na`|`japan-3`|2013–2021|4.729|1.867|2.926|1,470|1|

Sizes are in metres. The weights within a family are chosen, because the registry does not give roof or length.

|Family|Share|Width|Front axle|Track|Tyre radius|Proportions of|Registry count per model year, in order|
|---|---|---|---|---|---|---|---|
|`ta`|300|2.065|1.024|1.737|0.349|Transit|1864, 2657, 3237, 4680, 5388, 1962, 907, 3894, 4696, 5797, 6831, 430|
|`ga`|277|2.017|0.840|1.730|0.372|Express, Savana|1832, 1646, 1817, 1961, 1680, 1694, 2156, 2528, 2505, 4075, 2539, 3016, 2286, 1303, 1017, 2864, 2377, 1788|
|`ea`|72|2.017|0.760|1.720|0.372|E-Series|708, 626, 957, 1556, 1598, 1299, 1209|
|`ra`|82|2.040|0.948|1.810|0.343|ProMaster|646, 357, 595, 1072, 1297, 1166, 775, 646, 501, 1646, 786, 2102|
|`sa`|66|2.020|1.004|1.710|0.345|Sprinter|239, 426, 562, 648, 752, 1227, 2013, 926, 747, 1778|
|`sb`|54|2.020|1.004|1.710|0.345|Sprinter|805, 992, 1005, 986, 2036, 1700|
|`ca`|26|1.795|0.870|1.505|0.316|Transit Connect|425, 666, 1878, 719|
|`cb`|96|1.834|0.905|1.560|0.325|Transit Connect|437, 700, 584, 766, 1040, 1032, 1581, 610, 710, 881, 518|
|`na`|27|1.730|0.820|1.530|0.310|NV200|197, 249, 644, 168, 331, 385, 491, 699, 691|

Shares are per thousand vans. The 6,851 rarer vans are added to the family nearest in size: 2,198 to `ea` and 4,653 to `cb`. "Front axle" is the distance from the front bumper. The rear axle is one wheelbase behind it. Mirrors add 0.204 m each side, from the sheet. A ladder rack adds 0.25 m of height with its ladder. Ground clearance is 0.16 m.

`ta` is `first` to 2019 and `second` from 2020. `ra` is `first` to 2018, `second` to 2022 and `third` from 2023. `ga` is `first` for 48% and `second` for 52%, the split of its two makes.

Wear is `clamp(6 × age + 20 × (draw − 0.5), 0, 100)`, with age in whole years at the game's date. The 6 is chosen. Clean is below 20, used 20 to 84 and worn from 85, as in the material library. Above 60, steel rusts along sills, wheel arches and lower door edges.

### Doors

Every van has two front doors, a pair of rear doors and one cargo door on the right. Each cargo door has a fraction `f` from 0, shut, to 1. By hand, `f = S(t / T)`, where `S(x) = 3x² − 2x³`.

|Door|Bodies|Movement|T open / close|Clear opening|
|---|---|---|---|---|
|Rear pair|all|right leaf from 0 s, left leaf from 0.5 s, each to π/2|1.1 / 0.9 s per leaf|1.567 m wide|
|Rear pair, strap released|all|on from π/2 to π, or to 4.54 rad on `ra`|0.6 s|same|
|Side, sliding|`ta`, `ra`, `sa`, `sb`, `ca`, `cb`, `na`|out, then back on rails|1.0 / 0.9 s|1.300 m on `ta`, 1.245 on `ra`, 1.300 on `sa` and `sb`, 0.84 on small vans|
|Side, swing-out|`ea`, `ga`|front leaf 0.70 m, then rear leaf 0.47 m, each to 1.66 rad|0.9 s, rear leaf from 0.45 s|1.17 m|

The `ta` and `ra` openings and the 260° (4.54 rad) `ra` hinge are from the sheets, the times chosen. The rear opening is 1.257 m high on low roofs, 1.648 m on medium ones and 1.887 m on high ones. Small vans scale it to 1.20 m wide and 1.10 m high, chosen.

- **Sliding path.** Outward `o = 0.10 × S(clamp(f / 0.12, 0, 1))` m. Back `s = (opening + 0.06) × clamp((f − 0.12) / 0.88, 0, 1)` m. The clear width is `max(0, s − 0.06)`. It needs 0.15 m beside the van.
- **Rear leaves.** Each is 0.784 m long, so a pair at π/2 needs 0.80 m behind the bumper. The right leaf overlaps the left, so it opens first. Released to π, a leaf stands straight out and needs 0.80 m beside the van. At 4.54 rad it lies along the side.
- **Something in the way.** Doors test people, vehicles, walls and loose bodies, stop within 0.02 m of contact and stay. They never push a vehicle and move a person at no more than 1.0 m/s.
- **Driving with doors open** is possible. A chime sounds each 1.0 s. An unlatched sliding door moves forward under braking above 0.3 g and back under hard acceleration, at up to 1.0 m/s.
- **Bay light.** Opening any cargo door brightens a ceiling lamp over 0.3 s. It fades over 2 s after the last door shuts. It lights nothing outside the van.

### The load bay

|Family|Floor length|Height low / medium / high|Between wheel boxes|Floor above ground|
|---|---|---|---|---|
|`ta`|3.200 on `ta-s`, 3.650, 4.374 on `ta-x`|1.445 / 1.829 / 2.070|1.392|0.72|
|`ea`, `ga`|3.10, or 3.61 on the long ones|1.35|1.321|0.70|
|`ra`|3.12, or 3.70 on `ra-x`|1.676 low, 1.956 others|1.422|0.533|
|`sa`, `sb`|3.26, or 4.30 on the long ones|1.72, or 2.01 on the long ones|1.350|0.70|
|`ca`, `cb`, `na`|1.84, 2.225, 2.10|1.50, 1.265, 1.35|1.237|0.60|

A steel partition stands behind the front seats. Walls are bare painted ribs or grey panels, floors ribbed black rubber or worn plywood.

A van has one use: `trade`, `goods` or `empty`. A `goods` van has eight cartons of 0.46 × 0.46 × 0.41 m, two folded blankets and a hand cart as scenery. An `empty` van has a strap and a broom. A `trade` van has:

- Steel shelves 0.406 m deep, the brochure's 16 in, 1.17 m high in low roofs and 1.70 m in others, with boards 0.15 and 0.80 m above the floor, chosen. One unit runs along the left wall. A shorter one on the right wall runs from the rear edge to 0.45 m past the rear post of the side opening, or 0.30 m in small vans.
- Fixed scenery: bins of fittings, labelled drawers, hooks with hoses and cords. It weighs 150 kg in small vans and 260 kg in others, chosen.
- The units below, each in a named place.

|Place|Where|Reached from|
|---|---|---|
|`R1` to `R4`|0.10 to 0.85 m inside the rear edge: lower left, lower right, upper left, upper right|rear doors|
|`S1` to `S3`|front end of the right unit: lower, upper, and the floor beside it|side door|
|`F1`, `F2`|floor between the shelves, from 0.10 m inside the rear edge|rear doors|
|`X`|roof rack|beside the van|

Fill the places in the order R1, S1, R2, S2, R3, S3, R4, so that one blocked door never hides everything. Units with a side above 0.70 m or a mass above 15 kg go to F1, then F2. No trade fills more than two of them. On `ca` a stepladder lies aslant, because the floor is only 1.84 m long.

### Tools and stock

Sizes, masses and new prices are chosen from typical trade goods. Only the extension ladder's length and mass are sourced.

|Unit|kg|Size mm|C$|
|---|---|---|---|
|`drill-case`|5.0|400×330×130|249|
|`tool-bag`|9.0|450×280×300|220|
|`meter`|0.6|200×95×55|189|
|`pipe-wrench`|2.6|590×110×40|69|
|`drain-machine`|17.5|560×430×480|649|
|`press-tool`|4.4|430×330×130|1,699|
|`gauge-set`|2.1|330×250×120|219|
|`vacuum-pump`|11.5|370×150×260|379|
|`gas-cylinder`|14.0|240×240×400|159|
|`wire-box`|8.0|300×300×250|139|
|`conduit-bender`|2.5|950×180×60|79|
|`wet-vacuum`|10.5|400×400×590|199|
|`cleaner-crate`|8.0|400×300×300|60|
|`mop-set`|2.8|1,150×350×120|49|
|`carpet-machine`|34.0|850×480×980|2,499|
|`laptop-case`|3.4|440×330×110|1,299|
|`network-switch`|3.2|480×300×120|479|
|`cable-box`|13.0|400×400×230|259|
|`key-machine`|14.0|400×350×300|899|
|`lock-case`|7.0|500×350×200|329|
|`paint-sprayer`|12.5|480×400×560|549|
|`paint-pail`|6.0|200×200×230|59|
|`nailer`|3.8|330×300×120|329|
|`tile-saw`|19.5|700×460×420|499|
|`suction-lifter`|2.2|380×130×120|89|
|`blower`|4.7|900×280×330|299|
|`stepladder`|7.5|1,830×480×130|119|
|`extension-ladder`|15.2|3,660×450×150|329|

|Trade|Weight|Firms|Rack|Kit, each entry with its chance|
|---|---|---|---|---|
|`plumbing`|14|6|0.5|`drill-case` .8, `tool-bag` .9, `pipe-wrench` .9, `drain-machine` .5, `press-tool` .35|
|`hvac`|14|5|0.6|`drill-case` .8, `tool-bag` .9, `gauge-set` .8, `vacuum-pump` .6, `gas-cylinder` .6|
|`electrical`|18|7|0.7|`drill-case` .9, `tool-bag` .9, `wire-box` .8, `wire-box` .5, `conduit-bender` .6, `meter` .7, `stepladder` .6|
|`cleaning`|13|5|0.1|`wet-vacuum` .8, `cleaner-crate` .9, `cleaner-crate` .6, `mop-set` .9, `carpet-machine` .4|
|`it`|9|5|0.35|`laptop-case` .35, `network-switch` .6, `cable-box` .8, `cable-box` .4, `drill-case` .6, `stepladder` .6, `meter` .5|
|`security`|6|3|0.5|`drill-case` .8, `lock-case` .9, `key-machine` .5, `meter` .4|
|`appliance`|5|3|0.05|`tool-bag` .9, `drill-case` .7, `meter` .7, `gauge-set` .3|
|`painting`|5|3|0.7|`paint-sprayer` .6, `paint-pail` .9, `paint-pail` .8, `stepladder` .8|
|`flooring`|6|3|0.1|`tile-saw` .6, `nailer` .6, `drill-case` .7, `tool-bag` .7|
|`roofing`|4|2|0.9|`nailer` .8, `nailer` .5, `tool-bag` .8|
|`glass`|3|2|0.3|`suction-lifter` .9, `suction-lifter` .7, `tool-bag` .8, `drill-case` .6|
|`landscape`|3|2|0.1|`blower` .9, `blower` .4, `tool-bag` .6|

The weights lean on the directory's staff numbers, chosen. The rack chance is multiplied by 0.6 on `ca`, `cb` and `na`, by 1 on other roofs below 2.2 m and by 0.7 on the rest. A rack holds an `extension-ladder` 60% of the time. Glass vans with a rack also carry a slanted pane frame on the left side.

The 64 trade vans on the map hold 238 units, C$1,091 a van on average and C$2,886 at most.

### Locks and taking things

Each parked van is locked, except when its lock draw is below 0.06, chosen. While locked, a cargo door only clicks. These unlock all its doors:

1. its owner's key, when `vehicle-keys-and-access` gives one;
2. taking the van through today's "Steal car" or "Get keys" choice;
3. reaching through a broken front side window, which takes 1.2 s;
4. a caller of `lock(vehicle, false)`.

Anyone can use an open cargo door.

|Action|Time|What happens|
|---|---|---|
|Try a locked door|0.3 s|The handle moves and clicks. A short line says it is locked|
|Take a unit|0.9 s|The hand reaches at 0.3 s, lifts at 0.5 s and holds the unit at 0.9 s|
|Take a ladder from a roof below 2.3 m|4.0 s, held|Two straps open at 1.2 s, and the ladder slides back and comes down on the shoulder|
|Take a ladder from a higher roof|6.0 s, held|The rack's arm first swings down on the right side in 2.0 s and needs 0.60 m there|
|Put a held unit in a place|0.7 s|Only in an open van the player owns, drove in this session or was given|

Releasing the key early returns a ladder in the time that has passed. The times are chosen. A unit is taken when the hand lifts it. A blow before 0.5 s leaves it on the shelf.

The [inventory](inventory-and-ownership.md) rules apply. Units above 5 kg or 600 mm need two hands. An actor carries at most 20 kg, and the player's pack, helmets, bag and pocket things already weigh 5.9 kg, so only 14.1 kg is free. It also refuses anything longer than 1,200 mm in a hand. Add two optional fields to `Definition`, for that unit only:

- `reach`, an integer from 1,201 to 5,000 mm, replaces the length limit. The two ladders get their own length.
- `lift`, an integer from 20,001 to 30,000 g, replaces the actor's 20 kg while the unit is in a hand. `drain-machine`, `tile-saw` and `extension-ladder` get 26,000, chosen. `check` in `graph.ts` must then test the total after its loop, not inside it.

A `drain-machine` then makes 23.4 kg and is allowed. With a `tool-bag` it makes 32.4 kg and is refused as too heavy, as is the 34 kg `carpet-machine`.

A person with a ladder walks at up to 1.6 m/s and cannot run, chosen. `player-activity-state` already refuses to seat a player who holds any unit, so it must first be put down.

- **Evidence.** The first unit that leaves a van without permission calls `city.state.incident('Tools taken', 40, …)` with witnesses from [perception](perception.md). `prepare('bag', point)` returns a function that finds them. Give it a point in the opening, because the van's walls hide the shelf. A witness must see the player's face within 60°, so nobody behind a player who faces into the bay counts. Therefore sample again once the player has turned 90°, moved 3 m or waited 10 s, chosen, and report once with both groups. Without a witness the fine is 0. An incident files a report and lowers trust; nobody stops or shouts today. The fine of 40 is chosen between 18 for a bag and 48 for a car. The same van gives no second incident within 10 game minutes.
- **What remains.** The place stays empty for as long as the save lasts. The firm restocks at 07:00 on the seventh day, chosen, once the player is more than 206 m away. Only empty places are filled, each with the next issue number, so a stolen unit is never copied.

### Firms

Names are invented. None is in the Kitchener directory. Before export, search each with "Ontario" and replace any in real use. Each entry gives layout/paint/ink one/ink two. The order within a trade is the draw order.

- `plumbing`: Grebeling Plumbing (P/white/#17558f/#d9402b); Ottermaw Plumbing & Drains (H/white/#0e6e6b/#f3c23c); Twelbow Plumbing (D/white/#1c1c1e/#c8452f); Fennimoor & Daughter Plumbing (B/white/#264f8c/#8fb7d9); Drainhollow Rescue (F/yellow/#1d1d1b/#c92a1e); Vasquell Mechanical (D/grey/#f4f4f0/#e2872b)
- `hvac`: Ninebarrow Heating & Cooling (H/white/#c8371f/#2473b5); Tamrick Air (B/white/#1b7fb3/#9ad0e6); Coldfern HVAC (P/white/#1f6b4f/#7ec4a0); Hestrow Furnace (D/white/#a62b1f/#2a2a2a); Briskwell Heating (F/red/#ffffff/#f5c542)
- `electrical`: Kestlewire Electric (P/white/#e0a51b/#232a33); Halvorne Electric (D/white/#1d3f77/#e9b320); Amberquill Electric (H/white/#e58a16/#2b2b2b); Quillon & Copper (B/black/#c4763a/#f0e8dc); Sandrel Power Services (F/blue/#ffffff/#f2c230); Lumenyard Electrical (P/white/#6a3d99/#f0b429); Dunmarrow Switch & Light (M/white/#2f4858/#d8572a)
- `cleaning`: Heronbright Cleaning (H/white/#2a9fb0/#d7eef0); Sudsworthy Janitorial (P/white/#3f7cc4/#79bf5b); Shifterly Building Care (D/white/#444b52/#5fa8a1); Clearsill Window Care (B/white/#2d86c9/#b9dcf2); Loomfleece Carpet Care (F/green/#ffffff/#f3d9a4)
- `it`: Packetwick IT (D/white/#5b2d8c/#31b0a5); Bluejackal Networks (B/white/#153e75/#4aa3df); Wrendesk Computers (M/white/#2f6f4e/#e4a72f); Northglim Cabling (P/white/#0f3057/#8ac6d1); Patchmoor Systems (D/grey/#101820/#e94f37)
- `security`: Latchrow Locksmith (H/white/#b3261e/#f0c330); Finchguard Alarms (P/white/#23395b/#c03221); Oxbolt Lock & Door (D/white/#3a3a3a/#c99a2e)
- `appliance`: Spindrel Appliance Repair (P/white/#d1495b/#30638e); Coldboxer Repair (B/white/#00798c/#edae49); Fixwold Appliance (M/white/#8d3b2f/#3d405b)
- `painting`: Goldfinial Painting (D/white/#a9791c/#26303a); Cuttlebrush Painting (H/white/#7b4ea3/#f07f4f); Marrowvane Painting (M/white/#4d5a3c/#b5542b)
- `flooring`: Underfell Flooring (B/white/#7a4a24/#d6b88a); Herringbourne Floors (P/white/#5a3921/#c98b48); Tilthstone Tile (D/white/#466365/#c2a878)
- `roofing`: Ridgecapel Roofing (H/white/#7d1f1a/#4b4f54); Slateotter Eavestroughing (D/white/#3b5166/#8a9ba8)
- `glass`: Clearwinge Glass (P/white/#1187a8/#c8e6ee); Panewick Glass (B/white/#2c5e4f/#9fd3c0)
- `landscape`: Sedgely Grounds (H/white/#3b7a2a/#c3d86b); Burrwick Lawn & Snow (F/green/#ffffff/#9fd0ef)

Number the firms from 1 through the list. Firm n has the phone 519-555-0100 + n, so Packetwick IT, number 24, has 519-555-0124. Odd firms are from Kitchener and even ones from Waterloo, chosen. These lines are reserved for fiction. [The phone directory](phone-network-and-numbers.md) never hands them out. `resolveDial` finds nobody there until `trades-and-construction-crews` or `job-tradesperson-calls` registers it.

|Layout|Firms|What is on the van|
|---|---|---|
|`D`, door|11|name, trade and phone on both front doors, 0.60 × 0.45 m|
|`M`, magnet|4|a 0.61 × 0.30 m magnetic sheet on each front door, lifted 3 mm at one corner|
|`B`, band|8|a 0.28 m stripe along the body at door-handle height, with the name in it|
|`P`, panel|10|a name 0.28 m high on the cargo side and a drawn symbol of the trade|
|`H`, half|8|the rear 45% in ink one behind a slanted edge, name across it|
|`F`, full|5|the whole van in its own paint with a large name and pattern|

All layouts put the phone in 0.10 m digits on the rear doors. At 600 pixels and 55°, 1 m at 10 m is 576 / 10 = 58 pixels, so the phone is 5.8 pixels high there and 12 at 5 m. A fine block of 0.64 × 0.16 m, low on each front door and the right rear door, has the van number, the city and, on electrical vans, "ECRA/ESA Lic" with an invented seven-digit number that starts with 000, in black or white letters 0.030 m high.

A lettered van takes its firm's paint. Others are white 88%, silver 4%, grey 3%, black 2%, blue 2% and yellow 1%, chosen. Rear windows are fitted on 45% of vans, chosen. The rest are blank.

### Driving

Add six rows with `register`. Other values copy `boxtruck` in [vehicle handling](vehicle-handling-physics.md), except slide 0.86, sr 0.11, rear 1.05 and spin 2, which copy `minivan`.

|Row|Bodies|m|wb|front|h|R|μ|brake|split|CdA|drive|T Nm|redline|gov|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|`van-v6`|`ta`|2,400|3.749|0.56|0.80|0.349|0.90|0.88|0.66|1.62|0|353|6,500|160|
|`van-boost`|`ta`, one in ten|2,480|3.749|0.56|0.80|0.349|0.90|0.88|0.66|1.62|0|542|5,800|160|
|`van-old`|`ea`, `ga`|2,450|3.429|0.54|0.76|0.372|0.86|0.82|0.64|1.45|0|400|5,400|155|
|`van-fwd`|`ra`|2,150|3.800|0.58|0.78|0.343|0.89|0.88|0.68|1.62|1|353|6,400|160|
|`van-diesel`|`sa`, `sb`|2,480|3.800|0.55|0.82|0.345|0.89|0.88|0.66|1.60|0|440|4,400|145|
|`van-small`|`ca`, `cb`, `na`|1,660|3.000|0.58|0.68|0.325|0.93|0.92|0.70|1.05|1|215|6,300|165|

|Row|idle|launch|conv|shift|eff|final|gears|
|---|---|---|---|---|---|---|---|
|`van-v6`|650|2,200|1.8|0.35|0.84|3.73|4.70/2.99/2.15/1.77/1.52/1.28/1.00/0.85/0.69/0.64|
|`van-boost`|650|2,200|1.8|0.35|0.84|3.31|same|
|`van-old`|600|1,900|1.9|0.60|0.80|3.73|2.84/1.55/1.00/0.70|
|`van-fwd`|700|2,200|1.7|0.60|0.84|3.86|4.13/2.84/2.28/1.45/1.00/0.69|
|`van-diesel`|700|1,700|1.7|0.50|0.84|3.92|4.38/2.86/1.92/1.37/1.00/0.82/0.73|
|`van-small`|750|2,300|1.8|0.55|0.82|4.00|4.58/2.96/1.91/1.45/1.00/0.75|

Torque and gears of the first two rows are from the Ford sheet, and the 353 Nm of `van-fwd` is published. Other engine values are chosen near their class.

|Row|0–50 s|0–100 s|Top km/h|50–0 m|100–0 m|With load: 0–100 s|With load: 50–0 / 100–0 m|
|---|---|---|---|---|---|---|---|
|`van-v6`|3.55|9.47|160|11.8|46.2|11.98|15.0 / 58.8|
|`van-boost`|3.52|7.98|160|11.8|46.2|9.42|14.9 / 58.4|
|`van-old`|4.01|11.80|155|12.5|48.9|15.59|16.0 / 62.7|
|`van-fwd`|3.51|10.89|160|11.8|46.0|13.07|15.4 / 60.4|
|`van-diesel`|4.37|11.63|145|11.7|46.0|14.39|14.9 / 58.4|
|`van-small`|4.28|12.60|165|11.3|44.5|15.28|13.8 / 54.3|

The load is 850 kg, or 500 kg on `van-small`, because `setLoads` clamps at 40% of the row mass: 860 kg on `van-fwd`, 664 kg on `van-small`. These come from my prototype of the straight-line part of the published model, within 1.5% of that spec's `minivan` on speed and 4% longer in stopping.

Call `modify(handle, {mass: (empty + 75) / row mass})`. Results run from 0.931 for `na` to 1.131 for `sb-h`, inside the allowed 0.5 to 2. `van-boost` is drawn below 0.10, chosen. The kit's scenery and every unit still aboard go to `setLoads` at their own positions.

In a crash, a `ta-m` of 2,435 kg at 40 km/h (11.11 m/s) that stays in contact with the stopped sedan, 1,305 kg in that spec, ends at 11.11 × 2,435 / 3,740 = 7.23 m/s.

### Data for other items

- Seats: two, or three on `ra`. The driver's hip is 0.93 m behind the front axle, 0.50 m left of centre and 1.14 m up on `ta`, `ra`, `sa` and `sb`. It is 1.14, 0.50 and 1.08 m on `ea` and `ga`, and 1.03, 0.38 and 0.86 m on small vans, chosen.
- Tank: 95 L on `ta`, `sa` and `sb`, 91 L on `ra`, 117 L on `ga` and `ea`, and 58 L on small vans. Only the `ta` figure is from the sheet.
- Price: new C$59,900 for large vans and C$38,000 for small ones, the second chosen. Used is `max(2,500, new × 0.90^age)`. A 2016 van gives C$20,886, against the C$20,733 average.
- Payload: 1,540 kg on `ta`, `ra`, `sa` and `sb`, 1,300 kg on `ea` and `ga` and 680 kg on small vans, chosen inside the sheet's range. The clamp above still limits what is felt.

## States and edge cases

- **Asset loading.** One far file with all 19 bodies loads beside the current car models before the first frame. Near bodies load when a van is within 90 m. At most eight bodies are kept. The one whose nearest van is farthest goes first, never one drawn near. A van shows its far body until the near one is ready, and swaps only out of view or beyond 43 m.
- **Lettering loading.** Eight firms keep a full lettering layer. Until a layer arrives the van shows its small version. If a ninth firm is near, the farthest layer goes.
- **Failure.** If a near file or layer fails, keep the far one, retry after 10 s and 30 s of game time and then at the next area change, and log one warning per file. The loader must catch its own errors, because one rejected promise in the `Promise.all` around `motorModels()` stops the game, as does a throw in `setup`. If the far file is missing, every van uses its `was` record until the next page load: old body, place, height, size and walls.
- **Doors** are closed, opening, open, closing, blocked or frozen. A reversed command starts from the current fraction. Doors shut on reload, until the vehicle framework saves fractions.
- **Two hands full.** Doors open by elbow in twice the time.
- **A van that moves.** Above 0.55 m/s every reach stops and the unit stays. An occupied van in traffic is always locked.
- **Unit gone meanwhile.** The commit names the unit's revision. If somebody took it first, the hand returns empty.
- **Leaving mid-action.** Beyond 90 m or when the van's page unloads, a door jumps to its target and a half-lowered ladder returns to the rack.
- **Weather.** Rain wets the open sill and the first 0.30 m of floor. Snow lies on roof and ladder. Below −15 °C with `ice` above 0.2 at the van, chosen, a cargo door is frozen until the second pull.
- **Damage.** In today's damage model `left` and `right` are the front side windows, broken by thrown objects and crashes, never a punch. No hit can jam a door until vehicle-damage-and-deformation ships. A ladder leaves the rack as a loose body when the speed changes by more than 8 m/s in one crash, chosen.
- **Wreck or tow.** The units stay in the van's places. If the van is removed for good, its units go with it by `retire`.
- **Saves.** Body numbers never change meaning. Units live in the inventory's own save. This item saves only vans that were touched: key, lock state, issue number and day of the last theft. A moved van keeps its row `{key, position, orientation, velocity, spin}` with the optional `body` and `cargo`. A saved row without `body` gets the van's height, is tested again and is dropped if it does not fit.
- **Before vehicle-handling-physics exists**, `handling()` returns the van's own mass and, from body 1, the top speed, the brake and 0.8 of the acceleration.

## Interfaces

### Provides

Code and tests go in `src/things/cargo-and-trade-vans/`, Blender sources and runners in the same folder of `tools/things/`, exports in that of `public/assets/things/`. Keep draws, firms, units and size rows in plain modules that Node can import.

- **Size rows.** The table `body(k)` belongs to [full-size pickups](full-size-pickups.md), extended by [minivans](minivans.md). Append 162 to 180, because [sports cars](sports-and-performance-cars.md) take 140 to 161, with `lampFront` 0.85, `lampRear` 1.25, `lampX` ±0.80, `sill` 1.22 and `glassEnd` 1.75 m for large vans and the minivan values for small ones, chosen. If neither item is built, create the same function in this folder with 0 to 3 and 162 to 180, and let it throw for the numbers between.
- `cargoVan(key, facts?)` returns the full repeatable choice: number, year, face, wear, paint, use, trade, firm, rack, lock, handling row, mass, tank, price and units. `facts` may fix any of them.
- `isCargoVan(place, id)` is the class draw. `convertCargo(cars, plan, physics)` is the parked pass. Each converted car gains `was`, as in the pickup spec.
- `door(vehicle, 'rear' | 'side' | 'strap', 'open' | 'close' | 'press')` and `lock(vehicle, on)`. They return `accepted` or a reason: `locked`, `moving`, `blocked`, `frozen`, `jammed` or `unknown`.
- `contents(vehicle)` lists places and unit IDs. `take(actor, vehicle, place)` and `store(actor, vehicle, place, unit)` do the inventory commit and return its receipt or reason. `kit(vehicle, trade | 'goods' | 'empty')` changes the bay, and refuses while units are missing.
- `dress(vehicle, livery)` replaces the lettering with `{id, layout, paint, inks, side, rear, fine}`, made by the firms' offline tool.
- `firm(id)` returns name, trade, phone, inks, city and vehicle keys. `firms()` lists all.
- `definition(body)` returns the vehicle-framework row with `segment: 'cargo-van'`. Parts: shell, hood, bumpers, front doors, `door-rear-left`, `door-rear-right`, `door-side` or `door-side-front` and `door-side-rear`, glass, mirrors, wheels, lamps, partition, shelves, rack and arm.
- Sockets: `seat-*`, `grip-rear`, `grip-side`, `R1` to `R4`, `S1` to `S3`, `F1`, `F2`, `rack`, `arm-foot`, `floor`, `tie-*`, `beacon`, `roof-sign`, `plate-front`, `plate-rear`, `fuel-door`, `hitch-receiver`, `engine` and `exhaust`.
- `on(listener)` gives events with vehicle, part, actor and time, and returns an unsubscribe function: `door-latch`, `door-roll`, `door-stop`, `door-slam`, `door-locked`, `door-chime`, `strap`, `rack-arm`, `unit-taken`, `unit-stored`, `van-robbed` and `van-restocked`. A listener that throws is caught and logged.

Who takes what:

- `parcel-and-postal-delivery-vehicles` dresses `ta-h`, `sb-h` and `ra-h` and brings shelves through `kit`. `food-and-ice-cream-trucks` dresses the `ra-x` shell and cuts its own window.
- `trades-and-construction-crews` and `job-tradesperson-calls` own the people. They read `firms()` and use `lock`, `take` and `store` with permission, so no incident follows. `damage-repair-crews` loads glass through `store`. `job-vending-restocker` and `job-junk-removal` ask for a `goods` or `empty` van.
- `detectives-reporters-and-news-crews` uses `sb-h`, `beacon` and `roof-sign`. [Paramedic](paramedic-vehicles.md) and [police](police-vehicle-fleet.md) vans have the size of `ta-m` and may start from its shell.
- `campus-service-vehicles` and `municipal-service-fleet` call `dress`. `stolen-goods-and-pawn`, `crime-car-break-ins` and `vehicle-theft-and-security` read `van-robbed`, and the last replaces the lock draw.

### The player's own controls

`src/things/cargo-and-trade-vans/thing.ts` lists in `requires`, all built today: `interaction-arbitration`, `inventory-and-ownership`, `held-props-and-grips`, `player-activity-state`, `localized-text-system`, `resident-model`, `perception`, `damage-model`, `physics-and-ragdoll` and `world-streaming`. It registers one provider with [interaction arbitration](interaction-arbitration.md):

|Offer|Where|Priority|
|---|---|---|
|"Open rear doors" or "Close rear doors"|within 1.2 m of the rear handle, 0.10 m right of centre|190, `directOnly`|
|"Open side door" or "Close side door"|within 1.2 m of its handle, 0.12 m from the door's leading edge|190, `directOnly`|
|"Unlock doors"|at a broken front window|190, `directOnly`|
|"Take" and the unit's name|the unit, through an open door, within 0.80 m|185, `directOnly`|
|"Take ladder"|the rear end of the ladder, 0.45 m right of centre, or on roofs above 2.3 m a handle 1.50 m up at the right rear corner, within 1.6 m, held|185, `directOnly`|
|"Put away"|an empty place, with a unit in the hand|180, `directOnly`|
|"Pick up" and the unit's name|a unit on the ground, within 1.2 m|150|
|"Set down"|no place, `self`, so every other offer wins|100|

"Get in" has priority 180 and reaches 2.41 m from the car's centre. Direct aim counts before priority, so these offers win only when the player points at them. "Open rear doors" appears on every parked van. A locked one clicks.

Every aim point lies outside the van's walls, which block the sight test. `terminal` exempts only one of them. Handles are 1.10 m up and their points 0.15 m outside the body, with a radius of 0.15 m. For a unit, `query(view)` takes the line from `view.lens` to the unit and uses the point where it crosses a plane 0.15 m outside the open doorway. The unit's near face is at most 0.20 m inside. Leave the van's own walls alone: the streaming loader treats a car whose `parking.walls` changed as moved. Add and remove open leaves as extra barriers in `physics.outdoor` with the `walls` helper of `local.ts`.

The grips item only poses the hands. Register a profile for each of the 28 kinds, and draw the held mesh here, also after a reload. Cases, boxes and machines use the `bag` mode. Ladders need a new mode, `long`, in the mode list and pose rule of `profiles.ts` and in `families.ts`: centre on the right shoulder, right hand on the rail, length along the walking direction. Wrap `city.propHands` and `city.propMotion`, which `loose.ts` sets for phones and food, for the walking limit and for dropping a unit after a blow. Begin and commit every action through `player-activity-state`.

### Uses

|Owner|Needed|Until it exists|
|---|---|---|
|`fictional-vehicle-makes`|names, badges, wordmarks|not built: a plain raised oval and no lettering|
|`vehicle-catalogue`|a row per body from this item's numbers|not built: `cargoVan()` holds them|
|[art reference set](art-reference-set.md)|`compareReference`|not built: today's `sedan.glb`, report provisional|
|[vehicle framework](vehicle-framework.md)|parts, passages, saved fractions, standing inside|not built: states stay in memory, and all units are reached from outside|
|[vehicle handling](vehicle-handling-physics.md)|`register`, `rowFor`, `modify`, `setLoads`|not built: the fallback in States|
|[vehicle lights](vehicle-lights.md), `vehicle-audio`|lamp rows, sounds|not built: current lamp surface, and silent events|
|`trunk-and-cargo-storage`, `tools-and-yard-equipment`, `ladders-and-fire-escapes`|loose cargo, use of tools, climbing|not built: units can be carried but not used|
|`vehicle-theft-and-security`|locks, alarms|not built: the 6% draw|
|[traffic mix](traffic-population-mix.md)|the class draw|not built: `isCargoVan`|
|[inventory](inventory-and-ownership.md), [grips](held-props-and-grips.md), [perception](perception.md), [asset pipeline](asset-pipeline.md), [level of detail](level-of-detail.md)|issue, take, evidence, build, levels|built today|

An unbuilt feature in `requires` stops every feature and the map from starting.

Units are created when a cargo door first opens or a caller asks for `contents`. Commit an `issue` for each through the producer `cargo-and-trade-vans`, with consecutive serials, issue number 1, the anchor `{anchor: 'KEY/PLACE', offsite: true}` and the firm's ID as owner, or `trade-van/KEY` for the 23 trade vans without a firm. A theft is a `take` change by the same producer. Until then the shelf shows the goods as scenery.

### Changes to existing code

If the pickup and minivan items are built, only the rows marked with a star are needed.

|File|Change|
|---|---|
|`src/road-contact.ts`|widths, lengths, roofs and handling read `body(k)`|
|`src/stalls.ts` *|`populate` calls `convertCargo` after the pickup and minivan passes. `fleet` gains `cargo`, off by default|
|`src/site.ts`, `src/main.ts` *|pass `fleet`, register the van materials with `receiver`, add the test control|
|`tools/things/world-streaming/queries.mjs`, `src/things/world-streaming/local.ts` *|the shipped pack writes `was`, body and the drawn choice, and the browser rebuilds walls from `body(k)` in both places that hold size arrays. Export `walls`|
|`src/motors.ts` *|van bins, the far batch, unequal axles, scaled contact shade|
|`src/cabins.ts`, `src/driver-contact.ts` *|seat, hinge and window heights from the row|
|`src/traffic.ts` *|the class draw after spawn has used its random numbers, and lengths from the row|
|`src/driving.ts` *|mass, floor samples, walls, and unlocking when the player gets in|
|`src/things/inventory-and-ownership/graph.ts` *|the optional `reach` and `lift` fields, and the carried check moved after the loop|
|`src/things/held-props-and-grips`: `profiles.ts`, `families.ts` *|the `long` mode|
|`src/things/localized-text-system/messages.ts` *|every label and answer|
|`src/things/physics-and-ragdoll`: `wheels.ts`, `road.ts`, `cars.ts`, `car-lab.ts`, `product.ts` *|mass, wheels, hulls, families 162 to 180, a `mass` field in the lab's `place` row and the optional saved fields. Raise the 2.9 m wake margin to 3.7 m|
|`src/connections.ts` *|the name list, read in three places, gives "Cargo van" for 162 to 180|
|In `src/things`: `surface-weather-layer/vehicles.ts`, `ambient-light-and-occlusion/motion.ts` and `thing.ts`, `night-light-rendering/vehicles.ts`, `perception/cabins.ts` and `population.ts`, `damage-model/world.ts`; `src/streets-beams.ts` *|roof heights, axles, lamp places, sills and hit zones from the row|

`CampusProps` and the streaming pack both call `populate` and must pass the same `fleet`. Pickups draw first, minivans second and this item third. [Older compact crossovers](compact-crossovers-2008-2018.md) and later items draw from what is left of body 1, so where their factor uses 1,673 − 144 − 243, subtract these 97 too. With `fleet` off the car list is unchanged. Keep `tests/shops-turn.test.mjs` (catering van) and the movement courses (dock van). Run the pickup spec's test list both ways, plus `tests/inventory-and-ownership.test.mjs`, `tests/interaction-arbitration.test.mjs` and the runners in `tools/things` for `inventory-and-ownership`, `held-props-and-grips`, `perception` and `interaction-arbitration`.

### Test control

`walk.tradeVans` exists only under `?qa`.

|Milestone|Adds|
|---|---|
|1|`place(rows)`, `clear()`, `level(0, 1, 2 or null)`, `view(eye, target, fov)`, `audit()`, `cost()`, `ready(id)`, `row(id)`|
|2|`door(id, part, command)`, `lock(id, on)`, `trace(id)`, `drive(id, kmh)`, which seats the player without the key dialog, and `block(id, part, metres)`, which stands a fixed 0.10 × 0.10 × 1.5 m post in that part's path|
|8|`contents(id)`, `kit(id, trade)`|
|9|`glass(id, 'left')`, which registers the van's damage parts and breaks a front window with `damage.contact(…, 'impact', {dose})`, `take(id, place)` and `day(n)`, which moves the restock clock|
|11|`fail(file or null)`, `legacy(on)`, which draws old cars at the same poses|
|12|`driver({id, body, lane, s})`|

A `place` row is `{id, body, at: [x, z], yaw}` with any field of `facts`. Unknown values are refused. A placed van is a real parked car with the key `trade-van-test/ID`. It and its saved row vanish on reload, because the loader reads x and z from the key. Calls that take an `id` also accept the parking key of a real van.

## Coverage

### Parked vans

The 141,139 vans are 1.449% of the 9,739,925 light vehicles in the registry. That share of 6,663 parked cars is 96.5.

Every draw is the pickup spec's `d(text)`: 32-bit FNV-1a, the MurmurHash3 finaliser, divided by 2³². A parked car becomes a cargo van when it is body 1, has a parking key, does not carry the pickup spec's `fixed` mark, is not already a pickup or a minivan and `d('trade-van|' + key) < 0.0774`. The script finds 1,248 such cars, and 96.5 / 1,248 = 0.0774. The traffic mix gives vans body 1.

Later draws use these prefixes with the key, each walking its table in the printed order: `trade-van-kind|` for the family, in the order `ta`, `ga`, `ea`, `ra`, `sa`, `sb`, `ca`, `cb`, `na`; `trade-van-length|` for the body; `trade-van-year|`; `trade-van-face|` for `ga`; `trade-van-paint|`; `trade-van-mark|`, plain below 0.52 and lettered above; `trade-van-work|` for the trade; `trade-van-owner|`, where `floor(draw × firms)` is the firm; `trade-van-use|` for plain vans, `trade` 45%, `goods` 35%, `empty` 20%; `trade-van-rack|`, `trade-van-ladder|`, `trade-van-wear|`, `trade-van-lock|`, `trade-van-glass|`, `trade-van-engine|`, and `trade-van-item|KEY|i` for entry i of the kit, counted from 0. A lettered van is always `trade`. The 0.52 and use shares are chosen. No draw touches the seeded sequences.

Walk the cars in list order. Try the stall offsets 0, −0.12, 0.12, −0.25, 0.25, −0.40 and 0.40 m with the drawn body, then with each other body of its family that is no longer, longest first and lower number first. The test rectangle is the van grown by 0.02 m. A place is valid when it overlaps no other vehicle within 2 m of height, meets no barrier or wall between 0.16 m and the roof plus 0.05 m (0.25 m with a rack) above the parked height except car walls, has no corner inside `plan.at`, and stays 1.0 m from every aisle centre line. Then recompute height and tilt and replace the walls with two solid boxes: the nose up to 1.25 m for the first 0.90 m, and the cabin to the roof behind it.

The script printed 99 drawn, 2 that did not fit and 97 vans, 1.46% of parked cars. Six were shifted and one took a shorter body.

|Group|Counts|
|---|---|
|Body|`ga-s` 21, `ga-x` 9, `cb` 8, `ta-m` 7, `ta-s` 6, `ea-s` 6, `ta-l` 5, `ta-h` 5, `sa-s` 4, `ra-x` 4, `ta-x` 3, `sa-h` 3, `sb-s` 3, `sb-h` 3, `ra-h` 3, `ea-x` 2, `ca` 2, `na` 2, `ra-l` 1|
|Lettering|41 lettered with 31 of the 46 firms, 56 plain, 48 of them white|
|Use|trade 64, goods 24, empty 9|
|Trades|hvac 11, electrical 11, plumbing 7, it 7, cleaning 7, appliance 5, flooring 5, painting 4, security 3, landscape 2, glass 1, roofing 1|
|Rack and ladder|24 racks, 14 with a ladder|
|Model years|2008–2014 23, 2015–2019 37, 2020–2026 37|
|Wear|clean 19, used 67, worn 11|
|Unlocked|8|
|Units|238, of all 28 kinds, at most 7 in one van|

The nearest converted minivan is 5.64 m away between centres. At 86 vans the rear doors open fully with room to stand behind them, at 85 the side door does, and at 96 at least one does. Of the 64 trade vans, 63 have a usable cargo door.

### Traffic and homes

Vans are 6.5% of light vehicles and minivans 3.69%, which leaves 2.81% for cargo vans in traffic. A traffic driver with body 1 is a cargo van when `d('trade-van|traffic|' + id) < 0.1046` and neither earlier draw took it: 0.0281 / (0.3333 × 0.9163 × 0.8792) = 0.1046. Later draws use the key `traffic|ID`. Of the constructor's 396 drivers at noon on a Tuesday, 12 are cargo vans: 8, 51, 71, 83, 179, 198, 246, 283, 287, 301, 321 and 339. It gives 11 among 376 at 08:00 on a Monday and 2 among 131 at 22:00 on a Saturday. The spawn gap is 6.9 m and the passing test 6 m from centre to centre, but two of the longest vans need 6.97 m. If a van would touch the next vehicle at spawn, use the next shorter body of its family. In the passing test use both half lengths when a cargo van takes part.

A household vehicle is a cargo van when neither earlier draw took it and `d('trade-van|' + vehicle id) < 0.008`, chosen for tradespeople who drive one home. That makes 10 of 1,595: v0014, v0041, v0269, v0293, v0343, v0354, v0791, v1288, v1472 and v1539. Driveways belong to `parked-vehicles`, which calls `cargoVan(id)`.

## Art direction

**Silhouette.** `ta` has a short steep nose, a windscreen that runs into the roof and one deep side crease. `ra` is a square box with a flat face, low floor, black cladding and tall high lamps. `sa` is rounded, with a sloping nose and stepped window line. `sb` is smoother, with a wide low grille. `ga` and `ea` have a long flat hood, an upright windscreen, a flat ribbed side, chrome or black bumpers and visible door hinges. `ca` is tall and narrow, `cb` low and wedge-shaped, `na` a small rounded box. Trace no real grille, badge or wordmark.

**Work and wear.** Silver steel wheels, grey unpainted bumpers and rub strips, black scuffs at the rear sill, a dent in the rear corner above wear 50, dirt behind the wheels. Letters fade first on the hood, crack at door edges above wear 60 and leave clean ghosts above wear 85.

**Materials.** Material-library families: `plastics` (roughness 0.41), `glass` (0.11), `metals` (0.33) for shelves and ladders, and `wood` for plywood. It has no paint or rubber, so bring those. Panels have 0.8 to 1.0 mm edges and 4 mm gaps. An open door shows hinges, check strap, latch, rubber seal and painted edge.

**Lettering.** Each body has a second set of texture coordinates in metres for left side, right side, rear and hood. The body shader reads two ink masks as distance fields and mixes them into the paint before light, dirt, snow and scratches. The coordinates continue across panel gaps, so a word parts when the sliding door opens. Windows and black trim never take ink. Compile the letters offline with the font inputs of the sign face generator.

**Contents.** Real shapes, worn and mixed colours, no logos. A drill case reads at 4 m. The extension ladder has 12 rungs a side, two sliding halves, rope and feet. Turn loose things by up to 12°, from their draw.

**Levels.** One set of instanced meshes per body and near level, with doors, rack and options as part numbers in a vertex attribute moved by per-instance fractions. Draw the bay only while a cargo door is open or a rear window shows it.

|Level|Distance|Triangles|Draws|
|---|---|---|---|
|L0|0 to 14 m|36,000, or 44,000 with an open bay|2 per body, 1 for all contents, 1 for racks and ladders|
|L1|14 to 43 m, 69 m when moving|9,000, or 10,000 with an open bay|2 per body|
|L2|to 206 m parked and 274 m moving|1,500|1 `BatchedMesh` for all bodies|

These sit inside the pipeline's `body` class of 48,000, 16,000 and 4,000 triangles, and its 24, 12 and 6 draws per file. A manifest holds one size per level, so each body needs its own. The level policy compares half the larger projected side in pixels, not metres. A `ta-m` seen from the side gives 5.982 × 576 / 14 / 2 = 123 at 14 m and 40 at 43 m. Start with those limits. At L2 the ladder is a flat strip with holes and the lettering is the small version. If a level fails check 32, move its distance out in 2 m steps, at most to 20 m for L1 and 60 m for L2.

**Worst case.** From any parked car the script finds at most 2 cargo vans within 14 m, 5 within 43 m, 9 within 90 m and 14 within 206 m. Traffic adds about 4 of the handling spec's 149 awake cars, 2 of them near, one at each level. The budget is 3 × 44,000 + 4 × 10,000 + 11 × 1,500 = 188,500 triangles. The vans replace 7 near cars of about 14,300, so the increase is at most 88,400. Draws are 14 for colour, 7 for shadow, 1 far and 3 for contents and racks, 25 in all. The built [performance budget](performance-budget.md) gives a new item 1 ms, 32 calls, 100,000 triangles and 32 MiB on a laptop, so this fits. On a phone it gives 2 ms, 16 calls, 50,000 triangles and 16 MiB. There, L1 is nearest and ends at 20 m, with at most 4 vans inside: 4 × 10,000 + 14 × 1,500 = 61,000 triangles, too many. Get a larger share in the ledger before milestone 11, or lower L1 to 7,000 there. Nothing here is measured.

**Memory.** By estimate a body is 1.4 MB for both near levels, so 11.2 MB for eight, plus 1.0 MB for the far file and 2.0 MB for contents. Two shared texture sets of 1,024 × 1,024 with three maps are 8.39 MB in BC7. One lettering layer is 1,536 × 512 in BC5: the side at 5 mm per texel, the rear beside it and the fine block at 1.25 mm per texel. With mips that is 786,432 × 4/3 = 1.05 MB, so 8.39 MB for eight. The small versions are 46 layers of 128 × 64 in BC7, 0.50 MB. The total is 31.5 MB of the laptop's 33.55 MB. Phones halve textures and layers, about 4.4 MB, and keep four bodies, 5.6 MB. Model files can hold only PNG, so ship textures as separate `.ktx2.bin` files like those of the [material library](../../src/things/material-library/resources.ts). Measure the real sizes in milestone 1.

## Milestones

```json
[
  {"title":"Size rows and the first medium-roof van","goal":"Add body numbers 162 to 180, build the medium-roof Detroit van at three levels and place it beside the reference sedan."},
  {"title":"Rear, sliding and swing-out cargo doors","goal":"Move the rear pair and side doors by hand on real hinges and rails, with locks, obstructions and handle actions."},
  {"title":"The modern Detroit range","goal":"Build the short, long, high and extended versions with two faces, blank or glazed doors and wear by age."},
  {"title":"The two old American vans","goal":"Build the ribbed long-hood vans in two lengths, with swing-out side doors, two faces and rust."},
  {"title":"Front-drive and German vans","goal":"Build the square front-drive van in three sizes with three faces and both generations of the German van."},
  {"title":"Small vans and the full body audit","goal":"Build three small vans and prove every body, face, window and paint option together."},
  {"title":"Forty-six local firms in paint and vinyl","goal":"Compile the lettering, six layouts and licence line into the body paint so that it parts at gaps and wears."},
  {"title":"Shelves, racks and trade kits","goal":"Fit the bay with shelves, partition, ladder rack and the right tools for each of twelve trades."},
  {"title":"Taking tools and ladders","goal":"Let the player reach, carry and steal single units and ladders, with evidence, restocking and saves."},
  {"title":"Driving empty and loaded vans","goal":"Add six handling rows, masses, loads, the high driver seat and collisions so that vans feel tall and heavy."},
  {"title":"Levels, loading and budgets","goal":"Load bodies and lettering on demand, survive failed files and stay inside the measured limits."},
  {"title":"Parked, driving and household vans","goal":"Run the parked pass on the map and the streaming pack, add vans to traffic and homes and audit all."}
]
```

## Acceptance checks

**Setup.** No cargo van and no `walk.tradeVans` exists today: each check's own or an earlier milestone delivers them. The places, `walk.go`, `walk.step`, `bodyLab` and the capture functions exist now. Build and open the game as `tools/things/physics-and-ragdoll/check.mjs` does on Ralph, at 960 × 600, scale 1 and 55° field of view, with empty storage and its `/conditions` route. Give `prime` and `settle` the case `{when: '2026-06-16T12:00:00-04:00', seed: 317, sky: 'Clear', viewport: [960, 600], device: 'desktop', pose: [−12.5, −947.5, −2.60, 0.18], fixtures: {}, wait: []}`. `settle` freezes the game, so advance it with `walk.step(1/60)`. Then call `walk.environmentQA.replacePins('cargo-and-trade-vans', {global: {wind: [0, 0], wetness: 0}})`. SNOW uses `2026-12-14T21:00:00-05:00` and `snowDepthM: 0.05`. For another pose await `walk.go(x, z, yaw, pitch)`, `__take.drain()` and `walk.tradeVans.ready(id)`, then begin at 0 s. `view` means `walk.tradeVans.view`. The player view is the normal follow camera. The capture runner stops at a second page load, so the reloads and blocked files of checks 27 and 33 need their own Playwright script.

LOT is the clear asphalt from x −25 to 60 and z −970 to −900. VAN stands at (−8, −940), yaw 0, nose north. Player poses are FRONT (−12.5, −947.5, −2.60, 0.18), SIDE (−1.8, −933, 0.742, 0.18) at the right rear corner, REAR (−8, −931.4, 0, 0.18), BUMPER (−8, −935.7, 0, 0.72), which points at the rear handle, and DOOR (−5.6, −940.7, 1.5708, 0.18) at the side door. LOT-WIDE is `view([14, 34, −900], [14, 0, −945], 55)`. In a Node trace every pose is dry and unblocked with a full camera arm. Positions allow ±0.02 m, times ±1 frame at 60 Hz and driving values ±10%.

1. Milestone 1, player view. FRONT, a `ta-m` of 2023, white and unlettered, at VAN. `audit()` gives 5.982 × 2.065 × 2.573 m and a wheelbase of 3.749 m, each within 0.001 m. The roof is well above the player's head.
2. Milestone 1, wide view. LOT-WIDE, with the reference sedan (4.694 × 1.800 × 1.415 m) at (−4, −940). The van is 1.29 m longer and 1.16 m taller. Panel gaps, edges and paint read as one set. With today's `sedan.glb` the report is provisional.
3. Milestone 1, edge case. In Node `body(k)` for 0 to 3 equals the old literals, and the world with `fleet` off has 6,663 cars with 1,681, 1,673, 1,701 and 1,608 per body. `body(181)` throws. The listed tests give the same results as before.
4. Milestone 2, player view. DOOR, `ta-m`, unlocked. Send `door(id, 'side', 'press')` at 0 s. At 0.5 s `f` = 0.5, `s` = 0.587 m, `o` = 0.10 m and the clear width is 0.527 m. At 1.0 s it is 1.30 m. In pictures every 0.1 s no part of the door is inside the body.
5. Milestone 2, wide view. LOT-WIDE, two `ta-m` at x −8 and −5.2. The gap is 2.8 − 2.065 = 0.735 m. Open both rear pairs: at 0.55 s each right leaf stands at 45°, at 1.6 s both leaves at 90°. They reach 0.784 m behind the bumpers and touch nothing. Release the straps: the facing leaves stop against each other within 0.02 m, because 0.735 m is less than 2 × 0.784 m.
6. Milestone 2, edge case. `lock(id, true)` and press: the handle clicks, `trace` shows `locked` and nothing moves. Unlock, `block(id, 'rear', 0.40)` and open: the right leaf stops within 0.02 m of the post and stays. After `drive(id, 20)` with a cargo door open, a chime comes each 1.0 s. At BUMPER the offer is "Open rear doors". From (−9.7, −940.3, −1.5708, 0.18), beside the driver's door, the offer is "Get in".
7. Milestone 3, player view. FRONT, `ta-h` of 2017. First face, 2.784 m high.
8. Milestone 3, wide view. LOT-WIDE, `ta-s`, `ta-l`, `ta-m`, `ta-h` and `ta-x` at x −20, −8, 4, 16 and 28. Lengths read 5.585, 6.035, 5.982, 5.982 and 6.703 m. Three roof heights are clear.
9. Milestone 3, edge case. Wear 0, 60 and 100 on `ta-m` at VAN. Rust appears only above 60, and only on sills, arches and lower door edges. With `glass` false the rear doors are blank and show no line of a window.
10. Milestone 4, player view. SIDE, `ga-s` of 2010 with the first face, side doors open: the front leaf reaches 1.66 rad at 0.9 s and the rear leaf at 1.35 s. Hinges and check straps show.
11. Milestone 4, wide view. LOT-WIDE, `ea-s`, `ea-x`, `ga-s` first, `ga-x` second at x −12, 0, 12 and 24. Lengths read 5.504, 6.012, 5.692 and 6.200 m. The pressed ribs show at this distance.
12. Milestone 4, edge case. Ask the rear side leaf to open alone: it waits for the front leaf to pass half. With `block(id, 'side', 0.30)` the front leaf stops, and the rear leaf never starts if the front one is short of half.
13. Milestone 5, player view. REAR, `ra-h` of 2024, strap released: the leaves reach 4.54 rad and lie along the sides. The floor is 0.533 m above the asphalt.
14. Milestone 5, wide view. LOT-WIDE with SNOW: `ra-l`, `ra-h`, `ra-x`, `sa-s`, `sa-h`, `sb-s` and `sb-h` at x −20 to 40 in steps of 10. All fit in the picture. Snow lies on roofs and hoods only.
15. Milestone 5, edge case. `ra-x` of 2018, 2019 and 2023 shows three different faces. A `sa` of 2020 is refused with a reason, because the family ends at 2019.
16. Milestone 6, player view. FRONT, `cb` of 2020: 4.820 × 1.834 × 1.830 m, with a sliding door on the right.
17. Milestone 6, wide view. LOT-WIDE, `ca`, `cb`, `na` and `ta-s` at x −8, 4, 16 and 28. The small ones differ in roof, nose and side windows, and all are lower than `ta-s` at 2.088 m.
18. Milestone 6, edge case. For all 19 bodies, every face, both window options and seven paints, `audit()` finds one grille, two rear leaves, one side door set, one partition, no floating part and no real mark or name.
19. Milestone 7, player view. SIDE, `sa-s` lettered for Packetwick IT, layout `D`. The phone reads 519-555-0124 on the rear doors, 0.10 m high. Change to Halvorne Electric and stand at BUMPER with pitch 0.18: the fine block reads "ECRA/ESA Lic 000" and four more digits, in letters 0.030 m high.
20. Milestone 7, wide view. LOT-WIDE, `ta-m` with one firm of each layout: Halvorne, Dunmarrow, Fennimoor, Grebeling, Ottermaw and Drainhollow at x −20 to 40 in steps of 12. All six are easy to tell apart. The yellow full wrap covers its door edges.
21. Milestone 7, edge case. Open the side door of the Grebeling van: the name splits at the gap and moves with the door. Draw all 46 firms on `ga-s`, `ta-h` and `cb`: no letter crosses glass, a lamp or a handle, no text is mirrored, and all 46 names and numbers differ. At wear 90 letters show cracks and ghosts, and at 0 none.
22. Milestone 8, player view. REAR, `ta-h`, `kit(id, 'electrical')`, all entries forced, rear doors open. A drill case is at R1, a wire box at R2, a conduit bender at F1 and a stepladder at F2. Shelves are 0.406 m deep. All rest on something, and nothing overhangs.
23. Milestone 8, wide view. LOT-WIDE, twelve `ta-m`, one per trade, at x −20, −8, 4, 16, 28 and 40 and z −940 and −960, rear doors open. Then `view([x, 9.6, −930], [x, 8.9, −940], 40)` for each x of the near row. Swap the rows and repeat. Each kit can be named from its contents.
24. Milestone 8, edge case. `contents` on a `goods` or `empty` van lists no unit. With every cleaning entry forced, the mop set is at F1 and the carpet machine at F2. No unit intersects a shelf, the partition or a closed door in all 97 parked vans.
25. Milestone 9, player view. `walk.go(142.62, −402.34, −2.771, 0.82)`, 1.16 m behind the bumper and pointing at the handle. Van `144.52/-398.64/1` is a white 2013 `ea-x` of Cuttlebrush Painting. Unlocked, with a rack, it holds a sprayer, two pails, a stepladder and an extension ladder, C$1,115 together. Open the rear doors. Then `walk.go(142.83, −401.93, 2.988, 0.78)`, 0.70 m behind the bumper, points at the pail at R2. Take it: the hand lifts at 0.5 s and holds at 0.9 s, the place is empty and `contents` shows one unit fewer. One 'Tools taken' is recorded, with a fine of 40 if seen and 0 if not. Set it down, open the side door and take the pail at S1: no second incident follows.
26. Milestone 9, wide view. `view([150, 21, −412], [144.5, 5.9, −398.6], 45)`. `walk.go(142.62, −402.34, −3.033, −0.10)` points at the rear end of the ladder, 2.3 m up, with empty hands. `view` does not move the aim. Hold E for 4.0 s: straps open at 1.2 s, and the ladder ends on the shoulder, 3.66 m long, without passing through van or player. Letting go at 2.0 s puts it back by 4.0 s.
27. Milestone 9, edge case. In Node, a unit of 1,830 mm without `reach` is refused with `grip`, and with `reach: 1830` it is accepted in two hands. Without `lift`, 17.5 kg on top of the default 5.9 kg is refused with `carried`. All existing inventory tests pass. In the game, the `carpet-machine` answers that it is too heavy. A drain machine is accepted at 5.9 + 17.5 = 23.4 kg and refused with a tool bag held, at 32.4 kg. At the locked van `-306.79/-826.30/1`, `glass(id, 'left')` offers "Unlock doors", which takes 1.2 s. Save and reload with a laptop case in hand: it is in the hand, and R1 is empty. After `day(7)` and 210 m of distance the place holds a new unit with another ID.
28. Milestone 10, player view. Needs vehicle-handling-physics and its `walk.handling`. From (−20, −952), yaw −1.5708, brake fully from 50 km/h in `ta-m`: 11.8 m empty and 15.0 m with 850 kg. Without that item, use `drive(id, 0)`: the eye clears the steering wheel at 1.14 m of hip height, and the van drives, brakes and stores without a `NaN`.
29. Milestone 10, wide view. Needs `walk.handling`. LOT-WIDE, 0 to 50 km/h one after the other: `ta-m` 3.55 s, `ga-s` 4.01 s, `cb` 4.28 s. In a full turn at 40 km/h no wheel lifts, and `ta-h` leans more than `cb`.
30. Milestone 10, edge case. Call `bodyLab.reset([−20, −952, −1.5708, 0.31], 138)` and place family 164 at 11.11 m/s with 2,435 kg in line with a stopped family 0. Momentum stays within 5% over 0.2 s after contact. The sedan's speed change is 2,435 / 1,305 = 1.87 times the van's, or 2,435 / 1,480 = 1.65 before the handling item changes the sedan's mass. Both move. The van loses 11.11 − 7.23 = 3.88 m/s, so its ladder stays on. In the game, `drive(id, 40)` into a building wall takes the full 11.11 m/s and the ladder comes loose.
31. Milestone 11, player view. Call `fail` on the near file of `ta-m`, then place it at VAN. The far body shows, a retry fails at 10 s and one warning appears. Call `fail(null)` at 20 s. The file loads at 30 s, but the near body appears only once the camera has turned away.
32. Milestone 11, wide view and level comparison. Draw L0 and L1 at 14 m and L1 and L2 at 43 m from the same pose, for `ta-m` in Grebeling, `ga-s` in Drainhollow and `cb` plain, with rear doors open and shut, from front and rear quarters. Every pixel differs by at most 2/255 per channel and the coverage is identical, or the distance moves as Art direction allows.
33. Milestone 11, edge and performance case. `walk.go(−18, −962, −2.233, 0.18)` with 14 vans of 8 bodies and 8 firms: three within 14 m, four more within 43 m and seven farther, up to (55, −905), all doors moving. Compare with `legacy(true)`, three alternating pairs of 120 warm frames, each forced complete with a one-pixel read. The median grows by at most 1.0 ms, chosen as 3% of a 33 ms frame. `cost()` shows at most 25 van draws, 188,500 van triangles, 14.2 MB of geometry, 8.39 MB of textures and 8.89 MB of lettering. Block the far file with `page.route` before `page.goto`: the game starts and every van is its old car.
34. Milestone 12, player view. `walk.go(−304.35, −821.47, 0.469, 0.18)`. Van `-306.79/-826.30/1` is a white 2015 `sa-s` of Packetwick IT, wear 75, with rack and ladder, shifted by 0.25 m and seen from behind. Locked, it holds a laptop case, two cable boxes, a drill case and a stepladder, with the ladder C$2,514 together.
35. Milestone 12, wide view and performance. `view([−640, 86, −790], [−640, 16.3, −862], 62)`. Cars are drawn around the player, so call `walk.go(−655, −846, 0, 0.18)` first. Eight cargo vans are in the picture, one at the right edge. Among them are `-682.11/-824.07/1` (2017 `sa-s`, Hestrow Furnace), the black `-641.00/-859.94/1` and, near the top, `-634.19/-933.78/1` (2023 `ta-m`, Panewick Glass, with a rack). None touches a neighbour. Then run check 33's paired method there, with 8 vans within 69 m, and at `walk.go(−406, −434, 0, 0.18)`, with 14 within 206 m. The median grows by at most 1.0 ms at each.
36. Milestone 12, edge case. `audit()` prints 99 drawn, 2 not placed, 97 vans and every count in Coverage. `-777.60/-861.34/1` stays a utility car because a building blocks every offset, and `727.31/54.17/1` because of neighbours and the aisle. In Node the class draw gives 12 vans among the 396 noon drivers and 10 among the 1,595 household vehicles. After a build, the `parked:` rows of the streaming pack hold the same 97 vans. Then `walk.go(548, −977.3, −1.92, 0.18)` and `driver({id: 1, body: 165, lane: 0, s: 300})`, beginning when `(walk.p.elapsed + 25) mod 66` passes 31: the van stops with its bumper at least 0.59 m before the line at 387.1 m, so its centre is at 383.5 m or less. Its cargo doors answer `locked`.

## Out of scope

- Makes, badges, the model table, passenger versions, campers and electric vans: `fictional-vehicle-makes`, `vehicle-catalogue`.
- Cube vans, cutaways and rentals: `box-trucks-and-moving-rentals`. Bucket trucks and utility bodies: `utility-company-trucks`.
- Parcel, post, food, news, police, ambulance, campus and city liveries: their own items, through `dress` and `kit`.
- Tradespeople, hours, jobs and uniforms: `trades-and-construction-crews`, `job-tradesperson-calls`, `employers-and-workplaces`, `work-uniforms`.
- Using tools and climbing ladders: `tools-and-yard-equipment`, `held-item-use`, `ladders-and-fire-escapes`. Sliding goods and walking inside: `trunk-and-cargo-storage`, `vehicle-framework`.
- Lock picking, alarms, tracking and resale: `vehicle-theft-and-security`, `crime-car-break-ins`, `stolen-goods-and-pawn`.
- Dashboards: `vehicle-interiors`. Stickers: `vehicle-personal-details`. Sounds: `vehicle-audio`. Plates: `ontario-licence-plates`. Tyres: `wheels-and-tyres`.
- Driveway placement and van shares by hour and place: `parked-vehicles`, `traffic-population-mix`.
