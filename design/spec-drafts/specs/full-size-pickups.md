# Full-size half-ton pickups

## Summary

Waterloo and Kitchener get their most common new vehicle, the half-ton pickup. Four fictional truck lines cover model years 2008 to 2026 in eight generations, with regular, extended and crew cabs and three bed lengths, for 38 real cab and bed combinations. Work trucks wear steel wheels, black plastic and a crossbed toolbox, and luxury trucks wear chrome, 20-inch wheels and brighter lamps. Every truck has a real open bed, a tailgate that drops, opening doors and a collision shape that matches. They weigh 1,850 to 3,080 kg, pull hard, lean and need several metres more than a sedan to stop. A repeatable pass turns 546 of the 6,663 parked cars in today's map into pickups, and the same draw supplies traffic and household trucks. One line carries the theft appeal behind Ontario's second most stolen vehicle of 2024.

## References

I read the web pages below on 23 and 24 December 2026. Where I only saw a search excerpt, the entry says so. I could not run the game, a browser or Blender on this computer. Every count comes from a Node script that builds the current map through [the test world](../../tests/world.mjs), and every handling figure comes from a separate Node prototype. The parked pass was written twice, and its counts below are from the second, more exact version. No acceptance check has been run.

**Sales, use and theft**

- [Guide Auto, 10 January 2025](https://guideautoweb.com/en/articles/77027/top-10-best-selling-vehicles-in-canada-in-2024): 2024 Canadian sales were 133,857 F-Series, 59,912 Sierra, 56,992 Ram and 52,078 Silverado, heavy-duty trucks included. That is 302,839 trucks and shares of 44.2%, 19.8%, 18.8% and 17.2%. Take the split between lines.
- [Guide Auto, 17 January 2026](https://www.guideautoweb.com/en/articles/80882/top-10-best-selling-vehicles-in-canada-in-2025): 138,470 F-Series in 2025, still first of all vehicles, with Ram down 25% to 42,759. Take the lower share of the newest Line B trucks.
- [Statistics Canada table 23-10-0308](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=2310030801), 2025 Ontario registrations, as used by [traffic population mix](traffic-population-mix.md): pickups are 13.5% of light vehicles. Take the total share.
- [CTV News, 18 November 2025](https://www.ctvnews.ca/toronto/article/this-suv-was-the-most-stolen-vehicle-in-ontario-last-year-report/): 1,159 Ram 1500s were stolen in Ontario in 2024, second to 1,309 CR-Vs, and the 2022 model year was taken most. Nationally 2,018 of 521,734 insured Ram 1500s were stolen, or 0.39%. Take the theft rate.
- [CP24, 10 November 2026](https://www.cp24.com/news/canada/2026/11/10/this-popular-vehicle-was-the-most-stolen-car-in-canada-last-year-report-finds/), excerpt: in 2025 the Ontario list was led by the CR-V at 1,598 and the Civic at 1,041. The Ram's second place is therefore a 2024 fact and the game must date it.
- [City of Waterloo, 15 August 2023](https://www.waterloo.ca/news/posts/new-electric-truck-joins-waterloo-s-zero-emissions-fleet/): a fully electric F-150 is the city's road patrol unit and covers about 35,000 km a year. Take the electric crew cab.

**Shape and size**

- [2024 F-150 technical specifications](https://fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2024/specs/2024-Ford-F-150-Technical-Specs.pdf), Ford, 2024: lengths, wheelbases, cab heights, front bumper to back of cab, bed sizes, tailgate height, tyres, wheels, gear ratios and seat counts. This is the main size source for Line A.
- [2027 Ram 1500 specifications](https://s3.amazonaws.com/chryslermedia.iconicweb.com/mediasite/specs/2027_Ram_1500_SPt3aa1219tvbcrqeo4a6f8igd6s.pdf), Stellantis, 2026: the same for Line B, plus tailgate opening, fuel tanks and three engines.
- [Silverado 1500 double cab, 2016](https://www.auto-data.net/en/chevrolet-silverado-1500-iii-facelift-2016-double-cab-standard-box-5.3-v8-ecotec3-355hp-automatic-6-speed-33643): 5.843 × 2.032 × 1.876 m, wheelbase 3.645 m, 2,260 kg, 519 Nm, 98 L. The [crew cab page](https://auto-data.net/en/chevrolet-silverado-1500-iii-facelift-2016-crew-cab-standard-box-5.3-v8-ecotec3-355hp-4wd-automatic-21256) gives 6.085 m and 3.886 m, from an excerpt.
- Wikipedia size tables for the [F-Series twelfth](https://en.wikipedia.org/wiki/Ford_F-Series_(twelfth_generation)), [thirteenth](https://en.wikipedia.org/wiki/Ford_F-Series_(thirteenth_generation)) and [fourteenth generations](https://en.wikipedia.org/wiki/Ford_F-Series_(fourteenth_generation)), the [Ram pickup](https://en.wikipedia.org/wiki/Ram_pickup) and the [Silverado](https://en.wikipedia.org/wiki/Chevrolet_Silverado): the older generations and curb weight ranges.
- [F-150 Lightning](https://en.wikipedia.org/wiki/Ford_Lightning) and [Ford's 2023 sheet](https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2023/specs/2023-Ford-F-150-Lightning-Technical-Specifications.pdf), excerpts: 5.910 m long, wheelbase 3.696 m, 98 to 131 kWh, 6,015 to 6,893 lb and 100 km/h in about 4.5 s.
- [Weather Guard cross box](https://CARiD.com/weather-guard/cross-tool-boxes.html), excerpt: 71.5 × 20.25 × 18.5 in and 11.3 cu ft. Take the toolbox.
- [Ram split tailgate](https://www.slashgear.com/1690841/dodge-ram-1500-multifunction-tailgate-features/), excerpt: 60/40 doors that swing 88° and carry 2,000 lb when flat. Take the load rating. The split gate itself is out of scope.

**Weight, power and stopping**

- [Cars.com, 17 February 2016](https://www.cars.com/articles/texas-truck-showdown-2016-mpg-braking-452980): 60 mph to 0 in 136.8 ft (Silverado), 140.2 ft (F-150) and 147.3 ft (Ram). With 1,500 lb of salt they needed 142.9, 140.1 and 157.7 ft. Multiplying by 0.3048 and (100/96.56)² gives 44.7, 45.8 and 48.2 m from 100 km/h. Take the braking band.
- [Cars.com, 9 December 2024](https://www.cars.com/articles/refreshed-2025-ram-1500-runs-away-with-full-size-pickup-challenge-win-496318): a 540 hp luxury Ram reached 60 mph in 4.75 s and cost US$90,505. Take the turbo row.
- [Vehicle handling physics](vehicle-handling-physics.md): the `pickup` row, its 43.0 m stop from 100 km/h and the 38.3 m of `sedan`. Keep that row unchanged.

**Prices**

- [Auto123, 2026](https://www.auto123.com/en/specs/ford/f-150/ford-f-150-2026-xl-2wd-reg-cab-65'-box-481795/), excerpt: C$56,190 for a regular cab work truck, and [a Manitoba dealer](https://www.dauphinford.ca/showroom/new-2026-ford-f-150-dauphin-manitoba-c1y2026m59mo506d3493smo/) lists C$52,690 with the 8 ft bed.
- [CarGurus Ontario](https://www.cargurus.ca/Cars/l-Used-2016-Ford-F-150-London-c24997_L412506), excerpt, 2026: 2016 trucks average about C$21,000. A 2021 luxury crew cab with 122,083 km was listed at C$38,395 in Waterloo.

**The current game**, read at `e18b1ca4`: [car placement](../../src/stalls.ts), [car drawing](../../src/motors.ts), [traffic](../../src/traffic.ts), [contact sizes](../../src/road-contact.ts), [cabins](../../src/cabins.ts), [wheels](../../src/things/physics-and-ragdoll/wheels.ts) and the [car generator](../../tools/vehicles.py). There are four car bodies, of 14,080 to 14,552 triangles, and no pickup. Body numbers 0 to 3 index literal arrays across the code, so an array read with a truck number gives `undefined` and then `NaN`. In the shipped game parked cars come from [the streaming pack](../../tools/things/world-streaming/queries.mjs), built ahead of time, and [local.ts](../../src/things/world-streaming/local.ts) attaches them page by page.

## Player experience

A pickup is recognisable at 200 m. The hood is flat and high, the cab is a tall box, the bed is a lower box with daylight above it, and the wheels are large with clear air over the tyres. Beside a sedan the hood reaches a standing person's chest and the roof is about half a metre above the sedan's.

Up close the four lines are different trucks. Line A has square shoulders and C-shaped lamps. Line B has a sloped nose, a dropped fender line and a heavy bumper. Lines C and D share a body but have different faces, because they are two makes of one manufacturer. The player can also read the owner. A work truck has silver steel wheels, a black grille and bumpers, a dented bed and a diamond-plate toolbox behind the cab. A luxury truck has a chrome grille, chrome handles, large bright wheels, a bed cover and no scratches in the bed.

The bed is a real space. Rain, snow and light enter it. The player can see its floor and wheel boxes over the side. When the tailgate is down it is a flat shelf at mid-thigh height.

Behind the wheel the player sits higher than in any car and looks over sedan roofs. The truck launches hard, the nose rises, the body leans in corners and rocks once after a stop. A driver who brakes at a sedan's marker hits the car in front. In that crash the truck keeps most of its speed and the sedan takes most of the change.

A bad version is a stretched SUV with a hole in it, a bed painted black on top, a truck that floats inside its parking space lines, or a row of identical trucks.

## Behaviour and numbers

Sizes without a source in this section are chosen by proportion from the listed sheets, so that every body follows the same rules.

### Lines and generations

The four lines use working IDs that never appear on screen. `fictional-vehicle-makes` supplies names, badges, wordmarks and grille emblems. The mapping to real trucks is only for proportions.

|Line|Make key|Real proportions|Share|Reason|
|---|---|---|---|---|
|A|`detroit-1`|F-150|45%|44.2% of 2024 sales|
|B|`detroit-2`|Ram 1500|19%|18.8%|
|C|`detroit-3-first`|Silverado 1500|19%|17.2%, raised to keep the twins close|
|D|`detroit-3-second`|Sierra 1500|17%|19.8%, lowered because more Sierras are heavy-duty, chosen|

|Generation|Model years|Lines|Width m|Roof m|Share within the line|
|---|---|---|---|---|---|
|a1|2008–2014|A|2.004|1.930|25%|
|a2|2015–2020|A|2.030|1.954|35%|
|a3|2021–2026|A|2.030|1.958|40%|
|b1|2008–2018|B|2.018|1.945|45%|
|b2|2019–2026|B|2.062|1.972|55%|
|c1|2008–2013|C, D|2.032|1.874|25%|
|c2|2014–2018|C, D|2.032|1.876|35%|
|c3|2019–2026|C, D|2.062|1.920|40%|

Real generations start in 2007 or 2009, and the older body of Line B was sold until 2024. The game starts each oldest body at 2008 so every model year has one body. Age shares are chosen so that about a third of trucks are from each of 2008–2014, 2015–2020 and 2021–2026. The model year is a uniform draw inside the generation.

### Cabs and beds

Each cell is length / wheelbase in metres. Widths and lengths exclude mirrors. Mirrors add 0.20 m each side, from 95.7 in overall against 79.9 in.

|Generation|Regular 6.5 ft|Regular 8 ft|Extended 6.5 ft|Crew 5.5 ft|Crew 6.5 ft|
|---|---|---|---|---|---|
|a1|5.413 / 3.200|5.885 / 3.683|5.890 / 3.683|5.890 / 3.683|6.198 / 3.988|
|a2|5.316 / 3.109|5.789 / 3.584|5.890 / 3.683|5.890 / 3.683|6.190 / 3.983|
|a3|5.319 / 3.119|5.794 / 3.594|5.893 / 3.693|5.893 / 3.693|6.195 / 3.993|
|b1|5.309 / 3.061|5.867 / 3.569|5.817 / 3.569|5.817 / 3.569|6.043 / 3.795|
|b2|none|none|5.801 / 3.570|5.903 / 3.672|6.129 / 3.898|
|c1|5.222 / 3.023|5.703 / 3.378|5.847 / 3.645|5.847 / 3.645|6.088 / 3.886|
|c2|5.220 / 3.023|5.700 / 3.378|5.843 / 3.645|5.843 / 3.645|6.085 / 3.886|
|c3|5.357 / 3.213|5.829 / 3.546|5.885 / 3.746|5.885 / 3.746|6.126 / 3.988|

The b1 and c1 long crew cabs are derived by adding the bed difference to the short crew cab: 5.817 + 0.226 = 6.043 and 5.847 + 0.241 = 6.088. That makes 7 generations × 5 combinations + 3 = 38 bodies. The current Line B has no regular cab, as in the real range.

Place parts along the truck with these rules, measured from the front bumper. The front axle is at 0.950 m on Line A and 0.980 m on the others, and the rear axle is one wheelbase behind it. The cab ends at `length − bed floor − 0.236 m`. For a3 this gives 5.319 − 2.004 − 0.236 = 3.079 m, 3.653 m and 3.953 m, against 3.078, 3.653 and 3.952 m on the Ford sheet.

|Bed|Floor length A / B / C, D m|Depth m|Between wheel boxes m|Volume L|
|---|---|---|---|---|
|5.5 ft|1.704 / 1.711 / 1.775|0.543|1.285 (A), 1.295 (others)|1,495 (A), 1,523 (others)|
|6.5 ft|2.004 / 1.937 / 2.004|0.543|same|1,764 (A), 1,736 (others)|
|8 ft|2.479 / 2.497 / 2.479|0.543|same|2,192|

The bed floor is 0.880 m above the ground and the rails are at 0.880 + 0.543 = 1.423 m. The tailgate opening is 1.525 m wide. The bed is 1.687 m wide above the wheel boxes. The Line C and D 6.5 and 8 ft floor lengths copy Line A, chosen because the sources give only their short bed. Track is 1.725 m in front and 1.735 m at the rear, and minimum ground clearance is 0.21 m, or 0.25 m on the off-road trim.

### Doors, seats and tailgate

- Regular cabs have two doors and 3 seats. Extended cabs have four doors and 5 seats. Crew cabs have four doors and 5 seats, or 6 with the work trim's front bench.
- Front doors hinge 1.55 m behind the front bumper. They are 1.05 m long on crew cabs and 1.20 m on the others. They open to 1.14 rad in 0.70 s, matching the framework's left door sweep.
- Rear crew doors are 0.88 m long and open to 1.14 rad. Extended rear doors are 0.60 m long. On a1, a2, a3 and c1 they hinge at the back and open only while the front door on that side is past 0.5 of its travel. On b1, b2, c2 and c3 they hinge at the front.
- The driver's hip is 1.42 m behind the front axle, 0.46 m left of centre and 1.02 m above the ground, all chosen from the leg room in the sheets. A rear crew hip is 0.97 m further back and an extended one 0.75 m.
- The tailgate turns about the rear edge of the bed floor from 0 to π/2 rad. It drops in 0.55 s on a1, b1 and c1, which have no damper, and in 1.60 s on the others. It closes in 0.90 s. These times are chosen from the presence of a damper. Open, its inner face is level with the floor and carries 907 kg.
- An opening tailgate needs 0.56 m of clear space behind the bumper. If anything solid enters that space the gate stops there, holds for 0.30 s and returns to closed. A person in the space is touched by the gate at no more than 1.0 m/s and pushed aside by the person solver, and the gate stops.

### Trims and equipment

|Trim|Old bodies a1, b1, c1|Newer bodies|Wheels|Look|
|---|---|---|---|---|
|`work`|30%|22%|17 in silver steel, tyre 245/70R17, radius 0.387 m|black grille, bumpers, handles and mirrors; vinyl bench; halogen lamps|
|`mid`|45%|40%|18 in five-spoke alloy, 275/65R18, 0.407 m|body-colour handles, chrome bumpers, cloth seats|
|`offroad`|8%|13%|18 in dark alloy, all-terrain 275/65R18, 0.407 m|black trim, tow hooks, skid plate, rides 0.04 m higher|
|`luxury`|17%|25%|20 in bright alloy, 275/60R20, 0.419 m|chrome grille, bumpers, handles, mirror caps and window line; leather; projector or LED lamps|

Regular cabs are never sold as `offroad` or `luxury` in this game, so those draws become `mid`. Tyre radii follow from the size: 17 × 25.4 / 2 + 245 × 0.70 = 387 mm.

A work truck carries a crossbed toolbox with probability 45%, a ladder and headache rack 12%, a bed cap 5% and nothing 38%. Other trims have a soft bed cover 30%, a cap 6%, a toolbox 6% and an open bed 58%. The toolbox is 1.816 × 0.514 × 0.470 m, rests on the rails against the cab, holds 320 L and has one lid that opens 1.2 rad about its front edge. Running boards appear on 40% of `mid`, 90% of `luxury` and 10% of `work` trucks. All trucks have a receiver hitch with its square centre 0.48 m above the ground, and 55% carry a ball. These shares are chosen because no Ontario survey was found.

### Colour and condition

Keep the coat already drawn for the parked or moving car. A work truck becomes fleet white `#eef2ef` with probability 45%, because contractor and municipal fleets buy white. Bumpers, grilles and lower cladding never take the coat colour on `work`.

Age sets wear through material-library levels: clean below 20, used from 20 to 84 and worn from 85. The starting level is `clamp(5 × age + 25 if work − 10 if luxury + 20 × (draw − 0.5), 0, 100)`, with age in whole years. A new luxury truck gives 0 and an 18-year-old work truck gives 100. Steel bodies a1, b1, b2, c1, c2 and c3 show rust on the wheel arches, rockers and tailgate edge above 60. Line A from 2015 has an aluminium body and never rusts on body panels. Bed scratches show at 20 levels below the body threshold, because beds are used harder.

### Mass

Mass in kg is the generation value plus the cab, drive and trim terms. All are chosen inside the published curb weight ranges.

|a1|a2|a3|b1|b2|c1|c2|c3|
|---|---|---|---|---|---|---|---|
|2,520|2,240|2,330|2,440|2,480|2,400|2,405|2,360|

Regular 6.5 ft is −260 and regular 8 ft −215, extended −60, crew 5.5 ft 0 and crew 6.5 ft +40. Trucks on the `half-ton-v6` row and all regular cabs are rear-drive, −90, and all others have four-wheel drive. `work` is −40 and `luxury` +130. The lightest gas truck is a2 regular work: 2,240 − 260 − 90 − 40 = 1,850 kg, against a published minimum of 1,846 kg. The heaviest gas truck is an a1 luxury long crew: 2,520 + 40 + 130 = 2,690 kg. The electric truck is 2,950 kg plus its trim term, so 2,910 to 3,080 kg.

### Power and stopping

The existing `pickup` row in vehicle-handling-physics stays exactly as it is. Add five rows with `register`. Values not listed copy `pickup`.

|Row|m|wb|front|h|R|μ|brake|CdA|gov|drive|T Nm|redline|launch|conv|shift|eff|final|gears|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|`half-ton-v6`|2,090|3.119|0.58|0.72|0.387|0.92|0.93|1.20|160|0|413|6,000|2,100|1.7|0.55|0.84|3.42|4.03/2.36/1.53/1.15/0.85/0.67|
|`half-ton-old`|2,390|3.645|0.58|0.76|0.395|0.88|0.86|1.35|160|0.35|458|5,800|2,000|1.8|0.70|0.78|3.73|3.06/1.63/1.00/0.70|
|`half-ton-v8`|2,510|3.672|0.57|0.76|0.405|0.92|0.92|1.20|172|0.35|556|5,800|2,300|1.6|0.45|0.85|3.55|4.71/3.14/2.11/1.67/1.29/1.00/0.84/0.67|
|`half-ton-turbo`|2,640|3.672|0.57|0.76|0.419|0.92|0.93|1.15|190|0.35|707|6,100|2,400|1.6|0.35|0.86|3.55|as `half-ton-v8`|
|`half-ton-electric`|2,950|3.696|0.50|0.66|0.407|0.92|0.98|1.20|175|0.50|1,050, 400 kW|none|0|1|0|0.93|9.45|1|

The electric row uses curve `motor` and `spin` 1.2. The handling spec fixes its motor at 300 kW in code, not in a column, so milestone 7 also adds an optional `kW` value to that code, 300 by default and 400 here. Until it exists the electric figures below cannot be met. Torques follow the sheets: 365 to 413 Nm for a base V6, 519 to 556 Nm for a V8, 707 Nm for the strong turbo six. Drag, efficiencies, brakes and governors are chosen so the results land in the published bands.

I wrote a longitudinal prototype of the published model, without its lateral or suspension parts. On the unchanged `pickup` row it gives 2.19 s, 6.67 s and 43.6 m, against 2.19 s, 6.65 s and 43.0 m in the handling spec. Loaded and cornering figures are not in it. Allow ±6% on every figure in this table.

|Row|0–50 s|0–100 s|Top km/h|50–0 m|100–0 m|
|---|---|---|---|---|---|
|`pickup`|2.19|6.67|172|11.1|43.6|
|`half-ton-v6`|2.89|8.05|160|11.5|45.3|
|`half-ton-old`|3.44|10.02|160|12.0|47.1|
|`half-ton-v8`|2.07|6.92|172|11.3|44.4|
|`half-ton-turbo`|1.74|5.49|190|11.2|44.2|
|`half-ton-electric`|1.97|4.58|175|10.9|42.3|

All stops are inside or just under the 44.7 to 48.2 m measured on real trucks, and all are longer than the sedan's 38.3 m. `half-ton-old` needs 47.1 − 38.3 = 8.8 m more, almost two car lengths.

Choose the row in this order. Electric trucks use `half-ton-electric`. On a1 and c1, regular work trucks use `half-ton-v6` and all others `half-ton-old`. On the remaining bodies `work` uses `half-ton-v6`, `luxury` on a3 or on b2 from 2025 uses `half-ton-turbo`, Line A uses `pickup` and the rest use `half-ton-v8`. Then call `modify(handle, {mass: truck mass / row mass})`. The smallest ratio is an a2 regular `mid` truck on `pickup`, 1,890 / 2,475 = 0.764. The largest is a b2 long crew work truck on `half-ton-v6`, (2,480 + 40 − 90 − 40) / 2,090 = 1.144. All are inside the allowed 0.5 to 2. Brakes scale with row mass, so stopping distances stay close to the table. Wheelbase and wheel centres come from the body, not from the row.

### Collisions

Both bodies always move according to their masses. A b2 crew `mid` truck is 2,480 kg. Today's game sedan is 1,480 kg in `wheels.ts`, and vehicle-handling-physics makes it 1,305 kg. With the second value, a truck at 50 km/h (13.89 m/s) that stays in contact with the stopped sedan ends at 13.89 × 2,480 / 3,785 = 9.10 m/s. The sedan gains 9.10 m/s and the truck loses 4.79 m/s. When the sedan hits the stopped truck, both end at 13.89 × 1,305 / 3,785 = 4.79 m/s. The shared solver adds bounce, friction and spin. A parked truck takes the same impulse once it wakes. A person or small prop hitting a parked truck does not move it visibly.

### Fuel, price and theft data for other items

- Tank: 87 L for a Line A regular 6.5 ft, 136 L for other Line A trucks, 98 L for Lines B, C and D and 125 L for Line B luxury. The electric pack is 131 kWh gross with 123 kWh usable, chosen.
- New price in 2026 dollars: `work` C$53,000, `mid` C$68,000, `offroad` C$82,000, `luxury` C$108,000 and electric +C$10,000, chosen from the listings above. Used price is `max(3,500, new × 0.88^age)`. At 10 years a `mid` truck is 68,000 × 0.2785 = C$18,900, near the C$21,000 listing average.
- Yearly theft rate per truck before location and security: Line B from 2019 has 0.0039, Line B before 2019 has 0.0020, and Lines A, C and D have 0.0016. The first is the national insured rate, the others are chosen lower because no Ontario rate was found. `vehicle-theft-and-security` decides whether and how a theft happens. Any text that calls the truck Ontario's second most stolen vehicle must say 2024.

## States and edge cases

- **Asset loading.** The eight far bodies load beside the current car models before the first frame. Near bodies load by body number when a truck is within 90 m and are kept up to 72 MB. When the cap is reached, drop the body whose nearest truck is farthest away, never one that is drawn near, and let the new request wait. A truck draws its far body until its near body is ready and swaps between frames. A late file from a cancelled request is stored if it still fits and is never drawn by itself.
- **Failure.** If a near file fails, keep the far body, retry after 10 s and 30 s of game time, and then again at the next area change. Log one warning per file. `motorModels()` runs inside the `Promise.all` that starts the game, so a rejected promise there stops the whole game. The truck loader must therefore catch its own errors and return a flag. If the flag says that a far file is missing, every truck uses its `was` record until the next page load: the old body, position, height and matrix, and from them the old size, walls and handling. Read the flag before the first streamed car is attached, so no truck shape ever has a car's walls. This item adds no feature descriptor, because a descriptor whose setup throws stops every feature.
- **Doors, gate and lid.** Each has a fraction from 0 to 1 and a state of closed, opening, open, closing or blocked. A reversed command starts from the current fraction. Driving off with the gate open is allowed and the gate stays open. Nothing saves these fractions today. When vehicle-framework is built it records them, a reload restores them, and an unfinished movement resumes at its target. Until then every part is closed after a reload.
- **Loads.** Cargo mass goes to `setLoads`. The bed limit is `min(800, 0.4 × truck mass)` kg, which is 740 kg on the lightest truck of 1,850 kg and 800 kg from 2,000 kg up. The handling model clamps the load at 40% of the row's mass, which is at least 0.4 × 2,090 = 836 kg, so a load the bed accepts is never cut.
- **Damage.** The tailgate, each door, hood, bumpers, both bed sides, mirrors, grille, toolbox, cover, cap and lamps are separate parts. A lost tailgate leaves an open bed end with a hinge stub. A torn cover leaves its rails. `vehicle-damage-and-deformation` decides when parts break. Until it ships no truck part comes off, but the existing [damage model](../../src/things/damage-model/world.ts) already gives every parked and driven car `panel`, `windscreen`, `left`, `right`, `bumper` and `engine` conditions and can stop its engine. It must sort hits by the truck's own cab and bumper positions, because its limits of 1.2 m and 1.9 m from the centre fit only cars.
- **Rain, snow and salt.** The bed floor, rails, cover and cap are separate surfaces for the surface weather layer. An open bed fills with snow like open ground. A covered bed keeps snow only on its cover, and water runs off the open tailgate. Until that layer accepts new surfaces, apply the car wetness value to the whole truck and draw no snow in the bed.
- **Night.** Lamps follow vehicle-lights: warm halogen up to 2010, projectors from 2011 and white LEDs from 2020, except that `work` stays halogen. A cargo lamp above the rear window lights the bed when a door or the tailgate is open.
- **Seasons.** Winter tyres follow the date rule of traffic-population-mix and use black 17 in steel wheels with snow tread. That item is not built, so until then all trucks keep their normal tyres. Radius stays that of the truck.
- **Tight stalls.** A converted parked car that touches a wall, building, aisle line or neighbour is shifted along its stall by up to 0.40 m. If that fails, shorter bodies are tried, and if none fits the original car stays.
- **People in the bed.** Until `climb-onto-vehicles` ships, a parked truck's bed is solid to the rail height for walking, camera and ray tests, so nobody can become stuck in it. `Bounds.box` marks every box side as a ledge that the player can climb when its top is 0.13 to 1.84 m up. Delete `ledge` from the bed box, or the player could stand on an invisible lid over the open bed. A truck awake in `PhysicsService` uses its true open hulls, so thrown objects land inside.
- **Saves.** Body numbers 0 to 3 keep their meaning. Trucks use 4 to 41 in the order of the cab table, left to right and top to bottom, and that order never changes. Today a saved parked car is `{key, position, orientation, velocity, spin}`, with no body number. A car that is now a truck is found by its unchanged key. Its saved height is the old body's centre, (old roof + 0.16) / 2 above the ground, so add the difference to the truck's own centre. Then test the truck's rectangle at the saved place with the rules in Coverage. If it does not fit, drop that row and leave the truck in its stall. New rows also store an optional `body`, which `accepts` allows, so the change is made once. `body(k)` throws on an unknown number, and the game then draws body 1 and logs one warning.
- **No mechanical service.** Before the framework or the handling rows exist, trucks work through the fallbacks in Interfaces. `handling()` draws random electric, worn and rare cars. For a truck it instead returns the truck's own mass and the top speed, acceleration and brake of body 1, chosen, with no random change.

## Interfaces

### Provides

Put code in `src/things/full-size-pickups/` as plain modules that Node can import, since `stalls.ts` and the pack both need them. Put Blender sources in `tools/things/full-size-pickups/` and exports in `public/assets/things/full-size-pickups/half-ton/`, where the pipeline's `loadLevel` looks.

- `body(k)` for `k` from 0 to 41 returns `{half, len, top, axleFront, axleRear, radius, hipX, hipY, hipZ, hingeZ, track, mass}`. For 0 to 3 it returns the exact current literals, including the slightly different sizes that `traffic.ts` uses for its walls. This is the one table of vehicle sizes until `vehicle-framework` definitions replace it.
- `truck(key, line?)` returns the complete repeatable choice for a vehicle key: line, make key, generation, model year, cab, bed, trim, equipment, coat rule, handling row, mass, tank, price, theft rate and body number.
- `convert(cars, plan, physics)` is the parked pass described in Coverage. Each converted car gains `was: {body, x, y, z, matrix}`.
- `solids(bounds, car)` adds the walls of any body and returns them. Five places now rebuild a car's walls by hand, listed below, and all must call it.
- `isTruck(id)` is the class draw used by traffic and households before the catalogue exists.
- `definition(bodyNumber, trim)` returns a vehicle-framework row for `define`: parts `body`, `bed`, `bed-side-left`, `bed-side-right`, `tailgate`, `hood`, `bumper-front`, `bumper-rear`, `grille`, `door-front-left` and its three relatives, matching glass, `mirror-left`, `mirror-right`, four wheels, lamps, `toolbox`, `toolbox-lid`, `bed-cover`, `bed-cap` and `rack`. It declares `trunk-lid` absent because a pickup has a tailgate, and rear doors absent on regular cabs.
- Sockets: `seat-*`, `grip-door-*`, `hitch-receiver`, `hitch-ball`, `plate-rear`, `plate-front`, `tie-front-left`, `tie-front-right`, `tie-rear-left`, `tie-rear-right`, `bed-floor`, `rail-left`, `rail-right`, `toolbox-front`, `engine`, `exhaust`, `fuel-door`, `charge-port` and `cargo-lamp`.

What later items take: `trunk-and-cargo-storage` gets the bed box, volume, bed limit, tie points, gate fraction and toolbox bay. `climb-onto-vehicles` and `moving-platform-riding` get supports for the bed floor, open gate, rails, hood and roof. `trailers-and-towing` gets the hitch and the bed limit shared with tongue weight. `vehicle-interiors` replaces the plain cabin parts by name. `vehicle-audio` gets engine kinds `v6`, `v8`, `turbo-six` and `electric` with idle and redline. `ontario-licence-plates` gets both plate sockets. `vehicle-paint-dirt-and-salt` gets panel surfaces and wear. `parked-vehicles` gets `truck(vehicleId)` and the driveway footprint. `campus-service-vehicles` and `municipal-service-fleet` get the white work trucks and the electric crew cab and add their own liveries. `vehicle-theft-and-security` gets the rates. `crash-occupant-injuries` and `struck-by-vehicle` read impacts from the solver and get the 1.18 m hood edge height.

The debug adapter `walk.halfTons` exists only under `?qa`, as one more getter in the `walk` object of `src/main.ts`. Milestone 1 delivers `place(rows)`, `clear()`, `level(0 | 1 | 2 | null)`, `view(eye, target, fov)`, `audit()`, `cost()` and `ready(id)`. Milestone 2 adds `part(id, part, fraction)`, `drop(id, [x, y, z])` for a 0.11 m, 0.43 kg ball and `wall(id, metres)`, which stands a fixed 2.4 × 1.5 × 0.1 m box that far behind the bumper. Milestone 6 adds `lamps(id, on)`, because parked cars are always drawn with dark lamps today. Milestone 8 adds `legacy(on)` and `fail(file)`, and milestone 10 `driver({id, body, lane, s})`, which moves a live traffic driver and gives it that body.

A `place` row is `{id, body, trim, equipment, coat, at: [x, z], yaw}` with optional `year`, `line` and `draw`, and body 0 is the game's sedan. It rejects an unknown body, trim or equipment with a reason. It adds a real parked car with the key `half-ton-test/ID`, so the player can enter it. Placed trucks and set failures vanish on reload. `ready` resolves when textures, both near levels and hulls are loaded. `view` draws one picture without a game update and then restores the camera.

### Uses

|Owner|Needed|Until it exists|
|---|---|---|
|`fictional-vehicle-makes`|names, badge, wordmark and grille emblem for four make keys|not built: a plain raised oval, no lettering, no real mark|
|`vehicle-catalogue`|a row per body and trim, using this item's numbers|`truck()` holds the rows; when the catalogue ships its values win and this table is deleted|
|`art-reference-set`|`referenceFor('full-size-pickups', 'sedan')` and `compareReference`|not built: compare with the existing `sedan.glb`, 4.736 × 1.814 × 1.493 m in the size table, and report the missing approval|
|`vehicle-framework`|`define`, `part`, `socket`, `loads`, saved fractions|not built: the adapter keeps fractions in memory and parked trucks use static walls|
|`vehicle-handling-physics`|`register`, `rowFor`, `modify`, `setLoads`|not built: the built-in car forces with this item's mass, radius and wheel centres|
|`vehicle-lights`|equipment rows|not built: the current lamp surface type 4 with the current colours|
|`traffic-population-mix`|class draw `pickup`|not built: `isTruck` on the driver ID; when the mix ships its class draw decides and `isTruck` only picks half-ton within pickups|
|`wheels-and-tyres`|wheel and tyre models|four wheels in this item's kit|
|[asset pipeline](asset-pipeline.md)|build, check and review commands, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor`|built today|

### Changes to existing code

Replace each literal with `body(k)`, keeping identical numbers for 0 to 3.

|File|What changes|
|---|---|
|`src/road-contact.ts`|`widths`, `lengths` and `roofs` grow to 42 entries from the table, so `overlap` and `Traffic.avoid` work unchanged; the mass, top and acceleration lists in `handling`|
|`src/stalls.ts`|`park` sizes and walls; a `fixed` mark on the footage cars; `populate` gains a third argument `trucks = false` and calls `convert` before each of its two returns when true|
|`src/site.ts`, `src/main.ts`|`CampusProps` gains an eighth argument `trucks = false`, and the game passes true. `main.ts` also registers new truck materials with `receiver` as it does `motors.bins`|
|`tools/things/world-streaming/queries.mjs`|`legacy()` builds the shipped cars, so it passes `trucks` too and writes `was` with its matrix as an array. `pack.mjs` itself needs only a rebuild|
|`src/things/world-streaming/local.ts`|both copies of the sizes and walls, in `query` and in the `parked:` attachment, and `was` turned back into a matrix|
|`src/motors.ts`|truck bins beside the existing eight; `rolling` takes front and rear axle positions; the contact shade scales to `half` and `len`; loops over 4 and 8 bins|
|`src/things/ambient-light-and-occlusion/motion.ts`, `thing.ts`|`contactAxle` holds one distance used forwards and backwards, with tyres at ±0.776 m; both need truck values; truck bins join the parked signature|
|`src/traffic.ts`|a fifth constructor argument `trucks = false`, because the first drivers spawn inside the constructor; `bodyRadius`, `bodyHalf`; heights, widths and ±1.362 m wheel samples in `refreshVehicles`; the 6 m window in the passing test becomes 6.4 m, since two long trucks need 6.2 m|
|`src/cabins.ts`, `src/driver-contact.ts`|seat, hinge, sweep and window heights. The door cache key `body + 4` for a right door collides with body 4, so use body and side. `opening` cuts the door from `bins[body]` and `panes[body]`, which are wrong or missing from 4 up, so trucks use their own door part|
|`src/driving.ts`|masses in `step`, ±1.36 m floor samples, and the walls in `store`. The 2.41 m and 1.66 m limits of `nearby` stay: the farthest driver door is 0.73 m ahead of the centre|
|`src/connections.ts`|the four-name body list, read in three places, becomes a lookup that gives "Pickup" from 4 up|
|`src/things/physics-and-ragdoll/wheels.ts`, `road.ts`, `cars.ts`, `car-lab.ts`|masses, centre height, wheel centres and the 0.34 m radius, which `road.ts` also uses; chassis hulls; the 2.9 m wake-up margin in `cars.ts` becomes 3.3 m, since a long truck is 3.1 m from centre to bumper; the lab's 0 to 3 limit|
|`src/things/physics-and-ragdoll/product.ts`|the optional saved `body`|
|`src/things/night-light-rendering/vehicles.ts`, `src/streets-beams.ts`|lamp heights 0.98 m front and 1.10 m rear in the first; both hold the ±0.624 m lamp spacing, which becomes ±0.80 m, chosen|
|`src/things/perception/population.ts`, `perception/cabins.ts`|eye height, sill heights and side glass range; its 3 m search becomes 3.3 m|
|`src/things/junction-control-and-signal-timing/adapters.ts`|no edit: `lengths` and `half` already reach it|
|`src/things/surface-weather-layer/vehicles.ts`|the four heights read by `i % 4`, and truck surfaces|
|`src/things/damage-model/world.ts`|zones, as in States|

`src/yard-life.ts` looks for a body 2 car at a fixed yard for the car wash. `convert` therefore leaves every car within 1.0 m of a `yards` row alone. The nearest truck is 53 m from any of the five yards, so this rule changes no count today. The key text `x/z/body` keeps its old value on a converted car, so cabin ownership, purchases, `rowFor` and saved keys still match, and the body number is read only from the car. With `trucks` false the list is unchanged, so existing tests that build `CampusProps` or `Traffic` themselves need no edits. A streaming test that compares the pack with such a build must use the same flag for both. Run `traffic`, `traffic-clock`, `driver-return`, `fleet`, `fleet-contact`, `fleet-grade`, `fleet-route`, `city-deck`, `tatham-lot`, `eye-clinic`, `west-heights`, `streets`, `streets-trees`, `city-life`, `free-roam`, `yard-life`, `terrain`, `phillip-exit`, `shops-turn`, `west-renison` and `city-wmrc` tests both ways, and the tests inside the changed `src/things` folders, such as `physics-and-ragdoll/cars.test.mjs`, which expects five walls on a car. `tools/vehicles.py` and its four GLBs stay.

## Coverage

### Which vehicles become trucks

Half-tons are 62% of pickups in this game, chosen: the sales totals include heavy-duty trucks, which are roughly a fifth of all pickups, and midsize trucks are roughly another fifth. The share of all light vehicles is 0.135 × 0.62 = 0.0837.

Every draw is `d(text)`: FNV-1a over the UTF-16 codes, then the MurmurHash3 32-bit finaliser, divided by 2^32. The finaliser matters. Plain FNV-1a on the short sequential household IDs chose 229 of 1,595 vehicles instead of about 134. With the finaliser it chooses 121. No draw touches the existing seeded sequences, so all other cars keep their place, body and colour.

A parked car becomes a truck when `d('half-ton|' + key) < 0.0837`, it has a parking key and its body was not read from the footage. Cars parked with the `raised` argument have no key: 105 in the city deck and 5 in the garage. The footage rows are the calls to `park` with a fixed body list: `garageCars`, the plaza `row`, `pizza`, `stalls` and `parkedCars`, 34 cars in all. A finished car does not show which call made it, so these calls must pass `fixed: true` for `convert` to read. Further choices use the prefixes `half-ton-line|`, `half-ton-age|`, `half-ton-year|`, `half-ton-cab|`, `half-ton-trim|`, `half-ton-bed|`, `half-ton-fleet|` and `half-ton-power|`, each walking its table in the printed order.

|Cab|Old bodies|a2, a3, c2, c3|b2|
|---|---|---|---|
|Regular 6.5 ft|8%|3%|none|
|Regular 8 ft|7%|5%|none|
|Extended 6.5 ft|30%|12%|15%|
|Crew 5.5 ft|42%|62%|66%|
|Crew 6.5 ft|13%|18%|19%|

An a3 crew 5.5 ft truck is electric when `d('half-ton-power|' + key) < 0.06`.

Walk the cars in list order. Try the drawn body at stall offsets 0, −0.12, 0.12, −0.25, 0.25, −0.40 and 0.40 m, then in this order crew 5.5 ft, extended, regular 6.5 ft and regular 8 ft bodies of the same generation that are no longer than the drawn one. Read trim, equipment and row again for the new cab. The test rectangle is the truck grown by 0.02 m. A place is valid when the rectangle:

- overlaps no current rectangle of another car or truck whose height differs by under 2 m,
- meets no line in `physics.outdoor` or `physics.walls` that reaches between 0.16 and 1.95 m above the parked height, using the line's own radius and leaving out car walls,
- has no corner inside `plan.at`,
- stays 1.0 m from the centre line of every aisle.

Then recompute height and tilt at the new place, remove the old walls and add three solid boxes: bumper to cab back up to 1.20 m, the cab from 1.55 m behind the bumper to its back up to its roof, and the bed up to 1.423 m. Each box has a centre line along its longer side with a radius of half its shorter side, because a regular cab is wider than it is long.

The script printed 6,663 cars, 110 of them without a key, 559 drawn, 13 that could not fit and 546 trucks. Fifty trucks were shifted and 14 took a shorter body.

|Group|Counts|
|---|---|
|Line|A 265, B 95, C 96, D 90|
|Generation|a1 74, a2 94, a3 97, b1 40, b2 55, c1 46, c2 55, c3 85|
|Cab|regular 6.5 ft 32, regular 8 ft 27, extended 96, crew 5.5 ft 301, crew 6.5 ft 90|
|Trim|work 130, mid 256, offroad 46, luxury 114|
|Bed|open 281, cover 134, toolbox 77, cap 39, rack 15|
|Handling row|`half-ton-v8` 183, `pickup` 118, `half-ton-old` 110, `half-ton-v6` 103, `half-ton-turbo` 26, electric 6|
|Former body|sedan 147, utility 144, hatchback 121, sport 134|
|Model years|2008–2014 152, 2015–2020 197, 2021–2026 197|

All 38 bodies occur. White fleet paint applies to 74 of the 130 work trucks by draw. Counts change if parking changes, and `audit()` must print the current ones.

### Traffic and homes

A traffic driver is a truck when `d('half-ton|traffic|' + driver id) < 0.0837`, and `truck('traffic|' + id)` picks the rest. The draw replaces `body` and `half` after spawn has consumed its usual random numbers and before `residentSpawn`. The spawn tests keep 6.9 or 16 m between centres, and two of the longest trucks need 2 × 3.099 = 6.20 m, so they need no change. The first 2,000 IDs contain 185 trucks, starting with 28, 47 and 84. At noon on a Tuesday the constructor makes 396 drivers, of which 27 are trucks. Trucks use the truck length in gaps, junction stops and overlap tests.

Of the 1,595 household vehicles in `population.json`, 121 are half-tons. Only one household vehicle has a yard place today, so driveways stay the work of `parked-vehicles`, which calls `truck(id)`. The pass covers Waterloo and Kitchener alike, because both use the same parked list.

## Art direction

**Silhouette.** Keep the three stacked boxes: hood edge at 1.18 m, beltline at 1.36 m and roof from the table. The windscreen leans 30° from horizontal on a3, b2 and c3 and 33° on the others. Wheel arches clear the tyre by 0.09 m. Leave a visible 0.03 m gap between cab and bed and a 4 mm shut line on doors, hood and gate. Panels have 0.8 to 1.0 mm sheet edges with rolled lips where the player can see them. The underbody shows two frame rails, the rear axle, the exhaust and the spare wheel.

**Faces.** a1 has a three-bar grille and upright rectangular lamps. a2 has two bars and C-shaped lamps, and a3 joins the lamps to the grille with a bar. b1 has a crossed grille in a deep collar, and b2 a wide low grille with slim lamps. c1 has a split horizontal bar, c2 stacked square lamps, and c3 lamps in two tiers. Line D uses its own grille opening, lamp cluster and tailgate stamp on the same body. The electric truck has a closed smooth grille and one light bar. These describe layouts only. Do not trace a real grille, badge or wordmark.

**Materials.** Use material-library families: painted metal, chrome and bare metal (roughness near 0.33), glass (0.11), hard black plastic (0.41), rubber, fabric, vinyl and leather. The toolbox is bright aluminium diamond plate with 4 mm raised bars, drawn with a normal map. The bed liner is black sprayed texture on 60% of trucks and paint on the rest. Text is limited to the make badge, a trim badge, tyre size and plates.

**Cabin.** At the near level show a dash, wheel, seats, headrests, door cards, pedals and a column or console shifter, so the cab is never empty through the glass. `vehicle-interiors` replaces this set.

**Levels.** Use one set of instanced meshes per body and near level, with an option mask on each vertex. The instance mask selects trim parts and hides the rest by collapsing them to a point. The far level is one mesh per generation with the same mask for cabs, beds, tall equipment and Line D faces. Hidden triangles are still submitted and still counted by `renderer.info`, so every limit below includes them. The pipeline requires `l0`, `l1` and `l2` files for each variant. Make each body a variant and give all variants of a generation the same `l2` bytes, so the game loads eight far files. Confirm with `asset.mjs check` in milestone 1 that it accepts an `l2` that holds hidden cabs. `loadLevel` returns separate materials for each file, so replace them with the shared set and release them. Move and tilt wheels in the shader as now, with separate front and rear axles.

|Level|Distance|Triangles for one visible truck|Draws|
|---|---|---|---|
|L0|0 to 14 m|36,000|2 per body: opaque and glass|
|L1|14 to 43 m, 69 m when moving|9,000|2 per body|
|L2|to 206 m parked and 274 m moving, as now|1,500|1 per generation, 8 in all|

The L0 split is front clip 7,500, cab and doors 8,000, glass 900, bed and gate 4,600, four wheels 7,600, cabin 4,000 and lamps, mirrors, trim and options 3,300, which is 35,900. Vehicle-lights may add its 160. All sit inside the pipeline's `body` class of 48,000, 16,000 and 4,000. If a level fails the comparison in check 21, move its swap distance out in 2 m steps, to at most 20 m for L1 and 60 m for L2, and record the result.

**Worst case.** From any parked car, the script finds at most 9 converted trucks within 20 m, 17 within 43 m, 24 within 60 m and 68 within 206 m. Walking near that last place finds 69. Traffic had 149 awake cars around the plaza at noon in the handling spec's count, or about 149 × 0.0837 = 13 trucks. Assume 4 of those within 20 m and all 13 within 69 m. The budget is then 13 × 36,000 + 17 × 9,000 + 52 × 1,500 = 699,000 triangles. The trucks replace 30 near cars of about 14,300 triangles, so the net increase is at most 699,000 − 429,000 = 270,000, or 5.6% of the 4,804,082 triangles that the vehicle-lights spec measured. If all 30 near trucks have different bodies, draws are 60 for colour, 30 for shadow and 8 far, 98 in total, against 1,123 there. Those two figures are from another view, on another computer at 800 × 500, so they show scale only. The limits here are chosen. The builder must measure triangles, draws and frame time at the places in checks 22 and 27 before the first change and record them.

**Memory.** Two shared texture sets of 1,024 × 1,024 with three maps each hold plates, badges, lamps, diamond plate, tyre walls and the cabin. That is 2 × 4.194 = 8.39 MB in BC7 or ASTC 4×4, and 33.55 MB as RGBA8. The first set is an 8 × 8 grid of 128-pixel cells: 16 cells of lamp lenses, 12 of badges, 8 of tyre wall, 8 of plates, 12 of grille and mesh patterns and 8 spare, which fills 64. The second is cabin and bed. Geometry is about 2.2 MB for both near levels of one body, so 30 different bodies use 66 MB, and the cap is 72 MB, chosen. The parked map has at most 13 different bodies within 43 m and 21 within 90 m of any car. The builder must measure the real size in milestone 1. A body file is at most 2.4 MB, and 38 files are at most 91 MB on disk, of which only nearby ones load.

**Reference.** Render beside the approved `sedan` family from art-reference-set, 4.694 × 1.800 × 1.415 m, in the same light. The truck must match its edge thickness, paint depth and lamp detail. Also compare each generation with photographs of the real truck from the front, side and rear for proportion only.

## Milestones

```json
[
  {"title":"One size table and one complete crew cab","goal":"Replace the hard-coded body arrays with a shared table, build the newest Line A crew cab at three levels, and place it beside the reference sedan through the debug adapter."},
  {"title":"Doors, tailgate, open bed, hulls and sockets","goal":"Give the crew cab working doors, a damped tailgate with a blocked state, an open bed that catches objects, separate parts and every named socket."},
  {"title":"All cabs, beds, trims and equipment for the newest Line A","goal":"Add regular, extended and long crew bodies, work to luxury trims, steel wheels, toolbox, rack, cover, cap and the electric face as options of the same meshes."},
  {"title":"Older Line A trucks and wear by age","goal":"Build the 2008 and 2015 generations in all five cab and bed combinations and show wear and rust according to age, trim and body metal."},
  {"title":"Line B, both generations","goal":"Build the eight Line B bodies with their own nose, bed and lamps, and give them the higher theft rate in the shared data."},
  {"title":"Lines C and D, three generations with two faces","goal":"Build fifteen shared bodies and two sets of faces and tailgates so the twins read as two makes."},
  {"title":"Heavy, powerful and slow to stop","goal":"Add five handling rows, per-truck mass, driver seat, camera and collisions, so each truck launches, leans, stops and hits as its numbers say."},
  {"title":"Levels, instancing and budgets","goal":"Draw many different trucks with option masks and far bodies, load near bodies on demand, survive failed files, and stay inside the triangle, draw and memory limits."},
  {"title":"Parked trucks fitted to real stalls","goal":"Run the repeatable parked pass over the full map and the streaming pack with correct walls, shifts, shorter bodies and unchanged neighbours."},
  {"title":"Traffic, households and a whole-map audit","goal":"Put half-tons into traffic and household data by the same draw, and audit every truck, body and share across Waterloo and Kitchener."}
]
```

## Acceptance checks

**Setup.** No truck and no `walk.halfTons` exists today. Each check's own milestone, or an earlier one, delivers them. The places, parked cars, `walk.go`, `walk.step`, `bodyLab` and capture functions exist now. Build and open the game as `tools/things/physics-and-ragdoll/check.mjs` does on Ralph, at 960 × 600, scale 1 and 55° field of view, with empty storage and its `/conditions` route. Give `prime` and `settle` the case `{when: '2026-06-16T12:00:00-04:00', seed: 317, sky: 'Clear', viewport: [960, 600], device: 'desktop', pose: [−12, −946.5, −2.590, 0.18], fixtures: {}, wait: []}`. Replacing `Date.now` alone does not set the game's date. `settle` freezes the game, so advance it with `walk.step(1/60)`. Then call `walk.environmentQA.replacePins('half-tons', {global: {wind: [0, 0], wetness: 0}})`. SNOW uses `when` `2026-12-14T21:00:00-05:00` and adds `snowDepthM: 0.05`. For another pose await `walk.go(x, z, yaw, pitch)`, `__take.drain()` and `walk.halfTons.ready(id)`, then begin at 0 s. `view` means `walk.halfTons.view`. The player view is the normal follow camera.

LOT is the clear asphalt from x −25 to 60 and z −970 to −900 that vehicle-handling-physics confirmed, with ground between about 8.3 and 7.6 m. TRUCK stands at (−8, −940), yaw 0, nose north. The player stands at (−12, −946.5) with yaw −2.590 and pitch 0.18, since atan2(−4, −6.5) = −2.590. LOT-WIDE is `view([14, 34, −900], [14, 0, −945], 55)`. In a Node trace of the map, every player point below is dry, unblocked and outside buildings, every listed truck is inside its wide view, and no building or barrier crosses the lines of sight. Positions allow ±0.02 m, times ±1 frame at 60 Hz and driving values ±10%.

1. Milestone 1, player view. Place an a3 crew 5.5 ft `mid` truck at TRUCK. The picture shows hood, cab and open bed as three separate heights. `audit()` gives 5.893 × 2.030 × 1.958 m within 0.001 m and a wheelbase of 3.693 m.
2. Milestone 1, wide view. LOT-WIDE. Add the reference sedan at (−4, −940), yaw 0. The truck is 5.893 − 4.694 = 1.20 m longer and 1.958 − 1.415 = 0.54 m taller. Panel gaps, edge thickness and paint read as one set. Until art-reference-set has an approved sedan, use body 0: 5.893 − 4.736 = 1.16 m and 1.958 − 1.493 = 0.47 m, and the report says that the approval is missing.
3. Milestone 1, edge case. For body numbers 0 to 3, `body(k)` equals the old literals exactly, for example 0.907, 2.368 and 1.493 for 0. Build the world with `trucks` false: 6,663 cars with 1,681, 1,673, 1,701 and 1,608 per body, as my script printed. The tests listed in Interfaces give the same results as before the change.
4. Milestone 2, player view. TRUCK. The player stands at (−8, −932.8) with yaw 0, which is 4.25 m behind the bumper at z −937.05. At 0 s send `part(id, 'tailgate', 1)`. The gate is flat at 1.60 s, its inner face is 0.880 m above the ground within 0.01 m, and its tip is 0.54 m further back. At 2 s close it, and it is shut at 2.90 s.
5. Milestone 2, wide view. LOT-WIDE. Open all four doors at 0 s. Each reaches 1.14 rad at 0.70 s with no part passing through the body in pictures at 0, 0.35 and 0.70 s. A front door reaches 1.05 × sin 1.14 = 0.95 m out from the hinge line.
6. Milestone 2, edge case. Call `drop` with a point 1.0 m above the bed floor centre. The moving ball makes `Cars` swap the parked walls for the truck's open hulls. It lands inside, comes to rest with its centre 0.880 + 0.11 = 0.99 m up within 0.01 m, and stays there for 5 s. Then call `wall(id, 0.30)` and open the gate. The gate stops at the wall, holds for 0.30 s and closes. The wall does not move.
7. Milestone 3, player view. At TRUCK place an a3 regular 8 ft `work` truck with toolbox. The toolbox is 1.816 m wide on both rails, its lid opens 1.2 rad clear of the rear window, and the wheels are silver steel of radius 0.387 m. No chrome is visible.
8. Milestone 3, wide view. LOT-WIDE. Place all five a3 bodies at x −16, −8, 0, 8 and 16, z −940, in table order. Lengths read 5.319, 5.794, 5.893, 5.893 and 6.195 m. The two regular cabs have one door per side and the 5.893 m pair have different cabs and beds.
9. Milestone 3, edge case. At TRUCK cycle all four trims, five equipment states and the electric face on one crew cab, 40 pictures. No picture shows two grilles, a floating part, a toolbox through a cover, or a real mark. Then place an a3 extended cab: its rear doors refuse to open while the front door is below 0.5.
10. Milestone 4, player view. At TRUCK place an a1 crew 5.5 ft `work` truck of 2009. Wear is clamp(5 × 17 + 25 + 0) = 100 with draw 0.5. It shows rust at arches, rockers and gate edge, a scratched bed and halogen lamps.
11. Milestone 4, wide view. LOT-WIDE. Place a1, a2 and a3 crew cabs at x −8, 0 and 8. A person who sees the picture without labels can order them by grille and lamps as described in Art direction.
12. Milestone 4, edge case. An a2 truck of 2015 at wear 100 shows dents and dull paint but no rust on body panels, because it is aluminium. A luxury truck of 2026 with draw 0 gives clamp(0 − 10 − 10) = 0, not a negative level.
13. Milestone 5, player view. At TRUCK place a b2 crew 5.5 ft `luxury` truck. It is 5.903 × 2.062 × 1.972 m with chrome grille, handles and window line and 0.419 m wheels.
14. Milestone 5, wide view. LOT-WIDE. Place the eight Line B bodies at x from −20 to 36 in steps of 8. None can be confused with Line A from the side, since the nose slopes and the fender drops behind the front wheel.
15. Milestone 5, edge case. `truck()` never returns a regular cab for b2 over 100,000 test keys. Theft rates are 0.0039 for b2, 0.0020 for b1 and 0.0016 for the rest. 2,018 / 521,734 = 0.00387.
16. Milestone 6, player view. At TRUCK place Line C, then Line D, both c3 crew 5.5 ft `mid`, in the same coat. Bounds are equal. Grille, lamps and tailgate stamp differ.
17. Milestone 6, wide view. LOT-WIDE at SNOW. Place c1, c2 and c3 of both lines at x −20 to 20 in steps of 8. Lamps follow their era, 3000 K on 2009 and 6500 K on 2022, when vehicle-lights is present. Before that `lamps(id, true)` lights them in the current colours. No snow is inside a cab.
18. Milestone 6, edge case. A c1 extended cab has rear-hinged back doors and a c2 one has front-hinged back doors. Both pass check 5's method.
19. Milestone 7, player view. This needs vehicle-handling-physics and its `walk.handling`. Use that spec's LOT start, (−20, −952), yaw −1.5708, seated in an a1 crew `work` truck on `half-ton-old`, brake fully from 50 km/h. It stops in 12.0 m. The sedan row stops in 10.0 m. The nose dips and settles once, and the eye is higher than the game sedan's roof of 1.493 m. Until the handling item exists, enter a placed truck with E and check only the seat, the eye height and that it drives, brakes and stores without a `NaN`.
20. Milestone 7, wide and edge case. With the handling item, LOT-WIDE, 0 to 50 km/h: `half-ton-turbo` 1.74 s and `half-ton-v6` 2.89 s. With or without it, call `bodyLab.reset([−20, −952, −1.5708, 0.31], 138)` and place two `car: 'free'` fixtures in line: family 25, a 2,480 kg b2 crew `mid`, at 13.89 m/s, and a stopped family 0. The lab turns gravity off for them. Total momentum is 2,480 × 13.89 = 34,400 kg·m/s and stays within 5% over the first 0.2 s after contact. The sedan's speed change is 2,480 / 1,480 = 1.68 times the truck's within 15%, or 2,480 / 1,305 = 1.90 once the handling item has changed the sedan's mass. Both bodies move.
21. Milestone 8, player view and level comparison. At TRUCK put the camera 14 m and then 43 m from a b2 luxury truck and an a1 work truck with rack, at the front and rear quarters. Draw L0 and L1 at 14 m, and L1 and L2 at 43 m, from the same pose. Every pixel differs by at most 2/255 per channel and coverage is identical, which is the pipeline limit. Move a swap distance out as Art direction allows if it fails.
22. Milestone 8, wide view and performance. At LOT-WIDE place 30 different bodies on a 6 × 5 grid with 8 m spacing, from (−16, −965) to (24, −933), which all fit in the picture. Compare with `legacy(true)`, which draws old bodies at the same poses. Run three alternating pairs of 120 warm frames, forcing completion with a one-pixel read. The median frame grows by at most 1.0 ms, chosen as 3% of a 33 ms frame. `cost()` shows at most 30 × 36,000 = 1,080,000 truck triangles even if all are at L0, 98 truck draws, 72 MB of geometry and 8.39 MB of compressed textures.
23. Milestone 8, edge case. `fail` one near file, then place that body. The far body is drawn, retries occur after 10 s and 30 s of `walk.step` time, and the console has one warning. Release the failure before 30 s and the near body appears at 30 s. A failure set through `walk` is lost on reload, so for the far files make Playwright's `page.route` abort the first `l2` request before `page.goto`. The game still starts, and every truck, placed or parked, is its old car with the old place and walls.
24. Milestone 9, player view. `walk.go(350.509, −238.824, −2.2304, 0.18)`. The player faces the front of truck `355.35/-235.07/1` at (355.350, 7.736, −235.070): Line A, 2022, crew 5.5 ft, luxury, open bed, dark red `#601a21`. It sits between its two side lines and casts one contact shade of its own size. It is 5.893 m long in a painted stall of about 5.33 m, so its ends pass the lines by about 0.3 m. Behind it is `360.10/-231.34/1`, a 2009 extended work truck in fleet white, because its fleet draw is 0.281 and below 0.45.
25. Milestone 9, wide view. `view([362, 70, −208], [362, 7.5, −222], 62)`. Five trucks are in the 88 × 54 m area centred on (362, −220): `355.35/-235.07/1`, `360.10/-231.34/1`, `367.33/-200.87/0`, `372.18/-203.46/1` and `379.55/-207.11/1`. None touches a neighbour or comes within 1.0 m of an aisle's centre line. The 6.198 m truck `379.55/-207.11/1` passes its stall ends by about 0.4 m, which is correct.
26. Milestone 9, edge case. `audit()` prints 559 drawn, 13 kept and 546 trucks with every count in Coverage. Car `-429.50/-540.95/0` is drawn but stays a sedan, because a barrier blocks six of the seven offsets that the pass tries and a neighbour blocks the other. Truck `421.80/140.21/1` is shifted by 0.12 m. The other 6,117 cars have the same position, body and colour as with `trucks` false. After a build, the `parked:` rows of the streaming pack hold the same 546 trucks.
27. Milestone 9, dense performance case. Run check 22's paired method from `walk.go(418.670, 132.401, −1.0, 0.18)`, with 16 trucks within 43 m, and from `walk.go(270.423, 183.474, 0, 0.18)`, with 69 within 206 m. The median grows by at most 1.0 ms at each.
28. Milestone 10, player view. `walk.go(548, −977.3, −1.92, 0.18)`, on the sidewalk 12 m from the Columbia Street West stop line at (556.7, −969.2), 387.1 m along lane 0. Call `driver({id: 1, body: 17, lane: 0, s: 300})`, which starts a truck 87 m before the line. Begin when the signal turns red, which in the current code is when `(walk.p.elapsed + 25) mod 66` passes 31, and run live traffic for 30 s. Red lasts 35 s. The truck keeps its lane, leaves its normal gap measured from its own bumper, and stops with its bumper at least 0.59 m before the line, so its centre is at s 383.6 or less. No truck overlaps another vehicle.
29. Milestone 10, wide view. `view([428, 62, 150], [428, −1.6, 136], 62)`. The 13 trucks in the 88 × 54 m area centred on (428, 138) are present, among 95 parked cars, with five generations: a1, a2, a3, c1 and c3.
30. Milestone 10, edge case. In Node, `isTruck` picks 185 of traffic IDs 0 to 1,999 and 121 of the 1,595 household vehicles. The whole-map audit finds all 38 bodies, trucks from x −1,023 to 1,476 in both cities, no truck inside a building, wall or water, and no real make name in any asset or text. Drive a converted truck 5 m, get out, save and reload: the same body and position return within 0.02 m. Repeat with a saved row that a sedan wrote before milestone 9: the truck stands on the ground, not in it. Door and gate fractions also return when the framework is present.

## Out of scope

- Names, badges and advertising of the makes: `fictional-vehicle-makes`. The full model table and sale prices in shops: `vehicle-catalogue`.
- Three-quarter and one-ton trucks, dual rear wheels, flatbeds and plows: `heavy-duty-pickups`. Tacoma-size trucks: `midsize-pickups`. Trucks older than 2008: `classic-and-collector-cars`.
- Full-size trucks of Japanese makes. They sell in small numbers here, and `vehicle-catalogue` can add them as rows.
- The player's press for the tailgate, loading and falling cargo: `trunk-and-cargo-storage`. Standing in the bed: `climb-onto-vehicles` and `moving-platform-riding`. Trailers: `trailers-and-towing`.
- Detailed dashboards and clutter: `vehicle-interiors`. Engine and door sound: `vehicle-audio`. Lamp behaviour: `vehicle-lights`. Dents and breakage: `vehicle-damage-and-deformation`.
- Theft, keys and trackers: `vehicle-theft-and-security`. City, Region and campus liveries: `municipal-service-fleet` and `campus-service-vehicles`. Ladder loads and contractor rigs: `landscaping-and-snow-contractor-rigs`.
- Driveway placement and resident ownership: `parked-vehicles` and `vehicle-registry-and-plates`. The final share of pickups in traffic by hour and place: `traffic-population-mix`.
