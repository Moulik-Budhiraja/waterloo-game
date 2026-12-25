# Motorcycles, mopeds and gas scooters

## Summary

This item adds the two-wheelers of Waterloo and Kitchener: twelve fictional bodies from a pedal moped to a full touring bike, with 52 option sets and 344 combinations of option and colour. It also adds helmets and riding gear, fitted covers, ten real motorcycle pads on two university campuses, bikes on driveways and riders in traffic. From April to October some stand on the pads, and in July one vehicle in 83 on the road is a motorcycle. From mid-November to April the bikes stand under covers in garages and beside houses. The game's one motorcycle today, at University Plaza, keeps its price, routes, fuel and saves, and gets a proper body. Riding belongs to `motorcycle-riding`.

## References

All pages were consulted on 24 December 2026. Copy no real name, badge, tank emblem, grille or lamp signature.

**How many, and which kinds**

- [Vehicle population data, Ontario Ministry of Transportation](https://data.ontario.ca/dataset/vehicle-population-data), 2025 file, Open Government Licence – Ontario. Fit and active: 264,117 motorcycles in Ontario, and in the Region of Waterloo 11,086 motorcycles for 369,452 passenger vehicles, or 3.0 for every 100. Harley-Davidson has 72,089, Vespa 2,302 and Piaggio 769. Take the ownership rate and the year table.
- [traffic-population-mix](traffic-population-mix.md) for the share of moving vehicles by month, from Statistics Canada table 23-10-0308.

**Where they stand**

- [University of Waterloo traffic regulations](https://uwaterloo.ca/sustainable-transportation/about/regulations). Motorcycles must stand on motorcycle pads, a rider may put a disc under the side stand, helmets are required, and gas scooters may not use bicycle parking.
- [University parking stall layer](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Symboled_2025_MasterParking_Stalls/FeatureServer/0), edited 14 October 2026. It outlines seven motorcycle pads. The [campus map](https://uwaterloo.ca/about/sites/default/files/uploads/documents/fp3990_campusmap_2026_tour-lr-1-final-ua.pdf) shows seven symbols.
- [OpenStreetMap way 628107731](https://www.openstreetmap.org/way/628107731), ODbL: a motorcycle area for four at Wilfrid Laurier University.
- [City of Waterloo aerial photographs](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layers 43 (summer 2025, 10 cm), 44 (spring 2026) and 8 (August 2023). Light concrete slabs are visible at eight outlines, and beside the Modern Languages bicycle cage and the Douglas Wright building. On the seven surveyed slabs I counted 9 motorcycles in summer 2025, 0 in August 2023 and 2 in spring 2026.
- [Kitchener parking by-laws](https://www.kitchener.ca/parkingbylaws): no overnight street parking from 1 December to 31 March.

**Sizes**

- [Honda Rebel 500, 2025](https://www.motorcyclespecs.co.za/model/Honda/honda-rebel-500-2025.html): 2,205×810×1,090 mm, wheelbase 1,490, seat 690, 191 kg, tyres 130/90-16 and 150/80-16, 34.3 kW.
- [Yamaha MT-07 fact sheet, 2025](https://cdn2.yamaha-motor.eu/prod/product-assets/2025/MT07A/Factsheets/2025-MT07A_en.pdf): 2,065×780×1,110, wheelbase 1,395, seat 805, 183 kg. Read through a search summary.
- [Kawasaki Ninja 400](https://en.wikipedia.org/wiki/Kawasaki_Ninja_400): 1,990×710×1,120, seat 785, 168 kg, tyres 110/70-17 and 150/60-17. [Yamaha YZF-R6](https://en.wikipedia.org/wiki/Yamaha_YZF-R6), 2017 to 2020: 2,040×700×1,150, wheelbase 1,370, seat 850, 190 kg.
- [Suzuki V-Strom 650](https://www.globalsuzuki.com/motorcycle/smgs/products/2025v-strom650_xt): 2,275×835×1,405, wheelbase 1,560, seat 835, 213 kg.
- [Harley-Davidson Street Glide, 2025](https://www.harley-davidson.com/eu/en/motorcycles/2025/street-glide.html): 2,410×975, wheelbase 1,625, seat 715, 368 kg.
- [Vespa Primavera 50](https://www.ultimatespecs.com/motorcycles-specs/vespa/vespa-primavera-50-2022): 1,870×735, wheelbase 1,330, seat 785, 118 kg. [Honda Ruckus](https://en.wikipedia.org/wiki/Honda_Ruckus): 1,860×735×1,025, wheelbase 1,265, seat 735, tyres 120/90-10 and 130/90-10.

**Gear and law**

- [Motorcycle helmet](https://en.wikipedia.org/wiki/Motorcycle_helmet): full face, off-road, modular, open face and half helmets.
- [Ontario, get a motorcycle licence](https://www.ontario.ca/page/get-motorcycle-licence). Read through a search summary: everyone must wear a helmet except Sikh riders with a turban, a limited-speed motorcycle cannot exceed 70 km/h and a moped 50 km/h.

**In the project**

- [asset-pipeline](asset-pipeline.md), [level-of-detail](level-of-detail.md), [performance-budget](performance-budget.md), [vehicle-framework](vehicle-framework.md), [vehicle-handling-physics](vehicle-handling-physics.md), [ontario-licence-plates](ontario-licence-plates.md), and [cycles.ts](../../src/cycles.ts), which holds the present motorcycle.
- Quality benchmark: Grand Theft Auto V, whose motorcycles differ in engine, exhaust, stance and [rider posture](https://www.grandtheftwiki.com/Vehicles_in_GTA_V).

## Player experience

**A pad in June.** Hana walks across Lot L at noon. On a pale concrete slab stand a white cruiser with a backrest and a black scooter with a box on the back. She walks between them.

**On the road.** On University Avenue the rider of a red naked bike leans into the bend, slows for the light and puts the left foot down.

**Winter.** By mid-November the slabs are bare. In January Hana lifts one of four covers in a garage. Under it is a blue dirt bike.

**The one she can own.** The motorcycle at University Plaza still costs $5,500 and rides as before, but looks like a 1980s standard.

## Behaviour and numbers

### Conventions

Metres, kilograms, seconds and radians unless a unit is given. x is east, z is south, y is up. A bike faces its local −Z and its left side is −X. A yaw θ faces (−sin θ, −cos θ). An asset's origin is on the ground, midway between the axles. `L0` is full detail, `L1` and `L2` are reduced.

`fnv(text)` is the hash of `traffic-population-mix`: 32-bit FNV-1a over the UTF-8 bytes, then `(h XOR (h >>> 16)) / 2^32`, from 0 up to but not including 1. IDs that differ only in the last digit give neighbouring numbers, so every draw here puts the key first and the name of the draw last: `draw(key, name) = fnv(key + '/' + name)`.

A weighted choice takes the first class, in table order, whose running sum is greater than the draw times the total.

### Bodies

|Body|Stands for|Length×width×height|Wheelbase|Seat|Mass, wet|Front / rear tyre radius|
|---|---|---|---|---|---|---|
|`cruiser-big`|large V-twin cruiser|2.340×0.930×1.160 c|1.630 c|0.680 c|300 c|0.320/0.315 c|
|`tourer`|bagger with fairing and side cases|2.410×0.975×1.330 c|1.625|0.715|368|0.319/0.315 c|
|`cruiser-small`|500 cc cruiser|2.205×0.810×1.090|1.490|0.690|191|0.320/0.323|
|`standard`|700 cc naked bike|2.065×0.780×1.110|1.395|0.805|183|0.300/0.315|
|`classic`|1980s standard|2.205×0.830×1.150 c|1.490|0.690|205 c|0.326/0.326|
|`sport-600`|600 cc sport bike|2.040×0.700×1.150|1.370|0.850|190|0.300/0.315|
|`sport-small`|400 to 500 cc sport bike|1.990×0.710×1.120|1.374|0.785|168|0.293/0.306|
|`adventure`|650 cc adventure tourer|2.275×0.835×1.405|1.560|0.835|213|0.329/0.321|
|`dirt`|250 cc dirt bike|2.150×0.820×1.180 c|1.420 c|0.885 c|115 c|0.347/0.339 c|
|`scooter-50`|50 cc step-through scooter|1.870×0.735×1.150 c|1.330|0.785|118|0.229/0.229 c|
|`scooter-rugged`|50 cc open-frame scooter|1.860×0.735×1.025|1.265|0.735|88 c|0.235/0.244|
|`moped`|pedal moped|1.700×0.680×1.020 c|1.110 c|0.780 c|50 c|0.260/0.260 c|

`c` marks a chosen value. Tyre radii are computed from the tyre code: 120/70-17 is 17 × 25.4 / 2 + 84 = 300 mm. The width counts the bars and not the mirrors. `classic` takes its length, wheelbase, seat height and tyre radius from the present game motorcycle, whose plate and wheels fix them.

What must tell the bodies apart in silhouette:

- `cruiser-big`: long fork at 30°, teardrop tank, low stepped seat, two pipes on the right, wide bars.
- `tourer`: fairing fixed to the fork, two hard side cases, thick front fender, floorboards.
- `cruiser-small`: small round tank, fat equal tyres, one short pipe, bobbed rear fender.
- `standard`: no fairing, one small headlamp unit, exposed frame, short tail, pipe under the engine.
- `classic`: round chrome headlamp, two round clocks, spoked wheels, two rear shocks, flat bench seat, long chrome pipes.
- `sport-600`: full fairing, clip-on bars below the tank top, high tail, rear seat 0.12 m above the front one.
- `sport-small`: full fairing, bars above the tank top, lower tail, smaller discs.
- `adventure`: beak over the front wheel, tall screen, wide bars, high exhaust, 19-inch front wheel.
- `dirt`: fender 0.18 m above the tyre, flat narrow seat, knobbed tyres, spoked wheels.
- `scooter-50`: front shield, flat floor, covered engine, lamp in the bars, small solid wheels.
- `scooter-rugged`: tube frame, two round lamps, open space below the seat, fat small tyres.
- `moped`: pedals and a chain on each side, tank in a pressed steel frame, spoked wheels, luggage rack.

`fictional-vehicle-makes` will supply names. Until then each tank or side panel has a blank recess of 90 × 30 mm and no lettering.

### Options

An option number is mixed-radix with the first option as the lowest digit.

|Body|Options in order|Sets|
|---|---|---|
|`cruiser-big`, `cruiser-small`|tall screen, soft side bags, passenger backrest|8|
|`tourer`|tall screen, rear trunk|4|
|`standard`|fly screen, top case|4|
|`classic`|tall screen, luggage rack|4|
|`sport-600`, `sport-small`|dark tall screen, cowl in place of the passenger seat|4|
|`adventure`|cases (none, sides, sides and top), tall screen|6|
|`dirt`|hand guards|2|
|`scooter-50`|screen, top case|4|
|`scooter-rugged`|milk crate on the rack|2|
|`moped`|front basket|2|

That is 52 sets. Option 2 on a `scooter-50` is a top case without a screen.

`dirt` has two trims. `road` has a headlamp, tail lamp, turn signals, mirrors and a plate. `off` has none of them and is never on a road or a campus pad.

### Which bike

`resolve(key, place)` draws, with the names in brackets, body (`moto-body`), year (`moto-year`), paint (`moto-paint`), option (`moto-option`, floor of draw × sets) and whether a helmet is locked to the bike (`moto-helmet`, below 0.35, chosen).

|Body|Years|`road` and `home` weight|`campus` weight|Paint table|
|---|---|---|---|---|
|`cruiser-big`|1999–2026|0.240|0.050|cruiser|
|`tourer`|2006–2026|0.130|0.030|cruiser|
|`cruiser-small`|2004–2026|0.080|0.130|cruiser|
|`standard`|2014–2026|0.120|0.220|sport|
|`classic`|1980–1989|0.090|0.070|cruiser|
|`sport-600`|2006–2020|0.110|0.140|sport|
|`sport-small`|2013–2026|0.070|0.200|sport|
|`adventure`|2004–2026|0.110|0.070|sport|
|`dirt`|2000–2026|0.030|0.020|sport|
|`scooter-50`|2005–2026|0.015|0.050|small|
|`scooter-rugged`|2003–2026|0.004|0.015|small|
|`moped`|1980–1987|0.001|0.005|small|

The road weights are inferred: makes that sell only big cruisers and tourers are 30% of motorcycles, large Japanese cruisers lift the class to about 45%, and Vespa and Piaggio are 1.2%. The campus weights are chosen: students buy small and used. At a home, draw `moto-dirt` first: below 0.12 the bike is a `dirt` in `off` trim (chosen).

Year weights within a body's range are the Ontario counts by model year:

- 1980–1989: 560, 787, 1126, 1338, 1582, 1588, 1200, 708, 787, 716
- 1990–1999: 750, 797, 807, 1053, 1002, 1233, 1572, 1973, 2629, 3829
- 2000–2009: 5605, 6351, 7049, 9705, 8497, 9748, 11534, 12432, 12823, 12475
- 2010–2019: 6813, 7268, 8117, 8805, 9039, 9147, 8658, 8998, 9500, 9006
- 2020–2026: 7291, 7451, 10238, 10930, 10021, 5335, 178

Paint weights are chosen, in this order. `sport`: black 0.30, red 0.18, blue 0.18, white 0.12, grey 0.12, green 0.10. `cruiser`: black 0.52, red 0.14, blue 0.08, silver 0.08, white 0.06, green 0.06, cream 0.06. `small`: red 0.20, white 0.20, black 0.18, mint 0.14, yellow 0.10, blue 0.10, cream 0.08.

The year also sets the lamps and the wear. From 2016 a bike has a light-emitting headlamp and tail lamp, before that a bulb and reflector (chosen year). Wear is `min(1, (2026 − year) / 25)`, chosen. It drives scuffs and dull chrome.

### Stance

A parked bike leans 10° to the left on its side stand with the bars turned 35° to the left (both chosen). `moped`, `scooter-50` and `scooter-rugged` stand upright on a centre stand, with the rear tyre 5 mm above the ground. The stand foot and both tyres of the others touch the ground within 5 mm. Campus riders put a black disc of 90 mm under the side stand.

### Campus pads

|Pad|Centre x, z|Length×depth|Slots|Yaw of a nose-in bike|Regulars|
|---|---|---|---|---|---|
|`L`, Lot L east|−132.02, −521.21|6.02×4.49|4|0.460|3|
|`R`, Lot R|−410.01, −425.97|8.29×2.54|6|−1.111|3|
|`H`, Lot H south|94.01, 358.45|10.72×2.60|8|2.804|1|
|`Q`, west of East Campus 1|111.72, −636.76|16.42×3.73|12|1.246|4|
|`TJB`, Toby Jenkins building|−530.60, −961.56|7.44×4.66|5|−2.681|1|
|`N`, Lot N east|−118.61, −569.71|12.80×5.33|10|−1.139|3|
|`EC3`, west of East Campus 3|−29.24, −602.53|5.61×3.02|4|0.303|2|
|`ML`, Modern Languages cage|−98.36, 156.00|14.74×2.28|11|1.976|2|
|`DWE`, Douglas Wright building|200.30, 44.00|4.00×2.00|3|−3.142|1|
|`WLU`, Wilfrid Laurier|968.83, −659.31|7.29×7.44|4|0.513|2|

The outlines, as corners x/z in metres:

- `L` −135.71/−521.89, −130.32/−524.56, −128.33/−520.54, −133.72/−517.87
- `R` −410.71/−430.25, −407.03/−422.82, −409.31/−421.69, −412.99/−429.12
- `H` 89.39/355.45, 99.50/359.01, 98.63/361.46, 88.53/357.90
- `Q` 116.11/−643.94, 110.86/−628.38, 107.34/−629.57, 112.58/−645.13
- `TJB` −526.24/−961.15, −532.89/−957.81, −534.97/−961.94, −528.31/−965.32
- `N` −118.86/−576.64, −113.51/−565.01, −118.36/−562.79, −123.70/−574.41
- `EC3` −32.37/−603.13, −27.01/−604.80, −26.11/−601.93, −31.47/−600.25
- `ML` −100.70/149.00, −93.95/162.10, −96.00/163.00, −102.80/149.90
- `DWE` 198.30/43.00, 202.30/43.00, 202.30/45.00, 198.30/45.00
- `WLU` 970.27/−664.14, 963.71/−660.97, 967.43/−654.45, 973.92/−657.66

`ML` and `DWE` are read from the photograph, good to about 0.3 m. The rest are survey or map outlines.

The slots lie on the middle line along the first side, from corner 1 to corner 2, spaced 1.30 m (chosen). There are `floor((length − 1) / 1.3) + 1` of them, centred, and four at 1.60 m on `WLU`, which is mapped for four. A slot is refused when a wall, tree or parked car lies in it. None of the 67 is refused today.

The slab is concrete with a broom finish and one saw cut every 3 m. It is draped on the existing ground on a 0.5 m grid, 10 mm above it with a 10 mm edge. The height that people and wheels use does not change. No grass is drawn through it. At one short end stands the pad sign, 0.30 × 0.45 m on a post, bottom edge at 2.0 m: a white motorcycle symbol on blue, and "Permit required". `sign-face-generator` makes the face. Its `Content` type in `owners.ts` needs an entry for this item.

### Who is on a pad, and when

A regular has the key `pad/<pad>/<n>` with n from 1. Its slot is the n-th smallest `draw('pad/' + pad + '/slot-' + i, 'moto-slot')`. It stands backed in, yaw + π, when `moto-back` is below 0.30 (chosen).

- **Season.** The bike comes out on 1 April + floor(36 × `draw(key + '/' + year, 'moto-out')`) days, 1 April to 6 May. It is put away on 1 October + floor(46 × `draw(key + '/' + year, 'moto-in')`) days, 1 October to 15 November. Both are chosen.
- **Day.** In season it comes when `draw(key + '/' + date, 'moto-day')` is below 0.55 × w, with the date as `2026-06-16`. w is 1 on weekdays and 0.15 at weekends (chosen), times 0.2 in rain and 0.3 below 8 °C, and 0 with snow or ice on the road. A sky chosen by hand or by a pin has a fixed air temperature on every date: 9 °C for Rain, −3 °C for Snow, otherwise 19 °C (`src/weather.ts`).
- **Hours.** It arrives at 8:00 + floor(90 × `moto-arrive`) minutes and leaves at 16:00 + floor(120 × `moto-leave`) minutes. The weather is read once, at arrival or at the first load of the day, and a shower later does not remove the bike.

The 0.55 fits the photographs: 17 regulars on the seven surveyed slabs × 0.55 = 9.35, against 9 counted.

A bike appears or leaves only when its slot is outside the view widened by 2 m, or more than 150 m away. Otherwise the change waits. While the loading screen is up, that is before `document.body` has the class `ready` or while travel hides the map, everything is laid out at once. No rider is shown arriving before `motorcycle-riding` ships.

### At home and in storage

A driveway in `tools/city-driveways.json` has a motorcycle with the key `home/<driveway id>` when `draw(key, 'moto-home')` is below 0.04785. That is 1,595 household vehicles / 1,000 households × 0.030. The game never loads that file, and the map build in `tools/city-access.mjs` moves 229 of its 533 house ends and draws no driveway for 17 rows. So a script writes `homes.json` once, with key, place and yaw. It matches each row to the `driveway` line in `public/assets/campus.json` whose first point, the street end, lies within 0.05 m.

The bike stands 1.6 m before the last point of that line, `width / 2 − 0.55` m to the side given by turning the last segment's direction by 90° from (u, v) to (−v, u), with its front towards the house. If a wall is in the way there, it takes the other side. When the driveway is shorter than 3.2 m, use its middle.

- In season it stands there uncovered from 18:00 to 8:00 when `draw(key + '/' + date, 'moto-night')` is below 0.5, with the date on which the evening began. Otherwise it is out or in the garage.
- Out of season, `moto-store` decides: below 0.70 in the garage, below 0.90 outside at the same spot under a cover all day, otherwise away (chosen).
- An `off` dirt bike never stands uncovered on a driveway. When it is stored outside, it is under its cover all year.

No house garage has an interior today. A garage registers its free places with `offerStorage` and then receives the bikes of its household. One place can be used today, the empty double bay of the covered garage at the Waterloo Heights apartments, `garagePoint(−36.65 + 1.2 × (n − 1), 21.1)` for n from 1 to 4, yaw 2.888. The keys are `garage/155037254/<n>`. These four are covered out of season. In season they are uncovered, each cover lies folded, 0.40 × 0.30 × 0.10 m, against the wall in front of its place, and a bike is away from 8:00 to 18:00 when its `moto-day` draw passes the pad rule.

### Covers

There are three fitted covers: small for scooters and the moped, medium, and large for `tourer`, `cruiser-big` and `adventure`. Each is a cloth mesh in grey (0.6), black (0.3) or blue (0.1), drawn with `moto-cover`. It follows the body through one shape key per body, hangs to 0.15 m above the ground and has a strap under the middle. Outside, the hem moves by at most 15 mm with the wind.

**Lifting a cover.** The offer is "Lift cover", key E or the touch action, with the feet within 1.6 m of the hem and the usual aim test.

|Time after the press|What happens|
|---|---|
|0.00–0.35 s|The player reaches for the hem. Moving more than 0.6 m cancels and nothing changes|
|0.35 s|Contact. Both hands hold the hem|
|0.35–1.25 s|The cover slides off from front to back. If the player is hit, falls or moves more than 0.6 m, it drops back in 0.40 s|
|1.25 s|Commit. The bike is uncovered from now on|
|1.25–1.90 s|The cloth is folded and laid 0.5 m behind the rear tyre, or on the nearest free spot within 1.5 m|
|1.90 s|Free to move|

The provider's `begin` returns `'pending'`, then reports `contact`, `commit` and `finish` at 0.35, 1.25 and 1.90 s. A second press is refused while the first is pending. `interaction-arbitration` does not check an offer without a `policy` again after the press, so this item watches the distance. Holding or releasing the key changes nothing. "Put cover back" at the folded cloth runs the same times backwards. The change is stored and lasts until 04:00, when the owner covers the bike again out of view. Lifting a cover is not a crime.

### Riding gear

Five helmets, four jackets, gloves, boots and a vest, all fitted to the resident body:

|Rider of|Full face|Modular|Open face|Half|Off-road with goggles|
|---|---|---|---|---|---|
|`sport-600`, `sport-small`|0.92|0.06|0.02|0|0|
|`standard`, `classic`|0.62|0.15|0.18|0.05|0|
|`adventure`|0.35|0.45|0|0|0.20|
|`cruiser-big`, `cruiser-small`, `tourer`|0.18|0.17|0.25|0.40|0|
|`scooter-50`, `scooter-rugged`, `moped`|0.20|0.05|0.70|0.05|0|
|`dirt`|0|0|0|0|1|

Jackets: armoured leather or textile on the sport bikes, long textile on `adventure`, a leather jacket or vest on cruisers, ordinary clothes on scooters. All weights are chosen. The draws are `moto-shell`, `moto-jacket`, `moto-visor` and `moto-turban`. A helmet shell is 0.26 m wide, 0.35 m long and 0.27 m high for the full face. It sits 2 to 6 mm off the head, covers the ears, and has a chin strap. Everyone on a moving bike wears one. The exception is a Sikh rider with a turban, 1% of generated riders (chosen). No resident record has a turban today. The visor is clear at night and dark in one of three by day.

A rider whose bike has no helmet locked to it carries the helmet by its strap in the left hand after parking. `held-props-and-grips` gets a grip for it: 1.5 kg, one hand.

### Riders in traffic

The driver `driver/<id>`, with the `id` that `Traffic` counts from 0 in each session, rides a motorcycle when `draw(key, 'moto-ride')` is below 0.012 × m, where m is the product of the month factor (January to December 0, 0, 0, 0.35, 0.7, 0.95, 1, 1, 0.8, 0.45, 0.1, 0), 0.2 in rain, 0.5 while the sun is below the horizon, 0.3 below 8 °C and 0 on snow or ice. That is the rule of `traffic-population-mix`. The body comes from `resolve(key, 'road')`. It stays a motorcycle until it leaves the map. `Traffic` creates 535 drivers in its constructor, before any feature starts, so the draw is also made for all of these when this item starts.

- `scooter-50` and `scooter-rugged` are limited to 60 km/h and `moped` to 45 km/h (chosen, below the legal 70 and 50). In a lane whose `line.speed` is above 60 km/h they are redrawn as `cruiser-small`. The fastest lane today has 52 km/h.
- The rider keeps the lane centre and the spacing of the car whose place it takes, any of the four car bodies. For a `standard` the gap ahead therefore looks 1.11 to 1.38 m longer, for example (4.736 − 2.065) / 2 = 1.34 m.
- **Lean.** `lean = atan(v² × curvature / 9.81)`, eased with a time constant of 0.20 s and limited to 0.70 rad. Curvature is the change of heading in a frame divided by the distance, and 0 below 1 m/s. Lane speeds hold 3.04 m/s² for a driver of `ratio` 1, a lean of atan(3.04 / 9.81) = 0.300 rad. Faster drivers, turns and short map segments ask for more: in a Node run of 300 s with 535 cars the largest eased lean was 0.375 rad, 21°. The bike rolls about the line between its tyre contacts. The rider's head stays within 0.10 rad of level.
- **Pitch.** 0.6° of dive per m/s² of braking, at most 3°, and 0.4° of squat per m/s² of acceleration.
- **Bars.** Steering angle is `atan(wheelbase × curvature / cos(lean))`.
- **Wheels.** Each wheel turns by distance / its own radius. `Driver.wheel` uses the car's radius.
- **Stopping.** Below 0.8 m/s the left foot goes down in 0.35 s and the bike leans 2° to the left. Above 1.4 m/s it comes up in 0.40 s. If the bike moves off early, the foot turns back from where it is. A stop longer than 8 s puts both feet down.
- **Lamps.** The headlamp is on day and night (chosen), with one tail and brake lamp and the car's turn signals.
- **Posture.** The torso leans forward by 45° on `sport-600`, 30° on `sport-small`, 18° on `standard`, 12° on `dirt`, 10° on `classic`, 8° on `adventure`, 3° on scooters and the moped, 2° on `tourer`, and backward by 5° on the two cruisers (chosen). Hands, seat and feet reach their sockets within 15 mm.

### Hitting a bike

- **On foot.** A parked bike blocks the player with a capsule along the wheelbase, radius 0.30 m and height 1.15 m. Between two bikes 1.30 m apart there remain 1.30 − 0.60 = 0.70 m for a body 0.60 m wide.
- **With a vehicle.** Under 1.5 m/s (chosen) the bike holds and the vehicle stops. From 1.5 m/s the bike becomes a loose body with its own mass, a centre of mass 0.50 m above the ground, friction 0.6 and no bounce. The change must come before the contact, because a car that meets a static wall stops within that solve. So in `beforeStep` this item looks 0.25 s ahead (chosen) of each moving body. A bike that will be met at 1.5 m/s or more loses its static capsule and gets a registered body in mode `sleeping`, as `cars.ts` does for parked cars. An untouched body turns back after 1 s. When it has been slower than 0.05 m/s for 1.0 s, it becomes solid where it lies. A falling bike can push a neighbour at 1.5 m/s or more, which then falls too. A covered bike keeps its cover on.
- **Walls and drops.** The loose body collides with walls, posts, curbs and parked cars, and falls off ledges. The solver has no water, so a bike whose centre is under a water surface is removed until the owner's recovery.
- **Recovery.** A fallen bike stays down until 04:00, then stands in its slot again once nobody is looking.
- **A moving rider** is a narrow box that stops the car. `cars.ts` stuns only drivers it owns, and not a rider. So this item listens to `impact`, takes the rider within 1.5 m of the contact point and, when `closing` is above 0.75 m/s, sets `stunned` to min(1.6, closing × 0.12) s as for a car.

### Figures for other items

|Body|Power, kW|Top speed, km/h|Tank, L|L/100 km|Head angle|Trail, mm|Lean limit|New price|
|---|---|---|---|---|---|---|---|---|
|`cruiser-big`|60|175|18.0|5.6|30.0°|145|31°|$21,500|
|`tourer`|75|180|22.7|6.0|26.0°|170|32°|$33,000|
|`cruiser-small`|34|155|11.2|3.7|28.0°|110|35°|$8,300|
|`standard`|54|205|14.0|4.2|24.8°|90|47°|$10,300|
|`classic`|50|190|16.0|5.5|28.0°|105|42°|not sold new|
|`sport-600`|87|255|17.0|6.6|24.0°|97|52°|$15,500|
|`sport-small`|35|190|14.0|3.9|24.5°|92|48°|$7,600|
|`adventure`|52|195|20.0|4.4|26.0°|110|43°|$11,000|
|`dirt`|17|120|7.5|3.6|27.0°|115|50°|$6,900|
|`scooter-50`|2.3|60|7.0|2.5|27.0°|80|40°|$5,900|
|`scooter-rugged`|3.2|60|5.0|2.2|27.0°|80|38°|$3,900|
|`moped`|1.2|45|3.5|2.0|27.0°|80|35°|not sold new|

All are chosen, except the power of the small cruiser, which is sourced, and its 11.2 L tank, which the present motorcycle has. Used price is `new × 0.88^age`, at least $900. A `classic` or `moped` is $2,400 or $1,100. The plaza motorcycle stays at $5,500.

## States and edge cases

- **Files still loading.** Setup waits at most 2.0 s (chosen) for the bodies of bikes within 150 m of the player and then goes on. It never throws for a file, because a throw in `setup` keeps the whole game from starting. A bike whose body comes later follows the rule for appearing. A driver whose body is not ready drives as the car it would have been, for its whole life. The plaza motorcycle keeps its old drawing. A request that fails or takes longer than 8 s logs one fault, is tried again after 30 s and after 120 s, and then not again in this session.
- **One bad body.** Its keys show nothing. The other eleven appear.
- **The date jumps** by sleep, a pin or a load. Bikes in view stay until the player looks away, except under a loading screen.
- **A slot is taken** by a car or prop. The bike is not placed and one fault names the key. No place is refused today. At the homes `220492107`, `243697020` and `554696333` a wall puts the bike on the other side.
- **Something in the way.** A regular whose slot is taken at arrival does not come that day. No bike appears while a person is within 1.5 m of its place.
- **A page unloads.** Its bikes are released. Fallen bikes and removed covers are remembered.
- **Cover and fall together.** If a bike is hit during a lift, the lift is cancelled and the cover stays on.
- **Rain and snow.** `surface-weather-layer` wets bikes and lays snow on outdoor covers.
- **Small riders.** The foot reaches the ground by leaning the bike up to 4° more. A rider shorter than 1.55 m is not put on `dirt`, `sport-600` or `adventure`.
- **Reduced motion.** The flutter of covers is switched off.
- **This item stops or throws in `update`.** The host releases it: pads, homes and garage are emptied, drivers become the cars they would have been when out of view, and `Cycles` draws its old motorcycle. A restart binds everything again from the date.

## Interfaces

Code and tests go in `src/things/motorcycles-and-scooters/`, with `thing.ts` as the entry. Blender scripts and test runners go in `tools/things/motorcycles-and-scooters/`. Exports go in `public/assets/things/motorcycles-and-scooters/<body>/`, `/gear/` and `/covers/`, as `asset-pipeline` manifests. Bikes use its budget class `body`, as `prop` ends at 8,000 triangles. Manifest bounds cover all options, so this item's own test measures option 0. `public/cycles.glb` and `tools/cycle-models.py` are not changed.

### Provided

- `rows()` and `row(body)`: sizes, tyre radii, mass, centre of mass, figures, options, sockets and joints. `resolve(key, place)` and `config(key)`: `{body, trim, year, paint, option, helmet, wear, revision: 1}`. Both are pure. `allowed(config, place)` returns true or a reason, and every way to place a bike except `force` asks it.
- `inSeason(key, date)`, `present(key, instant, weather)` and `rideChance(instant, weather)`, also pure. `traffic-population-mix` later replaces `rideChance` with its own class draw.
- `pads()`: outline, slots, taken slots and sign of each pad. `parked-vehicles` may call `reserve(pad, slot, owner)` and gets a release function or a reason.
- `offerStorage({id, household, places: [{x, y, z, yaw, length, width, height}], indoor, visible})` for `detached-garages`, `garage-and-workshop-interiors`, `underground-residential-garages` and `parking-structures`. A place smaller than the bike plus 0.20 m on each side is refused with a reason. It returns a remover.
- `mount(body)`: grips, throttle, levers, seats, pegs or floorboards, foot brake, gear lever, stand pivot, fuel cap, ignition, helmet hook, exhaust outlets, plate, lamps, luggage points.
- `take(key)` and `giveBack(key, pose)`: hands a parked bike to another owner such as `motorcycle-riding`, and removes its collision. A second `take` is refused.
- `gear(personKey, body)` and `wear(actor, set)`, which returns a remover and, while a helmet is on, sends `{covers: ['crown', 'ears', 'back']}` to `hair-and-facial-hair`.
- Events `placed`, `left`, `fell`, `stood`, `cover-removed` and `cover-replaced`, with key, pose and instant. A listener that throws is logged and skipped.

### Used

**Built today**, checked in `src/things`. List in `requires` and read with `ctx.get`: `game-clock`, `environment-state` for rain, temperature, snow and ice, `world-streaming` (`register`), `level-of-detail` (`registerPart`, `prepareViews`), `physics-and-ragdoll` (`registerBody`, `on`, `beforeStep`, `sweep`), `player-activity-state`, `interaction-arbitration` (`register`), `held-props-and-grips`, `character-animation`, `material-library`, `sign-face-generator`, `wind-field`, `resident-model` and `localized-text-system`. `asset-pipeline` and `performance-budget` return no service. Import their functions (`readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor` and `registerCost`), and `receiver` from `night-light-rendering/material.ts`. Every visible text gets a row in `localized-text-system/messages.ts`.

**Not built today:** every other item named in this spec. Never list one in `requires`: a missing feature there stops the game from starting. Until its item ships:

- No `vehicle-catalogue`: the tables above are used. Later register twelve rows with segment `motorcycle` and theft appeal 0.35, or 0.60 for `sport-600` and `scooter-50` (chosen).
- No `vehicle-framework`: the adapter below. Later call `define` for each body, without doors and with a saddle passage.
- No `ontario-licence-plates`: a blank white plate, 178 × 102 mm as in that spec, tilted 0.34 rad, at the socket `plate`. `classic` keeps today's 182 × 100 mm.
- No `clothing-layer-system`: jackets are separate skinned meshes over the resident's top, whose covered triangles are hidden.
- No `vehicle-audio`: rows carry `sound` (`single`, `twin`, `v-twin`, `four`, `scooter`, `two-stroke`). A rider uses the present motor sound of traffic.

### Existing code

- `src/cycles.ts`: this item hides the drawn meshes under `moto`, except everything under `motoGuest`, which is the passenger, and attaches a `classic` in blue, option 0, 1985. `Cycles` keeps its routes, speed, fuel, price, passenger, stand logic and the save `d.cycles`. Every named node under `moto` stays, among them `Plate`, `Muffler`, the pegs and `RiderPalm`, and the new parts follow `motoFront`, `motoRear` and `motoStand`. The new lamps copy the glow of `motoLight` and `motoBrake` each frame. `IgnitionKey`, `Nozzle`, `Waiting` and `WaitingHelmet` are separate roots and stay visible.
- The new shape must meet today's places: hip bone (0, 0.79, 0.22), which is 0.10 m above the seat surface at 0.690, hands (±0.365, 1.06, −0.255), pegs (±0.248, 0.345, 0.064), key (0.397, 1.096, −0.255) and fuel cap (0, 1.023, −0.16). Today `draw` turns only the wheel, by up to 0.52 rad, and the hands are fixed. With the new body the whole front end turns with `motoFront`, limited to 0.17 rad, and `Cycles.player` turns both hand targets about the steering axis by the same angle. `PlayerHelmet` on the head bone gets the full-face mesh. Its parked collision stays, radius 0.405, and this bike does not fall over.
- `src/traffic.ts`: `Driver` gets one optional field `moto`. `Traffic.residentSpawn` belongs to `resident-model`, which also clears it, so add a second callback `vehicleSpawn` beside it in `spawn` and in `transfer`. This item reaches `Traffic` through `worlds.get(ctx.people)` of `resident-model/bodies.ts`, because `ctx.city` has no `traffic`. `spawn` draws body 0 to 3 from the random sequence. That body stays, so lane choice, spacing, junctions and the sequence do not change. `destination` limits `desired` to the speed cap. In `refreshVehicles`, a rider samples the ground at half its wheelbase in place of 1.362 m, with a half length of `wheelbase / 2 + 0.33`, a half width of 0.30 and a height of 1.45.
- `src/things/physics-and-ragdoll/cars.ts`: `route` returns false at once for a driver with `moto`. `Traffic` then moves it.
- `src/motors.ts`: `drive` draws no car body for a driver with `moto`, but still calls `beams.vehicle` for it in either of its two loops.
- `src/cabins.ts`: `update` seats a resident in each of the ten nearest drivers within 32 m. It must skip a driver with `moto`, or a second person sits in the bike. The rider is that same resident, city number 800000 + id. `eligibleDoors` skips it too. `src/connections.ts` names only parked cars and needs no change.
- `src/things/perception/population.ts` places every driver at a car's seat and `perception/cabins.ts` puts car panels around it. Give riders their own height and no panels.
- `src/road-contact.ts`: `overlap` receives the narrow sizes for a driver with `moto`.
- `src/things/night-light-rendering/vehicles.ts`: `Sockets.road` makes two heads and two tails. Its `override` gives heads only, so add a layout with one head, one tail and the turn signals.
- `src/things/surface-weather-layer/vehicles.ts`: `fleets` holds one `Motors` for the ground, read by `render.ts` there and by `ambient-light-and-occlusion/thing.ts`. Make it a list and add this item's batches with the same fields.
- Use the `motorcycle` icon of `src/things/map-icon-set/catalogue.ts` for the ten pads.
- `src/main.ts`: add `walk.motorcycles`. This item calls `receiver(gfx.air, material, 'motor')` for its own materials. `presentDetail` chooses levels only once the Arts furniture is loaded, so call the selection for this item's parts without that condition.
- `npm test` runs only `tests/*.test.mjs` and must pass, with `traffic`, `traffic-clock`, `streets`, `city-life`, `free-roam` and `world-streaming`. Run these by hand: `cars.test.mjs` in `physics-and-ragdoll`, `catalogue.test.mjs` in `tools/things/asset-pipeline`, and `tests/cycle-geometry.mjs`, `cycle-contact.mjs` and `cycle-ride.mjs`, the last with a build in `dist`.

### Saving

Nothing is stored for an ordinary bike. Through the feature's own `save()` it stores at most 64 entries `{key, kind, until, pose}` for removed covers and fallen bikes, and at most 32 `{key, config}` for bikes the player owns. When the first list is full, the oldest entry goes. Entries past their `until` are dropped on load. `accepts()` can only take or drop the whole record, so it checks only that both lists exist, and `setup` drops an entry with an unknown body or a non-finite number alone. Riders are not saved.

### QA control

`walk.motorcycles` exists only with `?qa` on localhost. Milestone 1 delivers:

- `still(on)`: empties `cars`, `visible` and the private `away` of `walk.traffic` and `selected` of `walk.crowd`, hides `walk.crowd.group`, and replaces both `tick` functions with empty ones.
- `force(key, {body, trim, year, paint, option, cover, slot})` and `clear()`. A forced bike appears at once, also in view. Without `slot` it stands in its own slot.
- `ready()`: resolves when all files in use have loaded, and then lays out every bike for the present instant as under a loading screen, also in view.
- `config(key)`, `list()` (key, pose, level, state), `stats()` (counts by level, calls, triangles, bytes), `level(key, 'auto' | 0 | 1 | 2)`, and `view([x, y, z], [target], fov)`, which renders one frame and restores the camera.

Milestone 7 adds `pads(date, sky)`, which returns the expected keys. Milestone 8 adds `rider(key, {body, helmet, jacket, turban, pose})`, which seats a still rider at a pose. Milestone 9 adds `road({lane, s, speed, body})`. It puts one rider with `ratio` 1 there, gives `Traffic.tick` back and sets `entering` of every lane to Infinity, so that no other car arrives. With speed 0 it holds the rider with `stunned`. `trace()` records lean, steering, foot and wheel angle for each tick. Milestone 11 adds `hit(key, {speed, from})`. It registers an `awake` body of 1,300 kg, 1.8 m wide, 0.5 m long and 0.6 m high, 0.5 m from the bike with that speed, and removes it 0.10 s after contact. Milestone 12 adds `delay(body, seconds)` and `reject(body)`, which act from the next page load. `registerCapture('motorcycles-and-scooters', adapter)` offers the same fixtures.

## Coverage

I ran the rules in Node against the current map data.

**Pads.** 67 slots, 22 regulars: `sport-small` 5, `cruiser-small` 5, `standard` 3, `classic` 3, `sport-600` 2, and one each of `adventure`, `cruiser-big`, `scooter-50` and `scooter-rugged`.

|Date, clear sky, noon|On pads|
|---|---|
|Tuesday 20 January 2026|none|
|Wednesday 15 April 2026|`L/2`, `Q/2`, `EC3/1`, `ML/1`, `WLU/1`|
|Tuesday 16 June 2026|`L/2`, `L/3`, `R/1`, `R/2`, `H/1`, `Q/2`, `Q/3`, `EC3/2`, `ML/1`, `ML/2`, `WLU/2`|
|the same in rain|`L/3`, `R/1`, `Q/3`|
|Saturday 20 June 2026|`ML/1`|
|Tuesday 14 July 2026|`L/2`, `L/3`, `Q/2`, `TJB/1`, `N/1`, `N/2`, `N/3`, `ML/1`, `DWE/1`, `WLU/1`|
|Tuesday 20 October 2026|`L/3`, `R/2`, `Q/3`, `Q/4`, `EC3/1`, `EC3/2`|
|Tuesday 17 November 2026|none|

**Not built as pads.** The map symbols near Village 1, Physical Activities and at (469.52, −57.99) fall on shrubs, asphalt and a roof.

**Homes.** 21 of the 533 mapped driveways have a motorcycle: 13 stored in the garage, 5 outside and 3 away. All 21 are drawn on the map. The five outside are `243697020`, `256256751`, `554696336`, `766794176` and `1182623683`. On 16 June 2026 at 21:00 six stand uncovered: `219960311`, `220492107`, `554696336`, `555301846`, `766794188` and `1180362737`.

**Traffic.** Of `driver/0` to `driver/2999`, 40 ride in July and August, against 3,000 × 0.012 = 36 expected, 38 in June, 34 in September, 30 in May, 17 in April and October, 7 in November and none from December to March. In July rain it is 10. Of the first 535 drivers 9 ride in July.

**Kitchener.** All data above lies in Waterloo, the only city with pages today. The rules use keys and dates only. When a Kitchener page exists, build the mapped motorcycle area there, OpenStreetMap way 520905467 near (11277.8, 8725.5), as a pad with one regular.

## Art direction

**Look.** The engine is real shape: cylinders with fins, cases, carburettor or throttle bodies, pipes with a heat tint near the head, chain and sprockets, hoses and cables that end in something. Seats have a seam. Tyres have 4 to 6 mm of tread.

**Build.** One Blender 5.3.1 script per body group and shared libraries for wheels, engines, controls and lamps. Rigid parts carry a part number in the vertices: frame, front end, front wheel, rear wheel, stand and each option. One draw then shows the whole bike.

**Textures.** One set of three 512 × 512 maps for all bodies, gear and covers: small casting detail, tyre tread, seat grain, stitching and cloth weave. Uncompressed with mip levels that is 3 × 1.398 = 4.19 MB. The only loader for compressed textures, in `material-library`, reads just its own two files. Paint, chrome, rubber and glass use the families of `material-library`.

|Level|Triangles per bike|Draws per bike|Largest shape error|Planned distance|
|---|---|---|---|---|
|L0|14,000|2|0|to 23 m|
|L1|5,000|2|6 mm|to 94 m|
|L2|1,400|shared batch|25 mm|to 274 m|

These are ceilings. At 23 m, in a 56° view 600 pixels high, one pixel covers 2 × 23 × tan 28° / 600 = 0.041 m, so 6 mm is 0.15 pixel, and so is 25 mm at 94 m. Spokes thinner than half a pixel become a shaded disc. `level-of-detail` has the last word, and chooses by projected size and each level's `proof`, not by distance: a level that differs from full detail by more than 1 of 255 in any channel, or covers other pixels, is not used. Parts with the same `batch` name all go to L0 when their levels differ, so give each bike its own name. Parked bikes are drawn to 206 m like parked cars, and moving ones to 274 m.

A helmet has at most 1,600 triangles and a whole gear set 2,000 at L0 and 700 at L1. A cover has at most 3,000. Beyond 94 m a rider and bike are one L2 mesh of at most 2,300 triangles.

**Batches.** L0 and L1 use one opaque and one glass batch per body. All L2 meshes share one index list, so every distant bike and all shadows draw in one opaque, one glass and one shadow batch. Slabs and signs share one batch, covers another.

**Worst view.** On 22 June 2026 17 regulars are present, the most on any day of that summer.

- From pad `Q`: its four bikes at L0 and the one of `EC3` at L2. Calls 4 × 2 + 2 for L2 + 1 for shadows + 1 for slabs = 12. Triangles 4 × 14,000 + 1,400 + 4 × 1,400 for shadows within 136 m + 2,000 = 65,000.
- From pad `L`: three at L0, two of pad `N` at L1 and `EC3` at L2. Calls 3 × 2 + 2 × 2 + 2 + 1 + 1 = 14. Triangles 42,000 + 10,000 + 1,400 + 6 × 1,400 + 2,000 = 63,800.
- One passing rider adds 3 calls and 14,000 + 1,400 + 2,000 = 17,400 triangles: at most 17 calls and 82,400 triangles.
- Limits: 24 calls and 100,000 triangles for the laptop case, inside the 32 and 100,000 a new item starts with. For the phone case 20 and 95,000, above the starting 16 and 50,000, so it needs a new ledger version. Otherwise the phone loads its own L0 of at most 7,500 triangles, 5 × 7,500 + 12,400 = 49,900 with a rider, and draws glass in the opaque batch.
- Frame time at most 0.5 ms p95 for the laptop case and 1.0 ms for the phone case, half of what a new item may use. Chosen, not timed.

**Memory**, computed and not measured, with 32 bytes per vertex and 2 per index: L0 with 8,800 vertices is 365,600 bytes, L1 with 2,900 122,800, L2 with 900 37,200. Twelve bodies are 6.31 MB, covers and gear 0.43 MB, maps 4.19 MB, together 10.93 MB of the 16.78 MB a new item may use on a phone.

## Milestones

```json
[
  {"title": "First bike: the naked standard on the Lot L pad", "goal": "Build the standard body with sockets, joints, options and three levels from a Blender script, show it on a slab with its sign at Lot L, block walkers, and add walk.motorcycles."},
  {"title": "The plaza motorcycle becomes a 1980s standard", "goal": "Draw the classic body in place of the old motorcycle at University Plaza while Cycles keeps its price, routes, fuel, passenger, contact points and saves."},
  {"title": "Two sport bikes", "goal": "Build sport-600 and sport-small with cowls, screens, paints and all levels."},
  {"title": "Two cruisers and a touring bike", "goal": "Build cruiser-big, cruiser-small and tourer with their options, paints and all levels."},
  {"title": "Adventure tourer and dirt bike", "goal": "Build adventure with its cases and dirt in road and off trim, with all levels."},
  {"title": "Scooters and the pedal moped", "goal": "Build scooter-50, scooter-rugged and moped with centre stands, paints and all levels, so that all twelve bodies exist."},
  {"title": "Ten campus pads and their regulars by season", "goal": "Lay all ten slabs, resolve the 22 regular bikes and show each one by season, weekday, weather and hour, without a visible change."},
  {"title": "Helmets and riding gear", "goal": "Fit five helmets, four jackets, gloves, boots and the turban exception to seated riders on all bodies, with hair, locked and carried helmets handled."},
  {"title": "Riders in traffic", "goal": "Turn the right share of drivers into riders by month and weather, with lean, steering, foot down, one headlamp, narrow collision and speed caps, and leave car traffic unchanged."},
  {"title": "Homes, winter storage and covers", "goal": "Write homes.json, place bikes on driveways and in the Waterloo Heights garage, covered in winter, let the player lift and replace a cover, and accept places from garage items."},
  {"title": "Knocked over and picked up", "goal": "Let vehicles knock parked bikes down as solid bodies that slide, stop, block and push each other, and let their owners stand them up at 04:00 out of view."},
  {"title": "Detail, cost, saves, failures and both cities", "goal": "Choose levels without a visible difference, stay inside the cost limits, recover from slow or broken files, keep saves, and prove the rules on Kitchener data."}
]
```

## Acceptance checks

**Setup.** Nothing under `walk.motorcycles` exists today: each milestone delivers the calls its checks use, as listed under QA control. Every check opens a local build with `?qa` at 960 × 600, with the camera's 56° vertical field of view and a fresh save, unless it says otherwise. The time is Tuesday 16 June 2026, 12:00 in Toronto, unless named, set with the existing `walk.clockQA.pin(Date.parse('2026-06-16T12:00:00-04:00'), 'Clear')`. A pin stops the clock and is lost on a reload, so pin again after each one. Then call `walk.motorcycles.still(true)`, `await walk.go(x, z, yaw, pitch)` and `await ready()`, and let the page run on, because features do not update inside `go`. Player poses show the ordinary following camera. Fixed cameras use `walk.motorcycles.view` with a field of view of 50°.

I traced each pose in Node, and rendered nothing. Each player pose is on free ground with the full 4.85 m camera arm, and each fixed camera has a free line to its target.

|Name|Pose|Subject|
|---|---|---|
|PAD|`go(−129.075, −517.984, 0.436, 0.10)`, ground 6.934|slots 3 and 4 of pad `L`, 4.2 m away|
|PADWIDE|camera (−125.656, 11.558, −514.846) to (−132.02, 7.558, −521.21)|all of pad `L`|
|SHOP|`go(274.691, −252.393, 0.175, 0.10)`, ground 7.373|the plaza motorcycle at (273.996, −256.332), 4.0 m away|
|SHOPWIDE|camera (273.996, 12.157, −247.332) to (273.996, 8.157, −256.332)|the same|
|LONG|`go(114.079, −629.661, 1.222, 0.10)`, ground 7.483|slots 10 to 12 of pad `Q`|
|LONGWIDE|camera (120.912, 12.047, −627.568) to (111.72, 8.047, −636.76)|all of pad `Q`|
|CAGE|`go(−96.536, 150.843, 2.007, 0.10)`, ground 1.450|slot 3 of pad `ML`|
|ROAD|`go(195.923, 1258.799, −1.4040, 0.10)`, ground 3.855|left of a rider that `road({lane: 11, s: 203, speed: 0})` puts at (197.74, 1258.17)|
|ROADWIDE|camera (204.104, 8.53, 1251.806) to (197.74, 4.53, 1258.17)|the same|
|HOME|`go(−387.865, 1013.308, 0, 0.10)`, ground 3.493|the place of `home/554696336` at (−387.865, 1009.308)|
|HOMEWIDE|camera (−387.865, 8.073, 1018.308) to (−387.865, 4.073, 1009.308)|the same|
|BAY|`go(645.156, 915.075, 2.609, 0.10)`, ground 0.870|the four places in the garage|
|BAYWIDE|camera (647.587, 2.90, 914.466) to (642.839, 1.40, 919.226)|the same|

1. **Milestone 1, player view.** PAD, with `force('pad/L/3', {body: 'standard', year: 2022, paint: 'red', option: 0})`. A red naked bike stands in slot 3 at (−131.438, −521.504). It leans 10° ± 0.5° and its bars are turned 35° ± 1°, both to the left. Both tyres and the stand foot touch the slab within 5 mm. Engine, chain, discs, levers and cables are separate shapes, without lettering.
2. **Milestone 1, wide view.** PADWIDE with the same bike. The concrete slab covers the four corners of the table within 0.05 m, its top is 5 to 15 mm above the ground everywhere, and the sign stands at a short end. The asset check reports at most 14,000, 5,000 and 1,400 triangles, no zero-area face, length 2.065, width 0.780 and wheelbase 1.395 m within 2 mm, and every socket and joint.
3. **Milestone 1, edge case.** `force` a `standard` on `pad/L/2` and `pad/L/3`, which stand in slots 4 and 3. From `go(−132.010, −524.123, −2.682, 0.10)` hold W: the player walks between them to (−129.702, −519.463), because 1.30 − 2 × 0.30 = 0.70 m is wider than the body's 0.60 m. Walk straight into a bike: the player stops 0.60 m ± 0.02 m from its middle line, and the bike does not move.
4. **Milestone 2, player view.** SHOP. The motorcycle is blue, with a round headlamp, two clocks, spoked wheels and two rear shocks. Nothing of the old drawing shows. At (274.344, −254.362), 2.0 m away, the panel opens, whose reach is 2.45 m, and offers the motorcycle for $5,500.
5. **Milestone 2, wide view.** SHOPWIDE. Position and yaw equal those of the build before this item within 1 mm and 0.001 rad. Its wheelbase is 1.490 m, and the blank plate is at the node `Plate`.
6. **Milestone 2, edge case.** Load a save with the key `plaza-motorcycle`, two helmets, the licence, `fuel` 1.2 of 11.2 L, `leg` 1 and `guest` 1. A passenger is never saved. Ride 60 m alone: fuel falls by 60 × 0.04 mL = 2.4 mL. Stop and press R: as today, the bike returns to its bay and the rider gets off. Pick up the waiting passenger with F and ride 60 m: 60 × 0.046 mL = 2.76 mL. The passenger stays visible, and on both rides hands, hips and boots are within 15 mm of the bars, seat and pegs, also in the bends. Then block the `classic` file with a Playwright route and reload: the old drawing rides the same. `cycle-geometry`, `cycle-contact` and `cycle-ride` pass.
7. **Milestone 3, player view.** PAD with `pad/L/3` forced to `sport-600` and `pad/L/2` to `sport-small`, both green, option 0. The bars of the first are below the tank top, and those of the second above it. The first's rear seat is 0.12 m above its front seat.
8. **Milestone 3, wide view.** PADWIDE with the same bikes at options 0, 1, 2 and 3 in turn. Option 1 changes only the screen, option 2 only the rear seat, option 3 both. No part of another option is visible, not even in the shadow.
9. **Milestone 3, edge case.** In Node, `driver/0` to `driver/9999` as `road` give 1,107 `sport-600`, 673 `sport-small`, 2,385 `cruiser-big` and 9 `moped`. Every `sport-600` has a year from 2006 to 2020.
10. **Milestone 4, player view.** PAD with `pad/L/3` forced to `cruiser-small`, white, 2021, option 4, which is its own configuration. It has a backrest and nothing else. Then `tourer` in black: both side cases and the fairing are closed solids.
11. **Milestone 4, wide view.** PADWIDE with `cruiser-big`, `cruiser-small` and `tourer` forced to slots 2, 3 and 4. Lengths are 2.340, 2.205 and 2.410 m within 2 mm. The widest pair leaves 1.30 − (0.930 + 0.810) / 2 = 0.43 m between the bars.
12. **Milestone 4, edge case.** Turn the bars of each through their full range in the asset rig. The tourer's fork fairing, bags and screen clear the tank by at least 10 mm at both ends.
13. **Milestone 5, player view.** PAD with `pad/L/3` forced to `adventure`, grey, option 5, and `pad/L/2` to `dirt`, `off`. The first has three cases and a tall screen (5 = 2 + 3 × 1), the second no lamps, mirrors or plate.
14. **Milestone 5, wide view.** PADWIDE. The adventure bike is 1.405 m high within 5 mm with its tall screen, and the front fender of the dirt bike is 0.18 m ± 0.01 m above the tyre. At L0 the ground is visible between the spokes.
15. **Milestone 5, edge case.** Ask `resolve` for `driver/0` to `driver/9999` as `campus` and as `road`. No result has trim `off`. The `road` run has 306 `dirt`, the `campus` run 200. `allowed` with an `off` `dirt` and the place `campus` returns a reason.
16. **Milestone 6, player view.** PAD with `pad/L/2` forced to its own configuration, a black `scooter-50` of 2008 with a top case. It stands upright on a centre stand, the rear tyre 5 mm ± 2 mm clear of the slab.
17. **Milestone 6, wide view.** LONGWIDE with all twelve bodies in black forced to slots 1 to 12 of pad `Q` with the keys `pad/Q/1` to `pad/Q/12`. A person who has read the list of silhouettes names at least 11 of 12.
18. **Milestone 6, edge case.** PAD with `scooter-50` in all four option sets, then `scooter-rugged` with option 1. Top case and screen appear independently, and the crate shows its open grid.
19. **Milestone 7, player view.** PAD without `force`. A black scooter with a top case is in slot 4 at (−130.273, −522.081) and a white small cruiser with a backrest in slot 3. Slots 1 and 2 are empty: `L/1` drew 1.000 for the day, above 0.55, while `L/2` drew 0.275 and `L/3` 0.008. At CAGE a green `sport-small` with a tall screen stands backed in, with a helmet locked to it.
20. **Milestone 7, wide view.** LONGWIDE at noon on 16 June, then 22 June, then 20 January 2026. There are 2, 4 and 0 bikes. `list()` gives exactly the keys of the eight rows in Coverage. In Node, the 88 weekdays from June to September 2026 have a mean of 11.86 and a maximum of 17.
21. **Milestone 7, edge case.** Pin 22 June 2026 at 8:44 at PAD and look at slot 1. `L/1` arrives at 9:14, `L/2` at 8:36 and `L/3` at 8:39, so two bikes are there. Pin 9:15 while looking at the slot, without `ready()`: nothing appears. Turn 180° for 1.0 s and back: the blue `standard` is there. Pin 10:00 with Rain: all three stay. Reload and pin noon with Rain: each bike comes only if its draw is below 0.11, so only `N/1` and `EC3/1` are out.
22. **Milestone 8, player view.** ROAD, `rider` at (197.743, 1258.168), yaw 0.167, on a `sport-small` with the full-face helmet and armoured jacket. The helmet covers the ears, the strap is closed, no hair passes through the shell, and hands, seat and boots are within 15 mm of their sockets.
23. **Milestone 8, wide view.** ROADWIDE with each of the twelve bodies and its most common helmet. Torso angles match the posture list within 3°. In Node, `gear` with a cruiser for `driver/0` to `driver/9999` gives 40.0 ± 0.1% half helmets.
24. **Milestone 8, edge case.** `rider` with `turban: true`: a turban, no helmet, no clipping. Then the longest hair and the largest head of the resident set with each helmet: nothing passes through, and the hair returns afterwards. `pad/R/1` has a helmet locked to it at `go(−412.193, −421.368, −1.134, 0.10)`, and `pad/R/2` has none.
25. **Milestone 9, player view.** ROAD with `road({lane: 11, s: 203, speed: 0, body: 'standard'})`. The rider holds the bike at 2° ± 0.3° to the left with the left boot flat on the asphalt within 10 mm. After 8 s both feet are down. No car prompt appears, and no second person sits in the bike.
26. **Milestone 9, wide view.** ROADWIDE with `road({lane: 11, s: 170, speed: 8, body: 'standard'})`. At 8 m/s the front wheel turns at 8 / 0.300 = 26.7 rad/s and the rear at 8 / 0.315 = 25.4, and in the same ratio while it speeds up to 12.4 m/s, within 2%. Then `road({lane: 7, s: 350, speed: 8, body: 'standard'})` on Hagey Boulevard: `trace()` shows a lean of atan(v² × curvature / 9.81) within 0.02 rad after easing, towards the inside, 0.33 ± 0.03 rad at about s 389 and then 0.31 the other way. The headlamp is lit at noon, and one beam lights the road at 22:30.
27. **Milestone 9, edge case.** In Node, `driver/0` to `driver/2999` give 40 riders in July, 17 in October, 0 in January and 10 in July rain. The first six in July are 24, 71, 181, 186, 219 and 259. Run `Traffic`, whose own seed is fixed, for 600 s in January before and after this item: positions, turns and random draws are identical. A `moped` in lane 11 never exceeds 12.5 m/s. Stop a rider and start it again after 0.10 s: the foot never jumps more than 20 mm in a tick.
28. **Milestone 10, player view.** HOME on Tuesday 20 January 2026 at 12:00. A medium grey cover with the outline of a `classic` stands at (−387.865, 1009.308). Nothing pokes through and the hem is 0.15 m ± 0.03 m above the ground. On 16 June at 21:00 the black `classic` of 1984 stands there uncovered. At 12:00 that day the place is empty.
29. **Milestone 10, wide view.** BAYWIDE on 20 January 2026. Four covered bikes stand 1.20 m apart, clear of posts and dividers: `cruiser-small`, `adventure`, `cruiser-big` and `dirt`, told apart by their outlines. On 16 June at 12:00 only the second is there, uncovered, because the other three drew below 0.55. Four folded covers lie by the wall. HOMEWIDE shows check 28.
30. **Milestone 10, edge case.** On 20 January stand at `go(645.057, 918.045, 2.888, 0.10)`, behind the fourth bike, and press E. The cover starts to move at 0.35 s, the bike is free at 1.25 s and the player at 1.90 s, each within 0.03 s. It is a blue `dirt` of 2000 with lamps. Press E on the folded cloth to cover it again. Repeat and walk back from 0.40 s: at 0.6 m, before 1.25 s, the cover drops back within 0.40 s and nothing is stored. Lift it once more, save, reload and pin the same time: it is still off. Pin 21 January 04:01 without `ready()` and look away: it is on. `offerStorage` with a place 0.90 m wide for the `tourer` is refused, because it needs 0.975 + 0.40 = 1.375 m.
31. **Milestone 10, homes.** In Node, exactly 21 driveways have a bike, 13, 5 and 3 by storage, and the five outside keys are those in Coverage. `homes.json` holds the 516 drawn driveways. `home/220492107` stands on the other side at (1022.622, 800.469), because a wall blocks the first.
32. **Milestone 11, player view.** PAD on 16 June. `hit('pad/L/3', {speed: 1.0, from: 'right'})`: the cruiser stays up. With `speed: 6.0` it falls to the left, away from the box, and ends more than 55° from upright, with no vertex more than 20 mm in the ground.
33. **Milestone 11, wide view.** PADWIDE with `pad/L/3` forced to a `standard` and `pad/L/2` cleared from slot 4 by `take`, hit from the right at 6.0 m/s. Common speed after contact is 1,300 × 6 / (1,300 + 183) = 5.26 m/s, so it slides 5.26² / (2 × 0.6 × 9.81) = 2.35 m, within 40%, because it also tumbles. The solver mixes the frictions of bike and hard ground as √(0.6 × 0.6). Then fill all four slots and repeat: at least one neighbour falls, no two bikes overlap by more than 30 mm, and all are at rest within 6 s.
34. **Milestone 11, edge case.** Hit the covered `garage/155037254/3` on 20 January at 6.0 m/s. It falls with its cover on, and does not pass a divider or the wall. It blocks a walker. Save, reload and pin the same time: it lies in the same pose within 10 mm. Pinned to 04:01 the next day without `ready()`, it still lies there while in view, and stands again after a look away of 1.0 s.
35. **Milestone 12, detail.** From `go(−25.699, −480.390, 1.222, 0.10)`, walk the free straight line of 110 m to PAD. Nothing changes visibly. At PAD, LONG, HOME and ROADWIDE, and 1 m before and after each distance at which the level changes, compare `auto` with every bike at level 0 from the same pose: no colour channel differs by more than 1/255 and the covered pixels are identical. A level that fails moves to a longer distance that passes.
36. **Milestone 12, player view.** LONG at noon on 22 June 2026. A blue `classic` stands in slot 10 and a black `standard` with a top case, backed in, in slot 12. LONGWIDE also shows the `adventure` in slot 5 and the `sport-600` in slot 3. Go to PAD and call `walk.travel(0, {x: 114.079, z: −629.661, yaw: 1.222, pitch: 0.10})`, the flight of the phone map: its first frame at the pad already shows them. A pin cannot be set before the loading screen, so a Node test covers that case.
37. **Milestone 12, wide view.** No Kitchener page exists yet. In Node, make 1,000 driveways `home/kitchener-0` to `home/kitchener-999` at z from 8,000 to 9,000 and run the placement: 53 have a bike, against 48 expected. Render ten of them on the asset rig's plane, five covered.
38. **Milestone 12, performance.** LONGWIDE and PADWIDE on 22 June with one still `rider` 20 m from the camera, for 60 s after a 10 s warm-up, in the laptop case and the touch case of `performance-budget` on the build computer. The item stays within 24 and 20 calls, 100,000 and 95,000 triangles, 0.5 and 1.0 ms p95, and 16.78 MB, and the scene within its own limits. If a limit breaks, improve L1 or L2, not check 35.
39. **Milestone 12, edge case.** Call `delay('scooter-50', 5)` and `reject('cruiser-small')`, reload, pin, and go to PAD at once without `ready()`. Slot 3 stays empty and one fault is logged. Slot 4 stays empty while it is watched, also after the late file arrives, and shows the scooter after a look away. Stop and restart all features ten times with `walk.things.stop()` and `walk.things.restart()`: geometries, textures, listeners and collision bodies return to the same numbers, and the plaza motorcycle shows its old drawing in between. Load a save with 64 stored entries, one of them with a non-finite pose: 63 remain.

## Out of scope

- Riding by the player, lane splitting, mounting and riders thrown off: `motorcycle-riding`.
- Electric scooters, e-bikes and electric mopeds: `personal-e-scooters-and-e-bikes` and `shared-e-scooters-and-e-bikes`. Bicycle helmets and hats: `headwear-and-eyewear`.
- Three-wheelers, sidecars and all-terrain vehicles.
- Makes, names and badges: `fictional-vehicle-makes`. The table of all vehicles: `vehicle-catalogue`.
- Vehicle counts on roads, and bikes parked at a curb: `traffic-population-mix` and `parked-vehicles`, which call `resolve(key, 'road')`.
- Garage rooms and doors: the four garage items named above.
- Theft, locks and alarms: `vehicle-theft-and-security`. Broken and bent parts: `vehicle-damage-and-deformation`.
- Engine and tyre sounds: `vehicle-audio`. Plate numbers and faces: `ontario-licence-plates`.
- Police motorcycles. Shops and custom builds: `buying-and-selling-vehicles` and `vehicle-builds-and-mods`.
