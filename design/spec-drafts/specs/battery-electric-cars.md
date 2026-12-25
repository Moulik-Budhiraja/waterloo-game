# Battery-electric cars and crossovers

## Summary

This item adds electric cars: eight fictional model lines in 13 bodies, sold from 2011 to 2026, after the Model 3, Model Y, Ioniq 5, EV6, Bolt, Leaf, Mach-E and ID.4. They have closed noses, flush door handles, light bars and no exhaust, and leave a light harder than other cars of their size, almost silently. About 2.4% of the cars on an ordinary Waterloo street are electric, and 6% in the parking lots of the research park. In the current map 183 of the 6,663 parked cars, all generic sports cars, become electric cars. The item also ends today's hidden rule that makes 1,226 ordinary-looking parked cars drive like electric ones.

## References

All pages consulted 24 December 2026. No real name, badge, grille outline or lamp signature may be copied.

**How many, and where**

- [Statistics Canada table 20-10-0025](https://www150.statcan.gc.ca/n1/tbl/csv/20100025-eng.zip), new registrations by municipality, data to the third quarter of 2026. Ontario 2023: 5.7% of new vehicles battery-electric. Zero-emission share in 2023: 11.0% in the City of Waterloo, 8.6% in Kitchener.
- [Electric Vehicles in Ontario by Forward Sortation Area](https://data.ontario.ca/dataset/electric-vehicles-in-ontario-by-forward-sortation-area), 30 September 2026 file. Ontario has 217,949 battery-electric vehicles, Waterloo's five postal areas 2,610 and Kitchener's ten 3,902.
- [Vehicle population data, Ontario Ministry of Transportation](https://data.ontario.ca/dataset/vehicle-population-data), 2025 file. 8,223,713 passenger vehicles in Ontario, among them 39,018 Model 3, 50,505 Model Y and about 3,331 Leaf, and 369,452 in the Region of Waterloo.
- [iZEV programme statistics, Transport Canada](https://open.canada.ca/data/en/dataset/42986a95-be23-436e-af15-7c6bf292a2e1), May 2019 to early 2025. Ontario rebates: Ioniq 5 3,190, Mach-E 3,148, Bolt EUV 2,255, Bolt EV 1,451, ID.4 1,391, EV6 1,202, by calendar year.
- [2021 Census profiles](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_FSA/A5.2021A0011N2L.1.1?format=csv) (population) and [outlines](https://geo.statcan.gc.ca/geo_wa/rest/services/2021/Cartographic_boundary_files/MapServer/14).

**Size, weight and speed**

- The Car Guide's specification pages: [Model 3 2022](https://www.guideautoweb.com/en/makes/tesla/model-3/2022/), [Model Y 2023](https://www.guideautoweb.com/en/makes/tesla/model-y/2023/), [Ioniq 5 2024](https://www.guideautoweb.com/en/makes/hyundai/ioniq-5/2024/), [EV6 2023](https://www.guideautoweb.com/en/makes/kia/ev6/2023/), [Bolt EV 2022](https://www.guideautoweb.com/en/makes/chevrolet/bolt-ev/2022/), [Leaf 2015](https://www.guideautoweb.com/en/makes/nissan/leaf/2015/), [Mach-E 2023](https://www.guideautoweb.com/en/makes/ford/mustang-mach-e/2023/) and [ID.4 2023](https://www.guideautoweb.com/en/makes/volkswagen/id.4/2023/). 100 to 0 km/h takes 37 to 43 m, and 47 to 52 m in the Bolt.
- [EV Association of Greater Washington, sheet of 26 April 2023](https://evadc.wildapricot.org/resources/Documents/EVInfo/Archive/EVInfoSheet-20230426.pdf): battery and peak direct-current power.

**Winter, handles, sound and lamps**

- [CAA-Québec winter test, February 2025](https://www.caaquebec.com/en/mobility/electric-vehicles/ev-circuit/2025-results), Ottawa to Mont-Tremblant at −7 to −15 °C. Thirteen cars lost 27% of their official range on average.
- [InsideEVs on frozen handles](https://insideevs.com/news/570441/hyundai-ioniq5-door-handles-ice/) and [an overview of handle types](https://evkx.net/technology/doors/doorhandles/). Under ice flush handles need a push or a knock.
- [Canada Gazette, SOR/2022-254](https://gazette.gc.ca/rp-pr/p2/2022/2022-12-21/html/sor-dors254-eng.html), in force on 21 December 2022. Electric cars must make a warning sound, up to 32 km/h under the American rule or 20 km/h under the United Nations rule.
- [Working paper for UN Regulation 13-H, 2010](https://digitallibrary.un.org/record/675284): with regenerative braking the brake lamps stay off up to 0.7 m/s² and must light above 1.3. I read an extract. Canada does not require it.

**In the project**

- [midsize-sedans](midsize-sedans.md), [full-size-pickups](full-size-pickups.md) and [minivans](minivans.md) for the shared size table, the parked pass and body numbers 4 to 69, and [compact-sedans-2016-2026](compact-sedans-2016-2026.md) for winter tyres and paint.
- Grand Theft Auto V as quality benchmark, [art-reference-set](art-reference-set.md), [asset-pipeline](asset-pipeline.md), [level-of-detail](level-of-detail.md), [performance-budget](performance-budget.md), [vehicle-framework](vehicle-framework.md), [vehicle-handling-physics](vehicle-handling-physics.md), [vehicle-lights](vehicle-lights.md), [vehicle-effects](vehicle-effects.md), [wheels-and-tyres](wheels-and-tyres.md) and [ontario-licence-plates](ontario-licence-plates.md).

## Player experience

**A lot at the research park.** Hana walks past the offices on Hagey Boulevard. About every sixteenth car has no grille. A tall pale crossover has smooth doors with only a thin line where the handle lies.

**The first launch.** She buys a key and sits down. Nothing starts and nothing is heard. She presses W, and the car is at 50 km/h in just over two seconds, with no gear change and only the tyres growing louder. She lets go of W, and the car slows firmly with its brake lamps lit.

**One from behind.** On a quiet crescent she hears a soft hum, then tyres.

**A cold morning.** After freezing rain a driver presses the handle and nothing comes out. Two knocks, then the bar swings out. At the lights the tailpipes around it steam. It has none.

## Behaviour and numbers

### Conventions

Units are metres, kilograms, seconds and radians. x is east, z south, y up. A car faces its local −Z and its left side is −X. An asset's origin is on the ground under its middle. `L0` is full detail, `L1` and `L2` are reduced. `d(text)` is the hash of the pickup and midsize specs: 32-bit FNV-1a over the UTF-16 codes, then the MurmurHash3 32-bit finaliser, divided by 2^32. A weighted draw takes the first row whose cumulative weight is above it, never one with weight 0, and the last row takes the remainder.

### Lines and bodies

`fictional-vehicle-makes` has no spec yet and will supply make, name and badge. Until then a car has a plain raised oval 90 × 60 mm at each end.

|Line key|Stands for|Role asked of `fictional-vehicle-makes`|Weight|Handle|
|---|---|---|---|---|
|`corvin`|Model 3|the electric-only make, sedan|0.262|`flip`|
|`maren`|Model Y|the electric-only make, crossover|0.340|`flip`|
|`kestin`|Ioniq 5|Korean make 1, as midsize `korrin`|0.085|`rise`|
|`solane`|EV6|Korean make 2, sporty|0.035|`rise`|
|`wickett`|Bolt EV|Detroit make 3, as midsize `lakemont`|0.045|`pull`|
|`wickett-long`|Bolt EUV|the same line, longer|0.060|`pull`|
|`farrow`|Leaf|Japanese make 4, as midsize `arlow`|0.055|`pull`|
|`stratton`|Mach-E|Detroit make 1, as midsize `dunmore`|0.080|`button`|
|`brandt`|ID.4|German make 1|0.038|`pad`|

The weights come from Ontario data. Of 170,478 battery-electric passenger vehicles at the end of 2025 about 86%, or 146,600, are neither luxury cars nor pickups (inferred from the rebate data). The 89,523 of the electric make are 61% of these. The other seven rows share the rest by registrations, rounded, and also stand for similar cars such as the Kona Electric.

|No.|Body key|Years|Length × width × height|Wheelbase|Front overhang|What tells it apart|
|---|---|---|---|---|---|---|
|70|`corvin-1`|2018–2023|4.694 × 1.849 × 1.443|2.875|0.841|low blank nose, one arc from hood to tail, dark glass roof|
|71|`corvin-2`|2024–2026|4.720 × 1.850 × 1.441|2.875|0.860|sharper nose, slim lamps, tail lamps in one piece|
|72|`maren-1`|2020–2024|4.751 × 1.921 × 1.624|2.890|0.880|the same nose, tall egg-shaped cabin, hatch|
|73|`maren-2`|2025–2026|4.790 × 1.920 × 1.624|2.890|0.900|thin light bar over the whole nose, glowing bar under the rear glass|
|74|`kestin-1`|2022–2026|4.635 × 1.890 × 1.600|3.000|0.845|square hatchback shape, one diagonal crease in the doors, square lamp cells|
|75|`solane-1`|2022–2026|4.680 × 1.880 × 1.545|2.900|0.850|low and wide, short tail, a light bar that arches from wheel to wheel at the rear|
|76|`wickett-1`|2017–2021|4.166 × 1.765 × 1.595|2.601|0.770|short tall hatch, big windscreen, floating roof|
|77|`wickett-2`|2022–2023|4.145 × 1.765 × 1.611|2.601|0.765|the same cabin, thin upper lamps with main lamps in the bumper|
|78|`wickett-3`|2022–2023|4.306 × 1.770 × 1.616|2.675|0.810|longer rear doors, roof rails, squarer nose|
|79|`farrow-1`|2011–2017|4.445 × 1.770 × 1.549|2.700|0.965|bulging tall lamps, charge door in the middle of the nose, humped tail|
|80|`farrow-2`|2018–2025|4.480 × 1.790 × 1.565|2.700|0.975|angular, dark V in the nose, black strip in the rear pillar|
|81|`stratton-1`|2021–2026|4.713 × 1.881 × 1.625|2.984|0.875|long hood, black painted roof line, three upright tail bars per side, no visible handle|
|82|`brandt-1`|2021–2025|4.584 × 1.852 × 1.639|2.765|0.855|upright family crossover, thin light bar front and rear, grey roof strip|

Sizes come from the Car Guide, without mirrors. The front overhangs and the years after the data end are chosen. Mirrors reach at most 1.09 m from the centre line, without collision.

The front axle is at `z = −length/2 + front overhang` and the rear axle at that plus the wheelbase. For `maren-1` this is −1.4955 and +1.3945. The driver's door hinge is 0.52 m behind the front axle, the seat root 0.98 m behind that, at x −0.390 and height `0.12 + 0.79 × (height − 1.46)`. For `maren-1` that gives −0.9755, 0.0045 and 0.250.

Track is width − 0.270 m. Clearance under the sill is 0.140 m, 0.165 m for `maren`, `kestin`, `stratton` and `brandt` (chosen). The floor between the axles is one flat plate, the battery. Wheels have three radii: 0.322 m for `wickett` and `farrow`, 0.334 m for `corvin` and 0.362 m for the rest, close to 215/50R17, 235/45R18 and 235/55R19. A parked tyre may sink up to 20 mm into the ground and never floats.

### Drive versions, wheels and paint

`d('electric-drive|' + key)` picks the version. The shares are chosen.

|Bodies|`one` motor|`two` motors|`quick`|
|---|---|---|---|
|`corvin-1`|0.45|0.45|0.10|
|`corvin-2`|0.60|0.30|0.10|
|`maren-1`|0.15|0.75|0.10|
|`maren-2`|0.45|0.55|0|
|`kestin-1`|0.25|0.75|0|
|`solane-1`|0.25|0.70|0.05|
|`stratton-1`|0.30|0.62|0.08|
|`brandt-1`|0.40|0.60|0|
|`wickett-1` to `-3`, `farrow-1`, `-2`|1|0|0|

A `quick` car has red brake callipers, a trunk lip 25 mm high and sits 10 mm lower. The others look alike.

Five wheel designs carry a tyre 0.235 m wide, or 0.215 m on the small cars (chosen): `aero` (a nearly closed disc with five slots), `split` (five split spokes), `sport` (ten thin dark spokes), `blade` (seven flat blades, small cars only) and `steel` (black, ten round holes). `quick` has `sport`, small cars `blade`, and any other car `aero` when `d('electric-wheel|' + key) < 0.6` and `split` otherwise (chosen). `wheels-and-tyres` may replace a design.

A car has winter tyres when `d('electric-tyres|' + key) < 0.77`, the Ontario figure of the compact spec. They go on 20 October plus `floor(51 × d('electric-fit|' + key))` days and come off 1 April plus `floor(39 × d('electric-unfit|' + key))` days, at 00:00 local time. They sit on `steel` when `d('electric-rim|' + key) < 0.35` (chosen, against 0.60 for petrol cars), and otherwise on the summer design. The change waits until the car is outside every view for 1 s or over 206 m away.

`d('electric-paint|' + key)` walks the compact spec's paint table: grey 0.284, black 0.237, white 0.212, blue 0.099, silver 0.074, red 0.071, green 0.010, beige 0.005, orange 0.002, yellow 0.002, brown 0.001 and purple 0.001, divided by 0.998, with the same sRGB values. The result goes to `car.coat`, and the old value returns when the item stops.

### Which car is electric

**The wanted share.** Ontario's 217,949 battery-electric vehicles are 2.65% of its passenger vehicles. Each postal area has population × 0.629 passenger vehicles, the Region's average. The electric share is multiplied by 0.86 for cars that belong to this item and by 0.865 for passenger vehicles among light vehicles, together 0.744.

|Waterloo|Wanted|Chance|Kitchener|Wanted|Chance|Kitchener|Wanted|Chance|
|---|---|---|---|---|---|---|---|---|
|N2J|2.0%|0.116|N2A|1.8%|0.104|N2H|1.8%|0.104|
|N2K|2.9%|0.168|N2B|1.6%|0.093|N2M|1.1%|0.064|
|N2L|2.4%|0.139|N2C|1.0%|0.058|N2N|1.6%|0.093|
|N2T|2.8%|0.162|N2E|1.3%|0.075|N2P|3.1%|0.179|
|N2V|3.2%|0.185|N2G|2.1%|0.122|N2R|4.0%|0.231|

N2L's own cars give 1.6%, but the whole city uses its plazas and streets, so it gets the city's average of 2.4% (chosen). Outside all 15 outlines the chance is 0.139.

|Class|Places|Wanted|Chance|
|---|---|---|---|
|`tech`|the eight lots with `lot` −1946461, 28196790, 270412007, 270412010, 302977200, 302977201, 306589236 and 751740447 in `public/assets/campus.json`, between Hagey Boulevard, Wes Graham Way and Frank Tompa Drive|6.0%|0.321|
|`campus`|the staff lots with `lot` 30689463, 1581001099, 133945881, 56067797, 157487007, 142431345, 133945967, 137280554, 133946120 and 133945891|3.0%|0.173|
|`student`|the student lots with `lot` 232461252, 133945892, 133946119, 133946121, 142431348, 142431350, 156032529, 142431347, 141718285 and 137280548|1.2%|0.066|
|`street`|everything else|by postal area|table above|
|`traffic`|moving cars|2.4%|0.388|

I found no count of parked cars at the park. 6.0% is chosen as two and a half times the city's average, for staff with new cars and chargers at work. The campus and student figures are chosen too.

**Parked.** Only body 3, the generic sports car, is considered. A car changes when it has a parking key, its body was not read from the footage, `d('half-ton|' + key)` is at least 0.0837, `d('midsize|' + key)` is at least 0.19 and `d('electric|' + key)` is below the chance of its class. The first two draws belong to pickups and midsize sedans, and count even before those items are built. Open body 3 cars are 23.3% of the cars on streets, so the chance there is the wanted share divided by 0.233 × 0.9163 × 0.81 = 0.1728. The lot classes use their own 0.2516, 0.2334 and 0.2439. The class comes from the position in the key, so a moved car keeps it.

**Moving.** A body 3 driver changes when `d('half-ton|traffic|' + id)` is at least 0.0837, `d('midsize|traffic|' + id)` at least 0.393 and `d('electric|traffic|' + id) < 0.388`. Body 3 is 1 of 9 in traffic, so 0.024 / (0.1111 × 0.9163 × 0.607) = 0.388. All later draws use the key `traffic|<id>`. A car pulled from traffic gets the key `driver/<id>`, which must resolve with the same `traffic|<id>`.

**Line and year.** `d('electric-line|' + key)` picks the row, then `d('electric-year|' + key)` the model year from this table of cars on the road, in tens. `corvin`, `maren` and `farrow` are counts of Ontario model years. For the others rebates by calendar year stand in, and 2017, 2018, `stratton` in 2021 and everything from 2025 are chosen.

|Row|2017|2018|2019|2020|2021|2022|2023|2024|2025|2026|
|---|---|---|---|---|---|---|---|---|---|---|
|`corvin`|0|338|337|382|550|831|789|455|219|0|
|`maren`|0|0|0|114|511|1012|1544|1068|328|473|
|`kestin`|0|0|0|0|0|80|92|147|100|50|
|`solane`|0|0|0|0|0|31|33|56|40|20|
|`wickett`|25|35|28|22|11|17|68|0|0|0|
|`wickett-long`|0|0|0|0|0|41|184|0|0|0|
|`farrow`|21|163|39|15|4|6|3|1|0|0|
|`stratton`|0|0|0|0|20|45|205|65|40|10|
|`brandt`|0|0|0|0|7|15|69|48|20|0|

`farrow` also has 3, 11, 5, 7, 33 and 22 for 2011 to 2016.

**Fitting the stall.** Run after the pickup, minivan and midsize passes, in list order, with the stall test of the midsize spec: a rectangle 0.02 m larger than the car, at stall offsets 0, −0.12, 0.12, −0.25, 0.25, −0.40 and 0.40 m, free of cars, walls and buildings and 1.0 m from every aisle centre line. Then recompute height, tilt and walls. If no offset works, the car stays as it was. No draw touches the random generators of `stalls.ts` or `traffic.ts`.

### The end of the hidden electric cars

Today `handling()` in `src/road-contact.ts` calls a car electric when its first roll is below 0.18. That is 1,226 parked cars of all four shapes that look like any other. When this item is on, `handling()` returns `electric: false` and the ordinary values for every generic car. Only cars that this item, or the electric pickup, claims are electric. The roll itself is still drawn, so `worn` and `rare` do not change. The same roll reaches cars pulled from traffic through their key `driver/<id>`, and ends there too.

A car already listed in `city.state.data.keys` or `taken` when this item first ran keeps its old roll. The item writes these keys once into its save as `kept`.

### Driving

Seven handling rows are registered with `vehicle-handling-physics`. They use its `motor` curve with the optional `kW` column that the pickup spec adds. Mass includes one 75 kg person.

|Row|Used by|m|wb|front|h|R|μ|brake|split|CdA|gov|drive|T|kW|final|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|`ev-first`|`farrow-1`|1555|2.70|0.58|0.53|0.322|0.98|0.98|0.66|0.65|150|1|254|88|8.2|
|`ev-front`|`farrow-2`, `wickett`|1725|2.65|0.57|0.54|0.322|1.00|0.98|0.66|0.67|148|1|350|160|7.8|
|`ev-low-rear`|`corvin`, `one`|1810|2.875|0.47|0.46|0.334|1.05|1.02|0.60|0.52|205|0|380|220|9|
|`ev-low-all`|`corvin`, `two`|1915|2.875|0.49|0.46|0.334|1.08|1.03|0.60|0.52|210|0.40|540|305|9|
|`ev-tall-rear`|other lines, `one`|2000|2.92|0.48|0.55|0.362|1.02|1.02|0.61|0.70|175|0|425|170|9|
|`ev-tall-all`|other lines, `two`|2120|2.92|0.49|0.55|0.362|1.05|1.03|0.61|0.68|195|0.42|600|260|9|
|`ev-quick`|every `quick`|2050|2.89|0.49|0.50|0.350|1.15|1.10|0.60|0.58|250|0.42|820|365|9|

All other columns are those of the published row `ev`: slide 0.86, sa 8, sr 0.11, rear 1.05, f 1.6/1.65, ζ 0.35, roll 3, bump and droop 0.1/0.1, launch 0, conv 1, shift 0, eff 0.93, spin 1.2, gears 1, I/Ie 1.3/0.05, lock 35 and rack 0.15. `track` is that of the body. The first two rows use roll 3.8 and f 1.35/1.40 (chosen). Weights and powers follow the pages above. T, final and brake are fitted to their times.

Results on a dry level pad, from my straight-line copy of the published model in Node:

|Row|0–50 s|0–80 s|0–100 s|50–0 m|100–0 m|0–100 with three passengers|
|---|---|---|---|---|---|---|
|`ev-first`|4.00|7.74|11.42|11.1|44.1|13.04|
|`ev-front`|3.30|5.68|7.93|10.9|43.7|8.91|
|`ev-low-rear`|2.84|4.58|6.00|9.9|39.6|6.72|
|`ev-low-all`|2.09|3.37|4.43|9.8|39.1|4.93|
|`ev-tall-rear`|3.02|5.20|7.25|9.9|39.5|8.05|
|`ev-tall-all`|2.24|3.74|5.12|9.9|39.4|5.64|
|`ev-quick`|1.54|2.57|3.51|9.2|37.0|3.87|

The published times to 100 km/h are 11.3, 7.0 to 8.4, 5.2 to 6.1, 4.4, 6.9 to 8.4, 4.8 to 6.0 and 3.1 to 4.5 s. For the published `ev` my copy matches both times, and gives 37.1 m from 100 km/h against 36.2, so braking distances may be 3% long. The published `sedan` needs 3.72 s to 50 km/h, so every row but the oldest beats it from a light.

**Lifting off.** An electric car slows firmly when W is released. The handling model fixes this drag at 0.10·m·g·R for its `ev`. Add an optional column `lift`, 0.10 by default, 0.20 for all rows here except `ev-first`. With the model's own scaling `clamp(v/3, −1, 1)` a car then slows from 50 to 5 km/h in 6.3 s over 46 m, against 11.7 s and 86 m with 0.10. The value is chosen to match today's 1.99 m/s².

**Brake lamps while lifting.** `stopRequest(state)` looks only at the motor's part, `lift × 9.81 × clamp(v/3, 0, 1)`, in both handling models. It turns on above 1.3 m/s² and off below 0.7 m/s². With `lift` 0.20 the lamps light when W is released above 1.99 m/s and go out at 1.07 m/s. A car with 0.10 never lights them by lifting. This request goes to `vehicle-lights`, whose spec accepts regenerative braking, and until that ships to `moving.brake`.

**Before `vehicle-handling-physics` ships**, `handling(car)` returns these values with `electric: true`, `worn` and `rare` false and no random condition.

|Row|mass|top m/s|acceleration|steer|brake|
|---|---|---|---|---|---|
|`ev-first`|1555|41.7|3.6|0.2153|9.6|
|`ev-front`|1725|41.1|4.4|0.2045|9.6|
|`ev-low-rear`|1810|56.9|5.0|0.1996|10.0|
|`ev-low-all`|1915|58.3|6.8|0.1940|10.1|
|`ev-tall-rear`|2000|48.6|4.8|0.1899|10.0|
|`ev-tall-all`|2120|54.2|6.4|0.1844|10.1|
|`ev-quick`|2050|60.0|9.2|0.1875|10.8|

`steer` is `0.223 × √(1450 / mass)`. `acceleration` is fitted so that the present rule `power = acceleration × (1 − 0.71 × (speed / top)^1.7)` reaches 50 km/h in the time of the table above. Check 23 lists the speeds after 1 s of W. They are sums of the rule, not runs of the solver.

### Battery and charging values

|Bodies|Pack kWh `one` / `two` and `quick`|DC kW|AC kW|Port and door|
|---|---|---|---|---|
|`corvin-1`, `-2`|60 / 82|170 / 250|11|left rear corner, part of the lamp, y 0.93|
|`maren-1`, `-2`|67 / 75|250|11|left rear corner, part of the lamp, y 1.02|
|`kestin-1`|58 / 77|230|11|right rear fender, y 0.95, square door|
|`solane-1`|58 / 77|230|11|right rear beside the lamp, y 0.90|
|`wickett-1`|60|55|7|left front fender, y 0.92|
|`wickett-2`, `-3`|66|55, 50|11|left front fender, y 0.92|
|`farrow-1`|24|45|3.6|centre of the nose, y 0.82|
|`farrow-2`|40|50|6.6|centre of the nose, y 0.84|
|`stratton-1`|70 / 91|115 / 150|11|left front fender, y 0.95, round door|
|`brandt-1`|62 / 82|125 / 170|11|right rear fender, y 0.93|

Packs and DC powers of the present models follow the sheet above. The AC powers, the two early packs and the exact port places are chosen. The plug is `nacs` for `corvin` and `maren` and for `kestin` and `solane` from 2025, `chademo` with a `j1772` socket for `farrow`, and `ccs` for the rest (chosen). A parked car holds `0.35 + 0.55 × d('electric-charge|' + key)` of its pack.

`batteryStep(state, input, dt)` is a pure function. Its input is speed, drag area, mass, wheel force, outside temperature and whether someone is inside.

|Value|Number|
|---|---|
|Drain while driving|positive wheel power / 0.88|
|Always on while powered|400 W|
|Heating with a person inside|110 W for each °C below 18, at most 3,300 W|
|Returned by lifting or braking|65% of the power taken by the motor, at most 60 kW, 30 kW for `ev-first`|
|Usable pack|`1 − 0.0026 × clamp(20 − T, 0, 40)`|
|Nothing returned|above 97% charge|
|Below 5% charge|torque × 0.4 and a notice; at 0 no drive torque|

All chosen. As a test, `ev-tall-all` at a steady 80 km/h on the level needs 10.0 kW at the wheels. At 20 °C it draws 11.8 kW, or 14.7 kWh for 100 km. At −11 °C heating adds 3.19 kW and the pack gives 92%, so it goes 72% as far. The winter test above found 73%.

A fast charger's peak rate is `DC × min(1, 1 − 1.7 × (charge − 0.5))` above half charge, never under 0.15, and half of that when the air is below −10 °C (chosen). Until `ev-charging` ships, a car stops draining at 10%.

### Handles

|Type|Look at rest|What happens|
|---|---|---|
|`flip`|a bar 0.21 × 0.024 m level with the skin, wide at the rear end|the thumb presses the wide end and the bar swings out 0.61 rad about its front end|
|`rise`|a bar 0.20 × 0.028 m level with the skin|it moves out 32 mm without turning, when the owner of the key comes within 1.5 m of the door, or when a hand reaches for it|
|`button`|no handle; a round 22 mm button on the pillar and, at the front door, a grip 60 mm long below the window line|the button is pressed and the door opens 0.04 m by itself|
|`pad`|a fixed bar level with the skin, with a 14 mm deep pocket behind it|it does not move; fingers go into the pocket|
|`pull`|an ordinary body-colour handle, 45 mm proud|it swings out 0.35 rad|

For a door that is opened from outside at an occupied car, all times count from E, and the door itself keeps today's 0.72 s and 1.08 s. Today `openPanel` brings the hand to the door only between 0.39 and 0.72 s, too late. For a car of this item its reach curve becomes `smooth(0.25, 0.50, t)`, towards the handle place of the row. `flip` is pressed at 0.50 s and moves until 0.68 s, `rise` moves from 0.25 to 0.60 s, `button` is pressed at 0.60 s and `pull` moves from 0.62 to 0.72 s (chosen). The hand never passes through the bar. After the door is shut, `flip` goes back in 0.30 s and `rise` 2.0 s later in 0.35 s. A `rise` handle also goes back when the owner is more than 3 m away. While the car moves faster than 1 m/s every handle is flush.

**Ice.** `iced(totals, celsius)` is true when the last 6 h brought freezing rain and the air is at 0 °C or colder, or brought snow and the air is between −2 and 0 °C, which stands for wet snow (chosen). The first number is `freezingLiquidMm`, the second `newSnowCm`, both from `effectiveTotals` of `weather-system`; the air is `celsius` of `environment-state`. At an iced `flip`, `rise` or `button` car the pose clock stands still at 0.50 s for 0.50 s, while the hand knocks at 0.60 and 0.80 s. `flip` and `rise` then move from 1.00 to 1.18 s, `button` is pressed at 1.10 s, the door starts at 1.22 s and the next prompt comes at 2.36 s, not 1.86. A retreat reverses the same clock. `pad` and `pull` are not delayed.

### Lamps

Every body has LED lamps at 6,500 K, except `farrow-1` and `wickett-1`, which have 4,300 K projectors (chosen). Each supplies `vehicle-lights` with two low, two high, two running, four turn, two tail, two brake, one centre brake, two reverse and one plate emitter, and these extra bars:

|Body|Front bar|Rear bar|
|---|---|---|
|`maren-2`|1.62 m × 14 mm|1.38 m × 30 mm, shining on the painted panel below it|
|`kestin-1`|none, eight square cells of 55 mm each side|1.50 m × 60 mm in cells|
|`solane-1`|none|1.74 m × 18 mm, arched|
|`stratton-1`|none|three upright bars of 0.16 m each side|
|`brandt-1`|1.40 m × 10 mm|1.44 m × 45 mm|

The front bars glow at 900 cd/m² by day and 120 at night, and the rear bars at 60 as tail lamps (chosen). A bar never replaces the brake lamps. Without `vehicle-lights` the bars are emissive surfaces only, and other lamps follow the current rules of `Sockets.road` with the lamp layout of the row.

### Sound

`voice(car, {speed, throttle, regen, reverse})` returns what `vehicle-audio` needs:

- `engine: 'none'`. No idle, starter, gear change or exhaust.
- `tone`: the warning sound, up to 30 km/h and at rest while a driver is in a powered car. It fades in over 0.2 s, starts at 300 Hz with a second note at 1.5 times that, rises by 6 Hz for each km/h and fades out between 24 and 30 km/h. At 2 m it has 47 dB(A) at rest, 50 at 10 km/h and 56 at 20 km/h. In reverse it is a soft beat, 0.5 s on and 0.5 s off. Every `farrow` and `wickett` has it, the others from 2020. All chosen.
- `whine`: the motor, at `8 × motor turns per second`. It is heard inside and within 6 m, at most 38 dB(A) at 2 m, and grows with throttle and with regeneration (chosen).
- `tyre`: as for any car of that mass.

Until `vehicle-audio` ships, use `Stage.road` in `src/sound.ts`. Today it plays a triangle oscillator and tyre noise for the four loudest traffic cars within 41 m, and nothing for the player's own car. For an electric driver set the oscillator to `300 + 6 × km/h` before the Doppler rate, add a second one at 1.5 times that, set `traction.gain` to 0.030 times the fade above and keep the tyre noise. `main.ts` also passes the car the player drives. When electric, it gets a fifth channel of the same kind. Other driven cars stay silent until `vehicle-audio`.

**No exhaust.** The bodies have no pipe or opening for one. `vehicle-effects` gives no outlet to a car whose `handling(car).electric` is true.

### Interaction timing

|Action|First effect|Full effect|Release or interruption|
|---|---|---|---|
|E at a parked car|with its key, seated in the same step; without, the current dialog|choosing "Get keys · $12" or "Steal car" seats the player in that step, as today|Escape closes the dialog|
|E at an occupied, stopped car|hand moves, handle as above|door starts at 0.72 s and is at 1.14 rad at 1.08 s; both 0.50 s later when iced|WASD or Space calls `Cabins.retreat`, which plays door and handle backwards from any point|
|E inside, below 0.55 m/s|door moves in the same step|1.14 rad at 0.34 s, outside at 0.92 s, shut at 1.30 s|blocked landing: the player stays seated and reads "Stop where there is room by a door"|
|W|drive torque in the first step|90% of peak acceleration within 0.12 s|lifting drag in the next step|
|S while moving|brake lamp and torque in the first step|ABS limit within 0.1 s|lifting drag in the next step|

No new key or prompt.

## States and edge cases

- **Assets still loading.** Today's sports car stands there in its new paint, with the new collision box, until the body, wheels and L2 are decoded. A request that fails, or gives no answer in 8 s, logs one fault. The next tries are 30 s and then 120 s later. Setup never waits for a file or throws, which would stop every feature.
- **A swap while the car is in use.** The body never changes while the car is driven, its door is open, someone enters or leaves, or it is in any view closer than 90 m. Until `document.body` gets the class `ready`, a swap is always allowed. Every swap or wheel change calls `city.motors.update(p.x, p.z)`. The regular refresh comes only every 0.133 s of game time.
- **One bad body.** A malformed manifest or missing part rejects only that body.
- **Tight stalls.** `-763.60/-805.99/3` is drawn as `maren-2` but fits at no offset. It stays a sports car.
- **No `vehicle-catalogue` or `fictional-vehicle-makes`.** The tables here apply and badges stay blank. A registered catalogue replaces this item's chance test.
- **No pickup, minivan or midsize item.** This item adds the size table itself, with rows 0 to 3 and 70 to 82. Cars taken by the two foreign draws stay sports cars.
- **Between milestones.** From milestone 1 every array indexed by body gives a valid value for 70 to 82, that of body 3 until this item's own ships. A body that is not built yet is drawn as the old car.
- **Bad postal data.** If the outline file is missing or broken when Node builds the streaming pack, every `street` car uses 0.139 and one fault is logged. The browser never reads it.
- **Car pulled from traffic.** `driver/<id>` resolves with `traffic|<id>`, so body, paint, wheels and charge stay the same.
- **Empty battery.** At 0 it has no drive torque, but steering, brakes, lamps and doors work for at least an hour from the small battery.
- **Damage.** A removed part stays removed at every level. A door without its handle still opens. Without the panel with the port, `chargeSpec` returns `null`.
- **Fast travel and streaming.** After a time jump a parked car's charge is unchanged. Unloading a page cancels its requests.
- **Too many instances.** Each batch has room for 64 cars (40 stand within 206 m at the densest place, about 4 move). A full batch doubles before the next frame. No car is dropped.
- **This item stops or throws.** The feature host releases it, `Motors` draws `was.body` in `was.coat` again and `handling()` returns to today's rule. The hook inside `Motors` runs outside the host, so it must catch its own errors.

## Interfaces

Code and tests go in `src/things/battery-electric-cars/`, with `thing.ts` as the entry and the tables in plain modules that Node can import. Blender scripts and test runners go in `tools/things/battery-electric-cars/`, exports in `public/assets/things/battery-electric-cars/<body key>/` and `/wheels/`, with the manifest and level names of `asset-pipeline`. `areas.json` there holds the 15 postal outlines, simplified to 5 m, in map coordinates `x = (longitude + 80.542) × 80920` and `z = (43.47 − latitude) × 111110`, under 60 kB.

### Provided

- `resolve({key, traffic})` returns `{body, line, year, drive, paint, wheels(date), handle, handling, charge, revision: 1}`. It never reads the save. `isElectric(key, body, traffic)` is the class draw, `classOf(key)` the place class.
- `rows()` returns the 13 bodies with size, axles, hinge, seat, radius, mass, lamp row and sockets. Rows 70 to 82 of the shared `body(k)` come from it.
- `convertElectric(cars, plan, physics)` is the parked pass. It runs in Node when the streaming pack is built, and the browser takes its cars from the pack. Each changed car gains `was: {body, coat, x, y, z, matrix}`.
- `config(car)`, which prefers a saved entry over `resolve`, `handling(car)`, `voice(car, motion)`, `stopRequest(state)`, `iced(totals, celsius)` and `onChange(fn)`, which returns a remover.
- `batteryStep`, `energy(car)` with charge, range in km for a temperature and power state, and `rangeKm(car, celsius)`.
- For `ev-charging`: `chargeSpec(car)` returns `{packWh, acW, dcW(charge, celsius), plug, socket, door}` or `null`, `portDoor(car, open)` moves the door 1.75 rad in 0.8 s, `plugged(car, on)` blocks drive torque and refuses above 0.1 m/s, and `addEnergy(car, wh)` returns what was accepted.
- `mount(car, socket, {object, massKg, size})` as in the midsize spec. Unknown values are refused with a reason.

Chosen figures for `vehicle-catalogue`, near the Car Guide's prices. New price in Canadian dollars for `one`, `two` and `quick`: `corvin` 59,990, 68,990 and 79,990; `maren` 53,990, 64,990 and 69,990; `kestin` 54,999 and 57,499; `solane` 52,000, 58,495 and 74,000; `wickett` 38,198 and 40,548 for the long one; `farrow` 41,248; `stratton` 56,995, 64,000 and 82,995; `brandt` 46,495 and 55,495. Used price is `new × 0.82^age`. Five seats. Theft appeal is 0.15.

Trunk volumes for `trunk-and-cargo-storage` (chosen, near published ones): rear 560 L for `corvin`, 850 `maren`, 770 `kestin`, 690 `solane`, 480 `wickett`, 460 `wickett-3`, 670 `farrow`, 840 `stratton` and 860 `brandt`. Under the hood: 88 L for `corvin`, 117 `maren`, 133 `stratton`, 24 `kestin` and `solane`. The others show a plastic cover.

### Parts and sockets

Every body has the part keys of `vehicle-framework` as listed in the midsize spec, with `liftgate` in place of `trunk` on all but `corvin`, `glass-roof` for `corvin` and `maren` and one key per light bar. New keys are four handles `handle-fl`, `-fr`, `-rl`, `-rr`, `charge-door` and `floor-battery`. All are index ranges in the item's `ranges.json`, because `readAsset` allows only 24, 12 and 6 draws. The manifest has four parts, `shell`, `cabin`, `glass` and `lenses`, with a named node for each at every level, empty at L2 where unused.

Joints: four door hinges (1.14 rad), hood (0.95 rad), trunk or liftgate (1.30 rad), steering wheel, four hubs, four handles and the charge door. Sockets: driver and four passenger seats, two plates of 0.346 × 0.174 m, `charge-port`, `charge-lamp`, tow eyes, badges and both trunk volumes. There is no `exhaust` and no `fuel-door`.

### Used

**Built today.** `asset-pipeline`, `level-of-detail` (used as in the midsize spec), `game-clock`, `environment-state`, `performance-budget`, `material-library`, `night-light-rendering`, `surface-weather-layer`, `weather-system`, `temperature-and-comfort`, `save-state` and `capture-harness`.

**Not built today**, checked in `src/things`: `art-reference-set`, every vehicle item named in this spec, `traffic-population-mix` and `ev-charging`. Never list one of these in `requires`: a missing feature there stops the game from starting. Until `art-reference-set` offers `compareReference`, `compare.mjs` in the tools folder renders each body beside the current `sedan.glb` and marks the report "provisional".

### Existing code

The [midsize-sedans](midsize-sedans.md) spec lists every file that reads a body number, with the change it needs. If neither that item nor the pickups are built, make those changes here. New or different:

|File|Change|
|---|---|
|`src/road-contact.ts`|`handling()` asks this item for 70 to 82 and drops the electric roll of generic cars while the item is on, except for `kept` keys|
|`src/stalls.ts`|`populate` calls `convertElectric` last before each return; its third argument `fleet` becomes `{trucks, vans, midsize, electric}`, off by default; the five footage loops mark their cars `fixed`|
|`src/site.ts`, `src/main.ts`|pass `fleet`; add `walk.electric`; `main.ts` gives `Stage.road` the driven car|
|`tools/things/world-streaming/queries.mjs`, `src/things/world-streaming/local.ts`|`legacy()` passes `fleet` and writes `was` and body into the pack; walls come from the table. A page takes a car with a new `parking.walls` array for a moved one and never frees it, so a new `resize(car)` here changes the walls together with the page's own record|
|`src/motors.ts`|this item joins the fields that `update` and `drive` offer each car to|
|`src/cabins.ts`, `src/driver-contact.ts`|handle place and movement, the earlier reach, and the 0.50 s for ice in `openPanel`, `openingStep`, `showDoor`, `prompt` and `retreat`|
|`src/traffic.ts`|the class draw after `spawn` has used its random numbers and before `residentSpawn`|
|`src/driving.ts`, `src/things/physics-and-ragdoll/cars.ts`|`moving.brake` also follows `stopRequest`|
|`src/things/physics-and-ragdoll/wheels.ts`|three wheel radii in place of 0.34|
|`src/sound.ts`|`Stage.road` uses `voice` for an electric driver, with a second oscillator in `wheels` and a channel for the driven car|
|`src/connections.ts`|"Electric car" for 70, 71 and 76 to 80, "Electric crossover" for 72 to 75, 81 and 82|

A parked car gets one solid box of its own size with a centre line, built as `park` does today.

With `fleet` off the list of cars and every value of `handling()` are unchanged. Run the tests listed in the midsize spec both ways. Line 52 of `free-roam` expects an electric car faster than 9 m/s² among generic cars, so with the item on it must use this item's `quick` cars.

**Other specs that count hidden electric cars.** Four should use this item once it is on:

- `vehicle-handling-physics` maps 1,216 generic cars to `ev`, and its checks 19 and 29 use one. With this item they become `sedan`, `suv` and `coupe`, and those checks take `-637.91/-706.90/3`.
- `vehicle-effects` counts 1,226 cars without exhaust. It becomes 183 plus electric pickups.
- `ontario-licence-plates` gives 15.3% of the hidden cars green plates. For cars of this item use its other row, 94.9%.
- `hills-and-slopes` uses a car named `sedan` that is electric by the old roll. Use the row `ev-tall-all`.

### Saving

Nothing is stored for ordinary cars. When a car's key is in `keys` or `taken`, which both give lasting access, save `{key, revision, body, year, drive, paint, wh}` through this feature's own `version` 1, `save()` and `accepts()`, at most 64 entries, plus the list `kept` of at most 64 keys. When full, drop the oldest whose key the player no longer has. `update` compares both lists to find new keys and calls `ctx.checkpoint()`. `config` reads a saved entry first, so later table changes never alter an owned car.

A moved car is a row of `physics-and-ragdoll`, so `Cars.restore` makes the correction, as in the midsize spec. A row without the optional `body` counts as body 3, and `restore` raises the car by the difference of the centre heights: (1.624 + 0.16) / 2 − (1.462 + 0.16) / 2 = 0.081 m for `maren-1`. If the new rectangle fails the stall rules there, the row is dropped and the car stays in its stall. `driver/` keys are still dropped on reload.

### QA control

`walk.electric` exists only with `?qa` on localhost. Milestone 1 delivers:

- `still(on)`, which hides walkers, stops traffic, homes and yards, empties the traffic list again after every page change and applies the pinned date to all wheels at once.
- `force(key, {body, year, drive, paint, wheels, charge, iced, powered, occupied})`, which takes cars of this item and other body 3 cars and swaps at once, with `resize`.
- `clear()`, `ready()`, `config(key)`, `stats()`, `audit()`, `level(key, 'auto' | 0 | 1 | 2)` and `remove(key, part)`.
- `view([x, y, z], [target], fov, hold)`, which draws one frame and restores the camera, or keeps it until `clear()`.

Milestone 7 adds `door(key, 'open' | 'shut')`, `handle(key, fraction)`, `port(key, open)` and `road({lane, s, speed, body, drive, iced})`. `road` works as in the midsize spec, for any body, and returns `driver/<id>`. Milestone 8 adds `drive(key, script)`, a list of `[from s, to s, key]`, `trace()`, `lamps(key)` and `energy(key, {charge, temperature})`. Milestone 9 adds `sound(key)`, which returns the frequency before Doppler and the gain of tone, whine and tyre. Milestone 12 adds `delay(body, seconds)` and `reject(body)`, kept in `sessionStorage` until `clear()`. `registerCapture('battery-electric-cars', …)` offers the same fixtures to the capture tool. Call its remover on cleanup.

## Coverage

I resolved and fitted every parked car of the current build in Node with these rules. The pickup, minivan and midsize passes were left out, and their larger cars may change one or two. `audit.mjs` in the tools folder must print the current counts in Node.

|Class|Parked cars|Body 3, open|Left to pickups|Left to midsize|Drawn|Electric|Share|
|---|---|---|---|---|---|---|---|
|`street`|3,788|881|83|151|96|95|2.5%|
|`tech`|966|243|21|42|58|58|6.0%|
|`campus`|724|169|15|36|19|19|2.6%|
|`student`|1,185|289|19|45|11|11|0.9%|
|Total|6,663|1,582|138|274|184|183|2.7%|

The 1,582 leave out one keyed body 3 car from the footage, `250.09/-242.19/3`.

|Group|Counts|
|---|---|
|`corvin-1`, `-2`|36, 7|
|`maren-1`, `-2`|48, 8|
|`kestin-1`, `solane-1`|20, 9|
|`wickett-1` to `-3`|7, 7, 9|
|`farrow-1`, `-2`|4, 9|
|`stratton-1`, `brandt-1`|14, 5|
|Version|one 85, two 86, quick 12|
|Handling row|`ev-tall-all` 66, `ev-front` 32, `ev-tall-rear` 28, `ev-low-rear` 21, `ev-low-all` 20, `ev-quick` 12, `ev-first` 4|
|Handle|`flip` 99, `pull` 36, `rise` 29, `button` 14, `pad` 5|
|Summer wheels|`aero` 82, `split` 53, `blade` 36, `sport` 12|
|Winter tyres|143 cars, 45 of them on steel wheels|
|Paint|grey 55, black 45, white 43, blue 15, red 11, silver 10, green 3, orange 1|

All cars but one stand at offset 0, and the closest neighbour keeps 0.261 m of room.

**Traffic.** The constructor makes 396 drivers at noon on a Tuesday, 7 of them electric, starting with IDs 15, 92, 147 and 159, then 10 of 376 at 08:00 on a Monday and 3 of 131 at 22:00 on a Saturday.

**Waterloo and Kitchener.** All parked cars of the current build are in Waterloo, in N2L. Cars of later pages get the chance of their own area. When `parked-vehicles` replaces today's stalls, the chance becomes the wanted share divided by its share of open slots.

**Not placed here.** Cars at chargers and dealers, car-share cars and electric taxis.

## Art direction

**Look.** The nose is painted where other cars have a grille, with a low intake below the bumper. Panel gaps are 4 mm. The flush handle shows as a gap of 2 mm around a bar with the same paint. The overhangs are short and the wheels large. Inside are five seats with headrests, a flat floor and a plain dash with a wide screen standing on it: 0.38 × 0.22 m in the middle and nothing behind the wheel for `corvin` and `maren`, two joined screens for `kestin` and `solane`, a tall one for `stratton`. Screens are dark when the car is off.

**Build.** One Blender 5.3.1 script per line and one shared library for common parts. Surfaces use the `glass`, `metals`, `plastics` and `fabric` families of `material-library`, plus the paint and rubber finishes of the midsize item, registered here if it is not built. Three 512 × 512 maps hold lamp cores, bar cells, wheel faces, discs, trim and screens, 4.19 MB with mip levels.

|Level|Body triangles|Four wheels|Total|Draws in an asset rig|Largest shape error|
|---|---|---|---|---|---|
|L0|24,000|4 × 1,500|30,000|6|0|
|L1|8,400|4 × 400|10,000|4|8 mm|
|L2|2,500 with wheels|0|2,500|2|25 mm|

These are ceilings, below the pipeline's 48,000, 16,000 and 4,000. Handles are separate geometry at L0 and a drawn line, always flush, at L1 and L2. A light bar keeps its full length and brightness at every level.

**Batches.** L0 and L1 use one opaque and one glass batch per body, and one per wheel design. All 13 L2 meshes share one index list, so all distant cars draw in two batches. Shadows use the L2 mesh in one batch, for cars within 43 m as today.

**Expected switch distances.** L0 to 30 m, L1 to 90 m, then L2, where the errors are 0.15 and 0.16 pixel. `level-of-detail` decides from images in milestone 11.

**Worst view.** I counted parked electric cars in a 960 × 600 picture from every parked car in 24 directions, without occlusion. The worst is FULL: 4 cars at L0, 3 at L1 and 15 at L2, with 7 casting shadows.

- Triangles, parked: 4 × 30,000 + 3 × 10,000 + 15 × 2,500 + 7 × 2,500 = 205,000.
- Moving cars: 149 awake cars around the plaza (handling spec) × 0.024 is about 4. With 3 near they add 3 × 30,000 + 10,000 + 4 × 2,500 = 110,000, together 315,000.
- Draw calls: 4 bodies × 2 + 3 bodies × 2 + 2 for L2 + 1 for shadows + 4 wheel designs × 2 levels = 25. Moving cars add 8 and open handles 1: 34.
- Limit for this item: 40 calls and 350,000 triangles on both devices, chosen. A new item starts with 32 calls and 100,000 triangles on the laptop, 16 and 50,000 on the phone. More needs a new ledger version with a measured case, so milestone 3 adds this place to `cases.mjs`.
- Frame time: at most 0.8 ms p95 on the laptop, 1.6 ms on the phone, both chosen.

**Memory.** Computed, not measured. With 32 bytes per vertex and at most 13,000 vertices one L0 body is 560,000 bytes and one L1 body 226,400. All 13 are 7.28 + 2.94 MB. With 1.07 MB for L2, 0.32 for wheels and 4.19 for maps the total is 15.80 MB, inside the laptop's 33.55 and the phone's 16.78.

**Reference.** Match the approved `sedan` of `art-reference-set` in edges, paint depth and lamp detail.

## Milestones

```json
[
  {"title": "First body: the common electric crossover in a stall", "goal": "Add size rows 70 to 82, build maren-1 with cabin, glass, lamps, flush handles, parts, sockets and three levels, show it in one existing stall with the old car as fallback, and add walk.electric."},
  {"title": "Versions, wheels, winter tyres and paint", "goal": "Add the three drive versions with their visible signs, the five wheel designs in three sizes, the winter dates and the paints, all shown on maren-1."},
  {"title": "Which cars are electric, and where", "goal": "Add resolve, the place classes with the postal outlines and the parked pass, change 183 parked cars, end the hidden electric roll and record the budget case."},
  {"title": "The rest of the electric make", "goal": "Build corvin-1, corvin-2 and maren-2 with all parts and levels."},
  {"title": "The square one, the arched one and the two crossovers", "goal": "Build kestin-1, solane-1, stratton-1 and brandt-1 with all parts, light bars and levels."},
  {"title": "The small hatchbacks and the full set", "goal": "Build wickett-1 to wickett-3, farrow-1 and farrow-2, so that all 13 bodies exist, and compare the whole set."},
  {"title": "Handles that come out, doors, front trunk and charge port", "goal": "Use the real door, hinge and seat of each body, animate the five handle types with hand contact and ice, and add the hood space, the charge door and the calls for ev-charging."},
  {"title": "Instant torque, lifting off and the battery", "goal": "Add the fallback handling values, the seven handling rows with kW and lift, brake lamps while lifting, and the battery state with its winter loss."},
  {"title": "Almost silent", "goal": "Give electric cars the warning tone, motor whine and tyre sound in place of the engine note, and no exhaust or vapour."},
  {"title": "Moving cars and light bars at night", "goal": "Change moving cars by driver ID, keep a car the same when it leaves traffic, and make bars, tails and brake lamps right in the dark."},
  {"title": "Detail levels and cost", "goal": "Share one batch for all distant cars, choose levels through level-of-detail and stay inside the recorded limits."},
  {"title": "Both cities, saves and failures", "goal": "Cover every parked and moving source in Waterloo and Kitchener by postal area, keep owned cars and kept keys across reloads and table changes, and recover from slow, missing or broken assets."}
]
```

## Acceptance checks

**Setup.** Every check opens a local build with `?qa` at 960 × 600, with the game's 56° view and a fresh save, unless it says otherwise. The time is 12:00 on 16 June 2026 with a clear sky: `when` 2026-06-16T12:00:00-04:00, `sky` Clear and `seed` 317 in a capture case, or `walk.clockQA.pin(epochMs, 'Clear')` by hand. Then call `walk.electric.still(true)` and wait for `ready()`. A reload loses the pin and `still`, so repeat all three after it. Player poses use `walk.go(x, z, yaw, pitch)` and fixed cameras `walk.electric.view`, with the vertical field of view last. Stand at FRONT for WIDE, at CORVIN for PAIR and at KESTIN for LOT and FULL, because only pages around the player are loaded.

I traced every pose in Node against terrain, walls, trees and parked cars. Player poses stand on open ground with the full 4.85 m camera arm. ROAD comes from the midsize spec. The subjects of WIDE, PAIR and LOT have a clear line from the camera. Nothing was rendered.

|Name|Place|Subject|
|---|---|---|
|FRONT|`go(−691.308, −889.742, −2.0582, 0.10)`, ground 16.877|`-686.36/-887.12/3`, `maren-1` 2023 `two`, grey, `aero`|
|WIDE|camera (−693.90, 24.30, −877.20) to (−686.36, 17.20, −887.12), 55°|the same car, with `-686.37/-898.40/3`, `corvin-1` 2019, black, behind it|
|DOOR|`go(−637.369, −705.325, 0.3286, 0.10)`, ground 17.761|driver's door of `-637.91/-706.90/3`, `maren-1` 2024 `two`, black, with at least 59 m free ahead of the car, which fall 1.1 m over the first 15 m and are then level|
|CORVIN|`go(−672.982, −800.190, 1.0816, 0.10)`, ground 16.054|`-677.93/-802.82/3`, `corvin-1` 2022 `two`, blue|
|PAIR|camera (−680.40, 23.40, −792.50) to (−680.40, 16.20, −801.50), 55°|the same car and `-682.88/-800.24/3`, `farrow-2` 2018, blue, side by side|
|KESTIN|`go(−709.941, −729.034, 1.0991, 0.10)`, ground 15.817|`-714.93/-731.58/3`, `kestin-1` 2024 `one`, silver|
|LOT|camera (−700.00, 40.00, −722.00) to (−727.50, 15.40, −751.00), 56°|seven electric cars in one lot of the research park, with others farther off|
|FULL|camera (−727.52, 17.90, −738.43) to (−727.52, 16.70, −838.43), 56°|the worst view, 2.50 m above ground|
|WALK|`go(−518.16, −934.89, 1.8326, 0.10)`, ground 16.398, then 134 m along that heading|11 electric cars ahead, 139 m of open ground|
|ROAD|`go(195.923, 1258.799, −1.4040, 0.10)`, ground 3.855|left of a car that `road({lane: 11, s: 203, speed: 0})` puts on University Avenue West at (197.74, 1258.17)|

1. **Milestone 1, player view.** FRONT. The grey car has a closed nose, four handles level with the skin, five headrests through the glass and four tyres 0 to 20 mm into the asphalt. `config` returns `maren-1`. The car's position is within 1 mm of (−686.359, −887.119) and its yaw is 0.4533.
2. **Milestone 1, wide view.** WIDE. The car has one contact shade, scaled to 4.751 m, and touches no neighbour. Run the asset check: at most 24,000 + 4 × 1,500 triangles at L0, no zero-area face, no lettering, every part range, joint and socket named, and no part or socket called `exhaust` or `fuel-door`. For body numbers 0 to 3 the size table equals the old literals exactly.
3. **Milestone 1, edge case.** FRONT. Let the test runner hold the body's file unanswered with a Playwright route and do not wait for `ready()`. The old sports car stands there in grey at first sight, and its solid box is already 4.751 m long. 8 s after the request one fault is logged. Release the route. The retry starts at 38 s. Turn away for 1.2 s at 45 s: only then the new body is there. No frame shows both or neither.
4. **Milestone 2, player view.** FRONT, `force` to `one`, `two` and `quick` in turn. The first two look alike. `quick` has red callipers, `sport` wheels and a 25 mm trunk lip, and its body is 10 mm lower. No part of another version shows.
5. **Milestone 2, wide view.** WIDE at 12:00 on 13 November 2026, 14 November 2026 and 29 April 2027, with `still(true)` after each pin. The grey car has `aero`, then `steel` with ten round holes, then `aero`, because 20 October + 25 days and 1 April + 28 days. The wheel radius is 0.362 m each time.
6. **Milestone 2, edge case.** FRONT, looking at the car while the clock is pinned at 13 November 2026, 23:59 and then at 14 November, 00:00. The wheels stay. Turn 180° for 1.2 s and back: they are steel. In Node, drive draws of 0.1499, 0.15, 0.8999 and 0.90 for `maren-1` give `one`, `two`, `two` and `quick`.
7. **Milestone 3, player view.** WALK, standing still, looking ahead. `audit()` lists the 11 electric cars ahead, among them `-582.04/-907.45/3` and `-630.68/-926.83/3`. The first still shows the old sports car with the new box, as `solane-1` is not built yet.
8. **Milestone 3, wide view.** LOT. Seven cars in this lot are electric: `-714.93/-731.58/3`, `-737.58/-758.68/3`, `-722.50/-766.08/3`, `-735.28/-753.70/3`, `-710.24/-766.14/3`, `-727.52/-738.43/3` and `-744.29/-736.39/3`. In Node `audit.mjs` prints every count in Coverage, among them 184 drawn, 183 electric and 58 in `tech`, 6.0% against 2.5% on the streets. The rebuilt streaming pack holds the same 183.
9. **Milestone 3, edge case.** Car `-763.60/-805.99/3` draws 0.1029, below 0.139, but stays a sports car, because all seven offsets fail. `-670.52/-880.76/3` in a `tech` lot draws 0.9109 and also stays. In Node, without `areas.json`, one fault is logged and the counts are the same. There `handling()` of the 6,663 cars gives 1,226 electric with `fleet` off and 183 with it on, and `worn` and `rare` are the same both times.
10. **Milestone 4, player view.** CORVIN. The blue car is low, with a blank nose and one arc from hood to tail. From `go(119.296, −577.813, −2.0628, 0.10)`, ground 7.224, the grey `corvin-2`, `124.23/-575.17/3`, has slimmer lamps and a sharper nose.
11. **Milestone 4, wide view.** WIDE with the grey car forced to `maren-1`, `maren-2`, `corvin-1` and `corvin-2` in white with `aero`. Lengths of the shell are 4.751, 4.790, 4.694 and 4.720 m within 1 mm, and roofs 1.624, 1.624, 1.443 and 1.441 m. Only `maren-2` has a bar over the nose.
12. **Milestone 4, edge case.** `go(1320.667, 807.418, 1.1875, 0.10)`, ground −4.642, the black `maren-2`, `1315.47/805.32/3`, on a slope. Every tyre sinks 0 to 20 mm. `remove` its glass roof: only that opening is empty, at L0, L1 and L2, and it stays empty after leaving to 220 m and returning.
13. **Milestone 5, player view.** KESTIN: square shape, one diagonal crease, square lamp cells. Then `go(−577.115, −904.790, 1.0763, 0.10)`, ground 16.320: the rear of the white `solane-1`, `-582.04/-907.45/3`, with a bar that arches from wheel to wheel.
14. **Milestone 5, wide view.** LOT. The two silver `stratton-1`, the `kestin-1` and the `brandt-1` have their own bodies. `brandt-1` is 1.639 m tall and `kestin-1` has a wheelbase of 3.000 m, each within 1 mm.
15. **Milestone 5, edge case.** `go(745.846, 476.851, 2.7078, 0.10)`, ground −5.293, the grey `brandt-1`, `743.49/481.93/3`. Ask for a `quick` version. It is refused with a reason and the car stays as it is. On the asset rig all four bodies' tyres clear the arch by 0.05 m at 0.10 m compression and 35° lock.
16. **Milestone 6, player view.** `go(−691.915, −947.448, 1.0766, 0.10)`, ground 17.689, the grey `wickett-1` of 2020. `go(−401.450, −1106.148, −2.0350, 0.10)`, ground 14.525, the silver `farrow-1` of 2015 with the charge door in the nose. All have ordinary handles.
17. **Milestone 6, wide view.** PAIR: the `farrow-2` is 4.480 m long and 0.122 m taller than the `corvin-1` beside it. Then take all 13 bodies in silver on the grey car's place in WIDE. A person who has read the table of bodies names at least 11 of 13.
18. **Milestone 6, edge case.** Run `compare.mjs` for all 13 bodies beside the current `sedan.glb`. It gives 13 pairs, each marked "provisional". When `art-reference-set` has an approved sedan, repeat with its limits. `wickett-3` is 0.161 m longer than `wickett-2` and alone has roof rails.
19. **Milestone 7, player view.** DOOR. Press E: the dialog is headed "Electric crossover". Choose "Get keys · $12": cash goes from $45 to $33 and the player is seated in the same step, with at least 0.04 m between head and roof. Press E to get out. The door turns on its hinge 0.9755 m ahead of the car's centre and reaches 1.14 rad at 0.34 s, the player is outside at 0.92 s and it is shut at 1.30 s, each within 0.03 s. The handle stays flush.
20. **Milestone 7, wide view.** WIDE, `door` on all four doors, hood and liftgate to their limits and `port(key, true)`. No panel passes through another by more than 2 mm. Under the hood is a 117 L tub and no engine. The charge door stands at 1.75 rad on the left rear corner. In Node `chargeSpec` gives 75,000 Wh, 250,000 W at 40% charge and 20 °C, `1 − 1.7 × 0.3` = 49% of that at 80%, or 122,500 W, and half of each at −11 °C.
21. **Milestone 7, edge case.** ROAD with `body: 'maren-1'`. Press E. The hand is on the bar at 0.50 s, not on the skin, the bar moves until 0.68 s and the door starts at 0.72 s. Press S at 0.90 s: door and bar go back along the same path. Repeat with `iced: true`: knocks at 0.60 and 0.80 s, the bar moves from 1.00 to 1.18 s, the door starts at 1.22 s and "Pull driver out" appears at 2.36 s. With `wickett-1` and `iced` the door starts at 0.72 s. All times within 0.03 s. In Node `iced` is true for 0.2 mm of freezing rain at −1 °C and 1 cm of snow at −1 °C, and false for that snow at −8 °C.
22. **Milestone 8, player view.** Seated in the car of DOOR, fallback handling. Hold W for 2.00 s, then release. Speed at release is 12.52 m/s after 12.67 m, and the car slows by itself and stops after another 37 m, in all 49.9 m within 8%, inside the 59 m that are free. The brake lamps are on from the release until the car has slowed to 1.07 m/s. `trace()` shows no shift or pause. Once `hills-and-slopes` ships, add its force on the first 15 m.
23. **Milestone 8, wide view.** Camera (−637.00, 25.00, −697.00) to (−637.90, 17.70, −706.90), 55°. `force` the car to each of the seven rows and hold W for 1.00 s. Speeds are 3.59, 4.37, 4.98, 6.75, 4.78, 6.36 and 9.10 m/s within 8%, in the order of the handling table.
24. **Milestone 8, handling bench.** With `vehicle-handling-physics` installed and its `kW` and `lift` columns, `bench` gives 0–100 km/h in 11.42, 7.93, 6.00, 4.43, 7.25, 5.12 and 3.51 s and 50–0 in 11.1, 10.9, 9.9, 9.8, 9.9, 9.9 and 9.2 m within 5%. Lifting off at 50 km/h brings `ev-tall-all` to 5 km/h in 6.3 s over 46 m within 5%. At a light beside `sedan`, `ev-tall-all` reaches 50 km/h 1.48 s sooner. Without that item this check waits.
25. **Milestone 8, edge case.** In Node run `batteryStep` for `ev-tall-all` at a steady 22.22 m/s. At 20 °C one hour takes 11,785 Wh, at −11 °C 14,975 Wh, each within 1%, and `rangeKm` at −11 °C is 72% of that at 20 °C within 1 point. At 4.9% charge torque is 0.4 of normal, at 0 it is 0 and `stopRequest` still works. A pack at 98% takes nothing back. `NaN` is refused.
26. **Milestone 9, player view.** ROAD with `road({lane: 11, s: 150, speed: 2.78, body: 'maren-1', drive: 'two'})`, 10 km/h, coming past the player. A listener hears a soft two-note hum and tyres and no engine. `sound` reports a tone of 360 Hz. Repeat at 11.1 m/s, 40 km/h: the tone's gain is 0 and only the tyres are heard. A generic sedan (`body: 0`) still has its engine note at both speeds. Then drive the car of DOOR: `sound` reports the same tone at 10 km/h and none at 40, and a driven generic car stays silent.
27. **Milestone 9, wide view.** LOT on 15 January 2027, 08:00, at −12 °C through `walk.environmentQA.capture({celsius: -12})`, with all seven cars `powered` and `occupied` through `force`. No vapour rises from any of them. A generic sedan started beside them has a white plume when `vehicle-effects` is installed. Without it, check that `handling(car).electric` is true for the seven.
28. **Milestone 9, edge case.** In Node `voice` at 0, 10, 24, 27, 30 and 31 km/h gives a tone of 300, 360, 444, 462, 480 Hz and none, with a fade of 1, 1, 1, 0.5, 0 and 0. A 2019 `corvin-1` has no tone. A 2020 one and a 2012 `farrow-1` have it. In reverse the tone beats at 1 Hz. When the driver leaves, the tone stops within 0.2 s.
29. **Milestone 10, player view.** ROAD at 22:30 with a `kestin-1`, stopped. Its cells glow and the low beams light the road. Press E at each prompt until seated. Body, paint, wheels and charge are the same before, during and after, and the key is `driver/<id>`. Its `rise` handle is out at 0.60 s and back in 2.35 s after the door is shut.
30. **Milestone 10, wide view.** From (205.70, 12.31, 1250.20) towards (197.74, 3.93, 1258.17), 55°, at 22:30, with `road({lane: 11, s: 170, speed: 5, body})` for `maren-2`, `solane-1`, `stratton-1` and `brandt-1` in turn. Each rear bar has the length of the table within 10 mm. Brake lamps are clearly brighter than the bars. The wheels turn at 5 / 0.362 = 13.8 rad/s within 1%, not at the 14.7 of today's 0.34 m.
31. **Milestone 10, edge case.** In Node, IDs 0 to 2,999, all taken as body 3, give 275 pickups, 1,075 midsize and 669 electric cars, 154 of them `corvin` and 246 `maren`. At noon on a Tuesday the constructor's 396 drivers include 7, the first with ID 15.
32. **Milestone 11, player view.** WALK, holding W for 134 m, recorded. No car changes visibly, and no light bar gets shorter or dimmer. At the end compare `auto` with every car at level 0: no colour channel differs by more than 1/255 and covered pixels are identical.
33. **Milestone 11, wide view.** FULL. `stats()` reports 21 ± 2 electric cars in the picture and 7 shadow casters. Repeat the comparison of check 32 here, at 12:00 and at 22:30, and with a car 1 m before and after each switch distance, going in and out. If this fails, record longer distances.
34. **Milestone 11, performance.** FULL with `hold` for 60 s and `still(false)` on the two reference devices of `performance-budget` after a 10 s warm-up. The item stays within 40 calls and 350,000 triangles, 0.8 ms and 1.6 ms p95, and 33.55 MB and 16.78 MB.
35. **Milestone 11, edge case.** Stand at FRONT, where 35 electric cars stand within 206 m. `force` 35 of the 118 other body 3 cars there to `maren-1` and set `level` 2 for all 70. All are in the L2 batch, which grows once from 64 to 128, and no car is missing for a frame.
36. **Milestone 12, player view.** DOOR. Buy the key with E, drive 5 m ahead, get out, save and reload. Body, paint, version, wheels and charge are identical, and the car stands within 0.02 m of where it was left, on the ground. Change the year table in a test copy and reload: the owned car is unchanged. A save from before this item that owns `-682.11/-824.07/1`, a utility with the old electric roll that no other draw takes, still gives `electric: true` for it.
37. **Milestone 12, wide view.** No Kitchener page exists yet. In Node, resolve 1,000 made-up body 3 cars with x = 25 × (i mod 40) and z = 3,000 + 40 × ⌊i / 40⌋, written with two decimals, once with the chance of N2H and once with that of N2L. 70 go to the pickup draw and 158 to midsize both times, and exactly 71 and 105 are electric. Render ten on the asset rig.
38. **Milestone 12, edge case.** `delay('maren-1', 9)` and `reject('kestin-1')`, then reload and go to FRONT without waiting for `ready()`. The first body appears after its late arrival, once out of view. At KESTIN the second never does, and the old car keeps its new box. Call `walk.things.stop()` and await `walk.things.restart()` ten times: geometries, textures, listeners, sound sources and bound cars return to the same numbers.

## Out of scope

- Final fictional names and badges: `fictional-vehicle-makes`.
- All vehicles and segment shares, and plug-in hybrids: `vehicle-catalogue`.
- Electric pickups: `full-size-pickups`. Luxury electric cars: `luxury-cars` and `luxury-suvs`.
- Charging stations, cables, plugs, prices and queues: `ev-charging`.
- New stalls and who parks when: `parked-vehicles` and `traffic-population-mix`.
- Detailed interiors: `vehicle-interiors`.
- Final recordings: `vehicle-audio`. Lamp optics: `vehicle-lights`. Vapour: `vehicle-effects`.
- Battery fires: `vehicle-fire`. Dents: `vehicle-damage-and-deformation`.
