# Ontario and out-of-province licence plates

## Summary

Every road vehicle in the game gets a real licence plate instead of the blank plates of today: a white box with six blue ticks on cars, and an empty white box on the parked vans and buses. This item adds 17 Ontario designs from 1973 to now, 12 invented graphics for personalised plates, 14 designs from other provinces and territories, and one design from each of 30 US states. Each vehicle keeps the same plate for its whole life, no two vehicles share one, and the text can be looked up in both directions. Characters are pressed into the metal or printed flat, as on the real design, and plates peel, bend, rust, fade and collect salt. The rules below give 6,663 parked cars 6,524 Ontario plates and 139 from elsewhere. Serials keep the real format but come from combinations that Ontario does not issue, so the game never shows a real person's ordinary plate.

## References

All pages were read on 24 December 2026. I read text and data, not photographs, so colours, letter shapes and artwork positions are chosen. The builder compares them with the Commons photographs below.

- [Vehicle registration plates of Ontario](https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Ontario). All plates issued since 1973 remain valid. Take the size of 12 × 6 in (305 × 152 mm), the eras, slogans, formats, issued ranges and the letters each format leaves out.
- [Canadian designs](https://en.wikipedia.org/wiki/Canadian_licence_plate_designs_and_serial_formats) and [US designs](https://en.wikipedia.org/wiki/United_States_license_plate_designs_and_serial_formats). Take each current base, slogan and format, and whether it is embossed or flat.
- [Quebec](https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Quebec), [Alberta](https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Alberta), [British Columbia](https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_British_Columbia), [New York](https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_New_York_(state)) and [Michigan](https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Michigan). Take the current formats and front-plate rules.
- [Ontario vehicle population data](https://data.ontario.ca/dataset/vehicle-population-data), counts at 31 December 2025 (Open Government Licence – Ontario). Take the plate class shares and the 369,452 active passenger vehicles in the Region of Waterloo. The class codes are not explained in the file, so their meanings here are inferred.
- [Toronto parking tickets, 2025](https://open.toronto.ca/dataset/parking-tickets/), Open Government Licence – Toronto. I counted the province field of all 2,051,179 rows. 95.95% are Ontario, 1.61% Quebec, 0.27% Alberta, 0.26% New York and 0.11% Michigan. Take the mix between other jurisdictions, and 4.05% as the figure for a large visitor city.
- [Wilfrid Laurier University registrar's report E1, fall 2025](https://www.wlu.ca/about/public-accountability/registrars-report/assets/documents/2025/fall/e1-en-ca.pdf). 164 of 19,512 full-time students (0.84%) come from another province and 1,230 (6.3%) from another country. I found no matching figure for the University of Waterloo.
- [Statistics Canada, 21 October 2024](https://www150.statcan.gc.ca/daily-quotidien/241021/dq241021c-eng.htm). Ontario has 8.1 million light vehicles.
- [CP24, 29 May 2026](https://www.cp24.com/politics/queens-park/2026/05/29/ontario-in-secrecy-by-default-mode-critics-say-after-blue-licence-plate-reversal/). Blue 2020 plates were never recalled and are still on the road until their owners replace them.
- [CityNews on defective plates, 19 September 2016](https://toronto.citynews.ca/2016/09/19/thousands-of-ontario-licence-plates-deemed-defective/), read through the Ontario page above. Since 2012 the reflective layer has come away on about 1% of plates. That page also reports that the blue plate of 2020 could hardly be read at night.
- [Regulation 581, accessible parking](https://www.ontario.ca/laws/regulation/900581), read through excerpts. Ontario issues a permit card for the dash and a decal for a motorcycle plate. It issues no car plate with a wheelchair symbol, and honours such plates from elsewhere.
- Shape references on Wikimedia Commons, for comparison only and never copied into the game: [2016 passenger](https://commons.wikimedia.org/wiki/File:2016_Ontario_License_Plate_CBPC-344.png), [2020 blue](https://commons.wikimedia.org/wiki/File:2020_Ontario_License_Plate_2023-09-23.jpg), [a peeling plate](https://commons.wikimedia.org/wiki/File:Defective_Ontario_Plate_Rear.jpg) and [a damaged plate](https://commons.wikimedia.org/wiki/File:Damaged_Ontario_DCDM236.JPG).
- [Motors](../../src/motors.ts), [vehicle models](../../tools/vehicles.py), [perception rules](../../src/things/perception/senses.ts) [the family car](../../src/fleet.ts) and [the feature host](../../src/things/feature-modules/index.ts). These are the code this item changes or feeds. [Material library](material-library.md) is built. [Vehicle framework](vehicle-framework.md), [vehicle lights](vehicle-lights.md) and the car family items have specs but no code.

## Player experience

**Walking through a lot.** Hana crosses the University Shops Plaza lot. Most cars carry blue letters on white. One has an older plate where the crown sits between three letters and three numbers. The next one is red on white from Alberta and has nothing on its front bumper. A small hatchback has a New York plate. An electric car has green letters. She crouches and the letters are raised metal that catches the low sun, with grit in the corners.

**A bad version.** Every plate has the same text, all are clean and straight, or the text is a flat picture. A plate changes when Hana walks away and comes back. Lettering shimmers at 30 m.

**A witness.** Someone drives into a parked car on Phillip Street and leaves. A person 9 m away got only the last two characters. Police search for a blue sedan ending in 47 and get a short list. The car that did it is on that list, because the text on its bumper and the text in the record are one value. No code reports a plate today: `Actions` in perception sends points for bodies, faces, hands, doors and objects only. This item supplies the plate points and the search. The scene itself needs `witness-reporting` and `suspect-identification`, which have no code.

**Winter.** In January the lower half of a rear plate is grey with salt and one character cannot be read. After a car wash it can.

**Good, from the player's camera.** Following a car at 7 m, the plate is about 25 pixels wide in a 960 × 600 picture. The player can tell the province by colour, but has to come closer to read it. At 1 m each character is about 39 pixels tall and the pressed edges show.

## Behaviour and numbers

### Size and placing

A car or truck plate is 305 × 152 mm, sourced. It is 1.0 mm aluminium with 12 mm corner radii, a 3 mm rolled rim and characters raised 1.5 mm. Those four values are chosen. A motorcycle plate is 178 × 102 mm, chosen because I found no Ontario source. The current model has 182 × 100 mm.

|Vehicle|Rear plate centre|Front plate centre|Outer face|
|---|---|---|---|
|Four current bodies, near and distant|y 0.489 m|y 0.364 m|length + 0.030 m at the rear, length + 0.040 m at the front|
|Family car in `fleet.glb`|y 0.464 m|y 0.345 m|z +2.268 and −2.285 m|
|Motorcycle in `src/cycles.ts`|the `Plate` mesh|none|same face, same 0.34 rad tilt|
|Parked vans and buses|below|below|on the old blank|
|New vehicle families|their rear socket|their front socket|socket plane|

Length is 2.368, 2.412, 2.145 and 2.313 m for bodies 0 to 3, from `src/road-contact.ts`. Positive local z is the rear. The whole matrix of the car places the plate, because a car follows its ground: parked cars pitch by up to 9.0°, and car C in the checks by 4.6°. The new families give a 346 × 174 mm recess, which leaves (346 − 305) / 2 = 20.5 mm at each side and (174 − 152) / 2 = 11 mm above and below.

The body ends at `length`, and a trim strip stands out 27.5 mm behind the front plate and up to 21 mm behind the lowest edge of the rear one. The face of the old box is 67.5 mm from the body, with an open gap behind it. The new face is 30 mm out at the rear and 40 mm at the front, chosen so the back of the sheet clears the strip by 8 and 11.5 mm. At the near level two black spacers or the holder fill the gap.

The old box and its six ticks go. I parsed the models in Node: each of the four bodies and the three `visitor-` cars has exactly 84 such triangles at the rear and 84 at the front, with |x| at most 0.173 m, y from 0.402 to 0.576 m at the rear and 0.277 to 0.451 m at the front, and |z| from length + 0.0485 to length + 0.0763 m. `fleet.glb` is the same mesh scaled down, with the 84 triangles in a 328 × 166 mm box. The item drops these triangles from the index when its own plates are ready and checks the count is 84. It does not edit the files. `Motors` splits each near model into body and glass, so the triangles are in the index of `bins[k].geometry`. Parked cars, moving cars and the split door in `Cabins` all share that geometry. So all of them lose the boxes in the same frame. The distant body draws its own box, 400 × 184 mm at y 0.31 m, which is too big and too low. Its 24 triangles are dropped in the same way and the real plate is drawn at the near height, so the plate does not move when a car changes detail.

Six parked vehicles are not in `Motors` and have a blank white plate in their own mesh. They are the catering van in `src/plaza-van.ts` (rear, 384 × 153 mm), the box van in `src/west-dock.ts` (front, 342 × 167 mm), and four buses drawn by `bus()` in `src/buses.ts` (front, 389 × 198 mm). The buses are 21002, 2706, 2207 and GO coach 8373. The practice bus of `src/shift.ts` uses the same function and takes the place of 2207. Each blank is recoloured as a black holder, and the plate is drawn 3 mm in front of it. The blue strip under the bus plate goes. A second holder is added to the bare end of each, on the bumper, because Ontario trucks and buses carry two plates. If the plates cannot load, these six keep an empty black holder.

### Ontario designs

Every row is a layer in the design set. "Pressed" means raised characters.

|Id|Years|Look|Text|Finish|
|---|---|---|---|---|
|`on-1973`|1973–78|blue on white, name at top, box for a sticker, `KEEP IT BEAUTIFUL`|ABC 123|pressed, not reflective|
|`on-1978`|1978–82|the same with part of the box|ABC 123|pressed, not reflective|
|`on-1982`|1982–94|no box, `YOURS TO DISCOVER`|ABC 123, then 123 ABC|pressed, not reflective|
|`on-1994`|1994–97|printed crown and name, narrower letters|123 ABC|pressed, reflective|
|`on-1997`|1997–now|printed name, crown between groups|ABCD 123|pressed, reflective|
|`on-french`|now|as above, `TANT À DÉCOUVRIR`|FABC 123|pressed, reflective|
|`on-2020`|Feb–June 2020|white on two blues, `A PLACE TO GROW`, crown bottom right|CMAB 123|flat|
|`on-green`|2010–now|green on white, trillium, `GREEN VEHICLE`|GVAB 123|pressed, reflective|
|`on-green-french`|now|as above, `VÉHICULE ÉCOLOGIQUE`|VEAB 123|pressed, reflective|
|`on-historic`|now|blue on white, vertical `HISTORIC`|1H2345|pressed|
|`on-commercial-1980`|1980–95|black on white, pressed crown, no slogan|AB1 234|pressed, not reflective|
|`on-commercial`|1995–now|black on white, `YOURS TO DISCOVER`|123 4AB, then AB 12345|pressed, reflective|
|`on-dealer`|2007–now|red on white, vertical black `DEALER`|123 DAB|pressed, reflective|
|`on-service`|2007–now|black on yellow|123 DAB|pressed, reflective|
|`on-motorcycle`|2013–now|blue on white, `ONT`|1A2B3, then 12A3B|pressed, reflective|
|`on-motorcycle-dealer`|now|white on light blue|AB123|pressed|
|`on-trailer`|now|blue on white, vertical `TRAILER`|A12 34B, AB1 23C|pressed, reflective|

Farm (123 4FA), bus (123 4BA), school bus (SA1 234) and cross-border truck (PA12345, vertical `PRP`) plates use the `on-commercial` layer with their own text and vertical word. A personalised plate uses `on-1997` for cars and trucks, or `on-motorcycle`.

Chosen sRGB colours, close to the described colours: sheet `#eef0ec`, passenger blue `#1f3f94`, green `#1d7a43`, commercial black `#17181a`, dealer red `#b3202c`, service yellow `#f2c91d`, 2020 blues `#1c3f8f` and `#3f6fc0`, motorcycle dealer blue `#6fa6d8`.

Letters on a passenger plate are 33 × 67 mm with a 5 mm stroke. Seven characters, a 20 mm crown and seven 4 mm gaps take 7 × 33 + 20 + 28 = 279 mm, which leaves 13 mm at each side of a 305 mm plate. Six-character plates use 36 mm letters. All letter sizes are chosen. Eight characters on a personalised plate use 30 mm letters: 8 × 30 + 7 × 4 = 268 mm.

### Other provinces and states

|Place|Current look and text|Front plate|
|---|---|---|
|Quebec|blue on white, `Je me souviens`, ABC 12D; green version for electric cars|no|
|Alberta|red on white, `Wild Rose Country`, ABC 1234; mountain lake design from 9 November 2026|no|
|British Columbia|blue on white, flag in the centre, AB1 23C and A12 3BC|yes|
|Manitoba|blue on a river scene, ABC 123|yes|
|Saskatchewan|green on white, wheat, 123 ABC|no|
|Nova Scotia|blue on white, schooner, ABC 123|no|
|New Brunswick|red on white, gold and blue bands, ABC 123|no|
|Newfoundland and Labrador|blue on white, name at the bottom, ABC 123|no|
|Prince Edward Island|green on white, 123 ABC|no|
|Yukon, Northwest Territories, Nunavut|ABC12, a bear-shaped plate with 123456, 123 456|no, chosen|
|New York|blue on white, landmark strip, ABC 1234, pressed|yes|
|Michigan|blue on white, blue wave, ABC 1234, pressed|no|
|Ohio, New Jersey, Texas, Indiana|flat printed|New Jersey and Texas|
|The other 24 states|one current standard base each, from the US list|by state|

The 30 states are NY, MI, OH, FL, NJ, PA, IL, CA, MA, VA, MD, TX, NC, GA, TN, CT, IN, WA, MN, NH, WI, CO, KY, RI, VT, MO, OR, SC, DE and ME. Rear plates only: MI, OH, FL, PA, NC, GA, TN, IN, KY, SC and DE. The other 20 states and the District of Columbia each had under 0.1% of the out-of-province plates, or have large trailer and rental fleets (Arizona and Oklahoma).

Provincial flags, wheat, waves and scenes are redrawn from scratch for the game. University, team, charity and company marks are never used.

**Accessible plates.** No accessible Ontario car plate is invented, because none exists. The wish is met in three true ways. A US plate can carry the wheelchair symbol, at a chosen 2.5% of US plates. An Ontario motorcycle plate can carry the accessible decal, at a chosen 0.5%. An Ontario car whose owner has a permit gets `accessible: true` in its record, and the item `vehicle-personal-details` shows the card on its dash. That flag is set for 5% of cars, chosen.

### Which plate a vehicle gets

Each choice is a separate draw, named `origin`, `jurisdiction`, `class`, `language`, `series`, `peel` and so on: 32-bit FNV-1a over the UTF-8 text `key|ontario-licence-plates|name`, then the Murmur3 32-bit finaliser, divided by 2³². `key` is the vehicle's permanent key: the parking key, `at/<x cm>/<z cm>` for the 110 cars without one, or `driver/<id>` in traffic. Changing one table never changes another draw. A table is walked from its first row, adding shares, until the sum passes the draw.

**1. From elsewhere?** Draw `origin` against a chance by first position. The three classes and their lot numbers are those in `compact-sedans-2016-2026`. This item ships its own copy of the 20 outlines.

|Class|Chance|Cars|From elsewhere|
|---|---|---|---|
|`student`|2.5%|1,185|36|
|`campus`|3.0%|724|21|
|`city`|1.5%|4,754|82|
|`driver`|2.0%|424 moving at 14:00 on a Tuesday|5|

These chances are chosen. They sit between Laurier's 0.84% of students from other provinces and Toronto's 4.05%. Campus is highest because it adds visitors and staff to students.

**2. Which place?** Draw `jurisdiction` with these weights, which are the Toronto counts. New York is multiplied by 1.5 and Michigan by 3, chosen because Waterloo lies on the road between both borders.

|Place|Share|Place|Share|Place|Share|
|---|---|---|---|---|---|
|Quebec|41.23%|Nova Scotia|3.86%|New Jersey|1.61%|
|New York|10.12%|Manitoba|2.63%|Pennsylvania|1.50%|
|Michigan|8.17%|New Brunswick|2.07%|Illinois|1.24%|
|Alberta|6.80%|Ohio|1.82%|Saskatchewan|1.16%|
|British Columbia|5.24%|Florida|1.77%|28 others|10.78%|

The order and weights of this draw are QC 32,963, AB 5,433, BC 4,185, NS 3,087, MB 2,105, NB 1,655, SK 926, NL 611, PE 410, YT 88, NT 65, NU 5, NY 8,086.5, MI 6,534, OH 1,452, FL 1,418, NJ 1,284, PA 1,202, IL 995, CA 871, MA 794, VA 684, MD 672, TX 624, NC 431, GA 417, TN 399, CT 392, IN 328, WA 266, MN 203, NH 186, WI 168, CO 155, KY 150, RI 142, VT 123, MO 113, OR 96, SC 87, DE 76 and ME 59. They sum to 79,940.5.

**3. Which Ontario class?** A family gives its class in its row. Draw `class` against the real shares. Green comes first in the draw, then personalised, then ordinary:

|Vehicle|Rule|
|---|---|
|Car, SUV, minivan|94.71% ordinary, 5.29% personalised (435,360 of 8,223,713)|
|Battery or plug-in car|94.9% green (231,410 of 243,769), the rest as above|
|Current bodies that `handling()` calls electric|15.3% green. The code marks 1,226 of 6,663 cars electric, which is 18.4%, but only 2.81% of real cars have green plates, and 2.81 / 18.4 = 0.153. The catalogue replaces this rule|
|Car of 1996 or older|12% historic, chosen. The current bodies are never that old|
|Pickup, cargo van, truck|commercial, also when used privately. 4.59% personalised, 1.91% farm for pickups. Heavy trucks 40% cross-border, chosen|
|Motorcycle, moped|motorcycle, 4.07% personalised, rear only|
|Trailer|trailer, rear only|
|City bus, coach, school bus|bus or school bus|
|Police, taxi|ordinary plates of the vehicle's kind. Chosen, as I found no source for special police plates|
|Car sold by a dealer, on a test drive|dealer, rear only|

0.15% of moving cars show a dealer plate from 9:00 to 18:00 Monday to Saturday, chosen so a player sees one now and then. The choice is made when the car appears and kept.

**4. Which era?** Draw `series`:

|Era|First letter|Share|Parked cars|
|---|---|---|---|
|2023–now|D|32%|1,945|
|2016–23|C|39%|2,352|
|2020 blue|CM|1%|70|
|2006–16|B|17%|984|
|1997–2006|A|6.5%|388|
|1994–97|V to Z, numbers first|1.2%|69|
|1986–94|A to T, numbers first|1.9%|109|
|1982–86|T to Z|0.8%|50|
|1978–82|N to S|0.4%|20|
|1973–78|A to M|0.2%|10|

No public count by era exists, so this is inferred. I took the number of plates issued in each era from the serial ranges, let a plate leave the road by p × e^(−age/2) + (1 − p) × e^(−age/10), and fitted p = 0.439 so the total equals the 7,523,889 active ordinary plates. The shares above are that fit, rounded.

Other classes split by era with chosen shares. Commercial is 75% AB 12345, 20% 123 4AB and 5% AB1 234. Motorcycles are 75% 1A2B3 and 25% 12A3B. Trailers are 90% A12 34B and 10% AB1 23C.

The draw `language` makes 0.36% of ordinary and green plates French. That is 26,761 over 7.5 million. A French ordinary plate has no era draw. The rest of the 6,663 cars are 334 personalised, 164 green and 29 French, which with 139 from elsewhere and 5,997 ordinary plates makes 6,663.

### Serials that belong to nobody

A plate the game shows must not be the plate of a real person. Each format has a pool of texts with the right look that Ontario does not issue, using the issued ranges and unused letters in the references.

|Format|Rule|Pool|
|---|---|---|
|ABCD 123, A and B|a G or U in third or fourth place|21 × 88 × 999 = 1,846,152 each|
|ABCD 123, C without CM and CN|same|19 × 88 × 999 = 1,670,328|
|ABCD 123, D up to DM|same|11 × 88 × 999 = 967,032|
|2020 blue, green, dealer|same, in the last two letters|88 × 999 = 87,912 each|
|FABC 123|same, second letter A or B|175,824|
|123 ABC, 1994|a G or U in the last two letters|5 × 88 × 999 = 439,560|
|123 ABC, 1986, without C and D|same|14 × 88 × 999 = 1,230,768|
|ABC 123, three eras|a G in the last two letters. U was used until 1976|472,527, 171,828 and 257,742|
|AB 12345|AA to CE with 00001–10000. Real ones start at 10001|47 × 10,000 = 470,000|
|123 4AB|001–099. Real ones start at 100|99 × 9 × 441 = 392,931|
|AB1 234|a G or U in the letters|88 × 10 × 999 = 879,120|
|1A2B3 and 12A3B|a G or U in the letters|88 × 1,000 = 88,000 each|
|A12 34B|second part 00–09. Real ones start at 10|21 × 10 × 99 × 21 = 436,590|
|AB1 23C|a G or U in the first two letters|88 × 10 × 99 × 21 = 1,829,520|
|1H2345|9H0001–9H9999. The last known real one is 8H1165|9,999|

With 21 normal letters, two places with at least one of G or U give 23² − 21² = 88 pairs. Outside Ontario the first letter is W, X, Y or Z, which slow issue in order has not reached in the ranges I saw. The builder checks each of the 42 rows against its page and writes the last real serial beside it. If a place has reached W, use a letter that place skips. Six-digit texts start with 9, which gives 100,000. Dealer and service plates share one pool.

A block list of 120 three- and four-letter strings removes insults, slurs and drug names in English and French. A removed string is taken out of its pool before numbering. The smallest pool may lose seven letter blocks: 87,912 − 7 × 999 = 80,919, which stays above the 80,000 that uniqueness needs.

Personalised texts are written for the game: 600 plain ones such as `N0 SLEEP` and `SNOWDAY`, and 400 stems with 200 number or crown forms, 80,000 in all. The 334 parked cars take plain texts in the order of the list, without repeats, and all other vehicles take the forms by number. Each text has 2 to 8 characters, or 2 to 5 on a motorcycle. They contain no names, companies, schools or politics, following the refusal reasons of the ministry. A real car could still have the same words, because the list of personalised plates is not public. A quarter of them, chosen, have one of the 12 graphics at the left and then at most 6 characters.

### Why two vehicles never share a plate

Hashing alone would give duplicates, so each vehicle also has a whole number.

|Vehicles|Numbers|
|---|---|
|Parked cars in the committed list|0–9,999|
|Cars of households and later parked sources|10,000–19,999|
|Police, taxis, trucks, story cars and the player|20,000–29,999|
|Traffic|30,000–79,999|

The text at place `(number × 48,271 + offset) mod pool` is taken. The number 48,271 is prime and does not divide any pool above, so two different numbers below the pool size never give the same text. The offset is fixed per pool and spreads the start. Pools do not overlap, so uniqueness holds over all of Ontario. Bus, farm, school bus, cross-border and historic pools are smaller. Their providers pass a number inside the pool, counted from 0.

A build tool writes the parked list from the keys of the current map, as 32-bit hashes in a fixed order: 6,663 × 4 = 26,652 bytes. It only appends. A key that leaves the map keeps its place, so no other car changes. It stops the build on a hash clash, which has a chance of about 6,663² / 2 / 2³² = 0.5%. A key it does not know at run time takes a free number from 10,000 up in the order of registration, which is saved.

A driver's `id` counts up from 0 at each load, so ids are unique only within one session. A driver's number is 30,000 + (id mod 50,000). If that number is held by a live or remembered plate, the next free one is used. `driver/` keys are already dropped on reload.

### Fixings, wear and dirt

Each plate has draws of its own for these. All shares are chosen except peeling.

|Trait|Share and size|
|---|---|
|Holder|45% bare with two or four 14 mm bolt heads, 45% black plastic frame, 5% metal frame, 5% clear cover, which is illegal|
|Frame text|a made-up dealer name from a list of 40, on half of the plastic frames|
|Front plate missing|2% of Ontario cars. The bare bumper or empty holder shows|
|Bend|12% of front plates by 5–12 mm, 1.5% by 12–25 mm at one corner. 3% of rear plates by 5–12 mm|
|Peeling|2.5% of B, 2% of A and 1% of C plates, 64 parked cars, or 1.0% in all, near the reported 1%|
|Validation sticker|on 85% of plates issued before 13 March 2022, when stickers ended. A 25 × 38 mm colour patch at top right, on the rear for cars and on the front for commercial plates|
|Rust|only at bolt holes, on plates from before 2010, streaks 5–40 mm long|
|Fading|0 for D, 0.1 for C, 0.25 for B, 0.4 for A and 0.55 for older, as the share the ink moves towards the sheet colour|

Peeling lifts the printed film in patches from an edge. It leaves dull bare aluminium, and the raised letters are still there with no ink. The 2020 blue plate never peels, chosen because it used another laminate and few are left.

Dirt is a number from 0 to 1. The date comes from `ctx.clock.current()`, which follows the live clock, the harness and the QA pin. `now()` of the `game-clock` service does not follow a pin. Until `vehicle-paint-dirt-and-salt` ships, `dirt = min(0.7, 0.3 × a + 0.35 × s × b)`. `a` and `b` are draws of the plate and `s` is 1 from 1 November to 30 April and 0 otherwise. So the most in summer is 0.30, and the most in winter is 0.65. The lower edge gets 1.4 times the dirt and the upper edge 0.6 times, so the highest local value is 0.65 × 1.4 = 0.91. Colours are salt grey `#b9b8b0` in winter and brown `#6b5d4b` in summer. `wash` sets the dirt to 0, and it returns in a straight line over 14 days.

Water, ice and snow come from `sample` of the `surface-weather-layer` service, at the middle of the car's roof with normal (0, 1, 0), level `object` and part `plate-roof`. The rows that layer keeps for each car cannot be used: they hold −1 for every parked car that has not moved. Sample a car when it first comes within 43 m and again after a notice from `subscribe`, at most 20 cars a frame, chosen and not timed. A car farther away takes the open-sky value. Rain makes the sheet darker by 8% and smoother. Snow of 30 mm or more on the car covers the top 60% of a rear plate of a parked car. Driving above 30 km/h for 60 s clears it.

### Day and night

The sheet has roughness 0.42 and the bare metal uses the material library's metal family. In low sun the raised edges must show, because normals come from the height of the letters. The material is passed once to `receiver(ctx.gfx.air, material, 'surface')` from `night-light-rendering`. Without that call no street lamp or headlight in the game reaches it.

Reflective plates return light towards its source. When the player drives with low beams, a plate is brightened by `1 + 7 × k × r`. `k` falls from 1 at an angle of 0.5° between lamp, plate and camera to 0 at 2.5°. `r` is the lamp's light on the plate from 0 to 1. Non-reflective designs use 1. On `on-2020` the letters and the blue sheet both brighten, and above r = 0.5 their contrast falls to 1.6 to 1, so it is as hard to read at night as the real one. On all other designs only the sheet brightens. At its most the plate is 8 times brighter and is capped at 0.9 before the lens, so it never blooms into an unreadable white block. All of this is chosen.

At night a moving car lights its rear plate. When `vehicle-lights` runs, its lamp of 2 cd does it. Until then the plate adds its own colour × 0.35 × `smoothstep(0.03, 0.67, night)`, the same curve the current bodies use for their lamps. A parked car's plate is dark.

### Seeing and reading

`points(vehicle, side)` gives one point per character for `perception`, with `detail: 'plate'`, a different `role` for each (`plate/0`, `plate/1` and so on), `index`, `length`, `value`, `V`, position and outward normal. The space between groups is not a character and the crown is not one, except on personalised plates. `resolve` keeps one list of plate characters per sample, so a sample may hold one side of one vehicle only. Two plates in one sample would overwrite each other.

The rules of `resolve` do the rest. A person reads all characters within 5q m and only the last two from there to 10q m. The distance is measured in space from the eye, which is 1.58 m above the feet of a standing person. The plate must be within 60° of its normal, 55° to each side of the view and 45° above or below it, and nothing solid may stand between. `q` is light × V × weather, with 0.75 in rain or snow and 0.5 in fog. In full sun q is 1. When the car itself or a building blocks the sun, light is halved, so the limits fall to 2.5 and 5 m. The live scene passes no lamps, so outdoor light is 0 once the sun is 6° below the horizon, and then nobody reads a plate, however bright it looks to the player. This item does not change that.

Points stand 5 mm in front of the letters. Where that is still inside the vehicle's own collision shape, the plate would be hidden from everyone. The family car's box reaches 2.320 m from its middle, the box of all three visitors 2.415 m, and the motorcycle's capsule 1.105 m. For these, and for any registered vehicle with the same problem, the points move out along the normal to 15 mm beyond the shape.

Each point has a visibility `V = (1 − 0.9 × dirt) × (1 − snow) × (1 − 0.7 × peel) × c`. `dirt` is the local value at the lower edge of the character. `c` is 0.85 behind a clear cover and 1 otherwise. A clean plate gives V = 1 and 5 m. With the worst winter dirt V is 1 − 0.9 × 0.91 = 0.181, so full reading needs 0.905 m and the last two characters 1.81 m. A standing eye is at least 1.09 m above a rear plate, so the person has to bend down. Under snow V is 0. A hidden character is an empty string in the fact when another one is read, and there is no plate in the fact when none is. The point always holds the real character.

### Drawing

All plates share one material and three shapes. No plate has a texture of its own.

|Level|Distance on laptop|Distance on phone|Triangles|
|---|---|---|---|
|near|up to 12 m|up to 8 m|568: sheet 256, rim 96, bolts 96, frame 120|
|mid|to 43 m|to 28 m|64, a bent 8 × 4 grid with bolts and frame drawn in the shader|
|far|as far as the car|as far as the car|2|

One metre of view is 1.063 × d / 600 m per pixel at 56° and 600 pixels. At 12 m a pixel is 21 mm, more than a 14 mm bolt head. At 43 m it is 76 mm, three times a 25 mm bend. The distance is from the camera, not from the player, because `Motors` measures from the player and the camera stands up to 7 m behind. Levels change with 1 m of overlap. A phone 390 pixels high reaches the same sizes at 0.65 times the distance.

An instance holds its matrix (64 bytes) and 32 bytes: eight 6-bit characters, design, layout, holder, bend, wear seed, dirt, stickers, and the average ink of its text. The shader looks up the base layer, then the letter for the current pixel. This is one draw per level, plus one for the clear covers, which makes four. When a letter would be under 4 pixels tall, it moves to the average ink colour in linear light, so distant plates do not shimmer and keep their brightness.

|Data|Laptop|Phone or no BC7|
|---|---|---|
|64 design layers|512 × 256 BC7, 11,187,200 B|256 × 128 RGBA8, 11,184,896 B|
|240 letters, 6 sets × 40, ink and height|64 × 128, 5,243,040 B|32 × 64, 1,310,880 B|
|Wear tile 256 × 256|349,524 B|349,524 B|
|4,896 instances × 96 B|470,016 B|470,016 B|
|Shapes|60,000 B|60,000 B|
|Total|17,309,780 B|13,375,316 B|

These bytes are sums of planned sizes. None is measured. The budget for a new item is 33,554,432 and 16,777,216 bytes, from `tools/things/performance-budget/ledger.mjs`. The 64 layers are 17 Ontario, 3 sheets of 4 graphics, 14 Canadian and 30 US.

In the current map 789 parked cars are within 206 m of the densest point at (269.41, 184.66), 145 are within 43 m of the point at (415.37, 105.76), and 18 are within 12 m of the point at (715.72, 23.94). Near and mid plates that face away are not drawn. Traffic is drawn within 274 m of the player. In Node runs of 8 minutes at 17:30, the busiest hour, at most 109 drivers were that close to one place. The 151 below is a chosen higher number. A safe sum, as if all three fell together with 151 moving cars, is 24 near, 175 mid and 2 × (789 + 151) = 1,880 far: 24 × 568 + 175 × 64 + 1,880 × 2 = 28,592 triangles. Against that, 78 detailed cars lose 168 each and 711 distant cars lose 24 each, which is 30,168. The limits are 4 draw calls, 100,000 and 50,000 triangles, and 1.0 ms and 2.0 ms at the 95th percentile on laptop and phone. The two times are the ledger's starting limits. The cost of this item in ms is unknown until Milestone 1 measures it. Plates cast no shadow, because they sit 30 to 40 mm from the body.

## States and edge cases

- **Files late or missing.** Setup starts the loads and does not wait for them. It catches every error of its own, because a throw in one item's `setup` rolls back all items and the map. `update` catches its own errors too, since a throw there removes this item and every item that requires it. The old boxes stay until the design layers, letters and shapes have all loaded. Then they are swapped in one frame. If one file fails or has not arrived after 20 s, chosen as longer than a slow phone load, the old boxes stay for the session, one error is logged, and the records and lookups still work.
- **A model with another plate count.** If a body has not exactly 84 + 84 triangles in the boxes above, it keeps its box, gets no drawn plate, and the log names it.
- **Moving a car.** A parked car that is driven away and parked elsewhere keeps its key and its plate. A car pulled from traffic keeps `driver/<id>`. A matrix is read each frame for moving cars and at each refresh for parked cars.
- **Open door.** `Cabins.showDoor` draws one car as a split body in three cases: for 1.3 s when the player gets out, while a driver is pulled out or the player enters that car, and while the driver returns. In all three the car is left out of the `Motors` batches, and `openDoor` is set in only some of them. The plate hook therefore takes the car that `showDoor` returns. An ordinary parked car shows no split door when the player gets in.
- **Family car.** `state.plate` in `src/fleet.ts` says who holds the plate. While the seller owns the car it shows the seller's plate. The sale sets the value to null, so both places are empty. Paying at the register step gives the buyer a new D plate, because in Ontario the plate stays with the person and not the car. The seller's record is kept and has no vehicle. Selling later works the same way for the next buyer. The $59.00 fee in the code does not change. `sync` in `src/fleet-world.ts` is private and sends no event, so the item compares `ctx.city.state.data.fleet?.revision` each frame and reads `plate` when it changes. No saved fleet means the start state, where the seller holds the plate. The plate is hidden whenever the car's mesh is.
- **Plaza motorcycle.** It is bought for $5,500 with no registration step. It shows one plate from the start and keeps it after the sale, chosen because the game has no seller's record for it.
- **Plate removed or stolen.** A plate belongs to a record and hangs on a side of a vehicle. Front and rear can be on different cars. `vehicleOf` returns the registered vehicle and `carriers` the vehicles that show it.
- **Repeated or old request.** Each change has an id and the expected revision. The same id returns the first answer. An old revision returns `stale` and changes nothing. A list of changes is checked in full first and applied in full or not at all. A row must carry the revision that the row before it in the same list produces.
- **Two places, one text.** Quebec and Ontario may show the same characters. A lookup without a place returns both.
- **A lost bumper or trunk lid.** The plate goes with the part.
- **New classes later.** When the catalogue gives real powertrains, an untouched car may get another plate once. Plates that are owned, held or moved are stored in full and never change.
- **Alberta before 9 November 2026.** Plates are dated. The new design appears only for a game date on or after that day, on 5% of Alberta cars, chosen for a design that is only weeks old. A clock set back shows the older design.
- **Save.** Version 1 stores changed and held records only, at most 2,000, about 160 bytes each and 320,000 in all, chosen and not measured. They go through `save()` and `ctx.checkpoint()` into this item's own record in `localStorage`. Above 2,000, the oldest unheld record is dropped back to its rule. `accepts` checks only the outer shape. If it refused a record because of one bad row, the store would protect the whole record and never write again. Setup skips broken rows and counts them. A record whose vehicle is gone stays, without a vehicle.
- **Unknown names.** `register`, `issue` and `setCondition` refuse an unknown class, design, place or cause with `unknown` and log it once. Nothing falls back silently.
- **Slow listener.** Changes are committed first. Listeners are then called from a queue in `update`, for at most 1 ms a frame, chosen, and the rest wait for the next frame.
- **Restart and close.** `teardown` puts the old index ranges back, removes the group and clears the hooks. A start after that gives the same plates.
- **Streaming.** A pending load that ends after its area has gone is dropped. Its number is not freed.
- **Lost graphics context.** All layers are uploaded again from the kept bytes. No draw is done with partial data.
- **More than 4,896 plates.** The farthest are left out first. `Motors` cannot draw more than 2,416 cars, or 4,832 plates. The split-door car, family car, one visitor, motorcycle and six parked vehicles add at most 2 + 2 + 2 + 1 + 12 = 19.

## Interfaces

Code and tests go in `src/things/ontario-licence-plates/`, with `thing.ts` as entry. Blender scripts, the list tool and the audit go in `tools/things/ontario-licence-plates/`. Exports go in `public/assets/things/ontario-licence-plates/`. `requires` is `['material-library', 'surface-weather-layer', 'save-state']`, all built. `level-of-detail` is not used, because it picks levels for whole registered parts and not for single instances. The catalogue, vehicle framework and lights are not built. Naming one of them in `requires` would stop the game from starting. They connect through the calls below. `Motors` is `ctx.city.motors` and the family car is `ctx.city.life.vehicle`.

### Provided

- `plateOf(vehicle, side?)` returns a frozen record or null: `{id, jurisdiction, design, class, text, issued, holder, vehicle, attached: {front, rear}, accessible, condition, revision}`. `id` is place and text without spaces, such as `ON:BKUT412`.
- `vehicleOf(id)` and `carriers(id)`, described above.
- `find(text, jurisdiction?)` ignores case, spaces, hyphens and the crown. It returns a list.
- `match({pattern, length, jurisdiction?, colour?})` takes the array that perception gives, with an empty string for each unread character. It returns at most 50 records in order of `id`, and `more: true` when there are others. A pattern without any character is refused. It looks at registered vehicles only.
- `points(vehicle, side)` as above, or an empty list when that side has no plate.
- `issue`, `transfer`, `remove`, `attach` and `retire`, each with `{id, expected}`. A result is `{ok, record}` or `{ok: false, reason}`, with `stale`, `taken`, `unknown`, `wrong-size` or `no-plate`.
- `hold(id, reason)` returns a remover. A held plate survives after its driver has left, so a witness report stays valid.
- `wash(vehicle)`, `setDirt(vehicle, value)` and `setCondition(id, {bend, peel, cover})`.
- `register({vehicle, matrix, front, rear, class, powertrain, year, number?})` for vehicle families. It returns a remover. `matrix` is a live `Matrix4` that is read each frame, or a fixed one for parked vehicles. `front` and `rear` are socket transforms relative to the vehicle.
- `onChange(listener)` sends `{before, after, cause}` once per accepted change and returns a remover. A listener that throws is logged and skipped, and a slow one delays only later listeners.
- `designs()` lists the 64 layers with place, years, formats and sides, for `inspect-and-read` and map or phone screens.

### Changes to current code

- `src/motors.ts`: one optional field `plates` with `begin(set)`, `offer(car, matrix)` and `end(set)`. `set` is `parked` in `update`, which runs about every 0.13 s and keeps its rows until the next call. It is `moving` in `drive`, which runs every frame and replaces its rows. Each car that gets an instance is offered once. When the car families add their ordered list `special`, which is not in the code yet, cars it takes are offered too.
- `src/main.ts`: `presentCars` passes the car from `cabins.showDoor` to `motors.plates` inside the `moving` set. The same file gets the test getter `walk.licencePlates`.
- `src/fleet-world.ts`: return the mesh of the family car and the three visitor meshes, so the item can read their matrix and `visible`. They get the keys `fleet/SIM-CIVIC-01` and `visitor/<body>`. `src/fleet.ts` stays as it is.
- `src/cycles.ts`: hide the mesh `Plate` of the motorcycle once a drawn plate is ready, and use its transform.
- `src/plaza-van.ts`, `src/west-dock.ts` and `src/buses.ts`: recolour the three blanks, add the second holder and export both socket transforms. `bus()` draws into a batch for four parked buses and for `src/shift.ts`. Bus 2706 moves with `site.coachGroup`, so its matrix is live.
- Plates are drawn under `motors.group`, which `reflect` hides. `Motors` can hide that group when it has no cars, so the vans and buses use a second group in `ctx.scene`.
- Keep these tests passing: `traffic`, `traffic-clock`, `city-life`, `streets`, `tatham-lot`, `world-streaming`, `night-light-rendering`, `ambient-light-and-occlusion`, `fleet`, `fleet-contact`, `fleet-grade`, `fleet-route`, `driver-return`, `free-roam`, `terminal`, `bus-duty` and `route13`, all `tests/<name>.test.mjs`. There is no `cycles` test file. `tests/fleet-play.mjs`, `tests/cycle-ride.mjs` and `tests/driver-opening-play.mjs` need the running game.

### For dependants

- `vehicle-registry-and-plates` owns owners, insurance, papers and the hot list. It uses `plateOf`, `issue`, `transfer` and `onChange`.
- `suspect-identification` and `witness-reporting` use `points`, `match` and `hold`. They decide when a sample is sent, because this item sends none. A resident who sees one keeps it as an ordinary `observation` with event `perception`. Gossip cannot pass it on, since it carries only the station shove story today.
- `security-cameras` replaces its vehicle key with the text from `plateOf`. Its reader ranges stay its own.
- `parking-payment-and-permits`, `parking-pay-stations` and `traffic-enforcement` use `find`.
- `vehicle-lights` lights the plate. `vehicle-paint-dirt-and-salt` and `car-washes` use `setDirt` and `wash`.

### QA

The getter `walk.licencePlates` offers `still(on)`, `force(vehicle, {design, text, peel, bend, dirt, holder, level})`, `clear()`, `ready()`, `config(vehicle)`, `lamp({behind, height, light})`, `row(name)`, `stats()` with counts, triangles and bytes, and `view([position], [target], fov)`. It exists only with `?qa` on localhost. The name `walk.plateQA` is taken by room plates. `row` hangs a board with test plates 40 m above the plaza, centred at (268, 40, −232) and facing north, so no ground, wall or car is in the way.

`registerCapture('ontario-licence-plates', adapter)` has only `prepare`, `ready` and `observe`, because the harness calls no other name than those, `target` and `dispose`, and `prepare` takes the same settings as `force` for a list of vehicles. `ready` answers to the gate `ontario-licence-plates/drawn`.

## Coverage

|What|Count today|How|
|---|---|---|
|Parked cars|6,663 of 6,663, in Waterloo and Kitchener|rules above|
|Moving cars|all 424 traffic cars at 14:00 on a Tuesday, near or away. The number follows the hour, from 16 at 4:00 to 537 at 17:30|`driver/<id>`|
|Family car and visitors|1 and 3|own keys|
|Plaza motorcycle|1|motorcycle design|
|Catering van and dock van|2|`on-commercial`, two plates each|
|Terminal buses, or the practice bus in place of one|4|bus text, two plates each|
|Play tractor in the park, trains, mower|0|no plate|
|Police vehicles|0 drawn today|`register`, when that item ships|
|Bicycles|0|no plate in Ontario|
|New vehicle families|every vehicle|`register`|

I ran the rules over all parked cars in Node on the current map. From elsewhere: 59 Quebec, 18 New York, 15 Alberta, 9 Nova Scotia, 8 Michigan, 6 Florida, 5 British Columbia, and 19 from 12 other places. Some places do not occur. The audit shows those on a test row. After a map change the rules decide, not these numbers.

The last milestone checks every vehicle in the whole map, every design with every format, and the sizes at each socket.

## Art direction

- Build the sheet, rim, bolts and three frames in Blender by script, and export GLB. Make the letters from outlines written in the script, so ink and height come from one shape and always line up. The lettering is raised in the mesh's shading and not a picture laid on top.
- Draw six letter sets: wide Ontario, narrow 1994 Ontario, flat 2020, small motorcycle, and two North American sets. Ontario letters are plain, with even strokes and round corners where the metal bends. Compare them with the Commons photographs by eye. Do not use or trace a font file.
- Draw design layers by script too, with raised slogans on designs before 1994 and printed ones after.
- Ink sits on top of the raised part and thins at its edges. Older plates show this most. Dirt lies in lower corners and along the rim.
- A real lot looks uneven. Plates differ a little in height (±3 mm) and tilt (±1.5°), chosen, inside their recess.
- Bent plates curve from a corner or fold at the bolt line. They never look like cloth.
- Do not copy plate art from another game.

## Milestones

```json
[
  {"title": "One true Ontario plate on every parked and moving car", "goal": "Replace the blank boxes of all Motors cars and the split door with pressed crown plates that have unique, stable text."},
  {"title": "Ontario eras, green, blue, French and personalised", "goal": "Add the other Ontario car designs, their letter sets, the shares by era and class, and the 12 invented graphics."},
  {"title": "Plates from other provinces and US states", "goal": "Add 14 Canadian and 30 US designs with their formats, front-plate rules and shares by lot class."},
  {"title": "Family car, visitors and matching distance levels", "goal": "Draw plates on the family car and visitors, and make the three levels match so that no change is seen within budget."},
  {"title": "Holders, bends, peeling, stickers, dirt and snow", "goal": "Give each plate its own fixings and wear, winter salt and washing, and offer the reading points with their visibility."},
  {"title": "Plates at night and in headlights", "goal": "Light rear plates on moving cars and return headlight beams from reflective designs without glare."},
  {"title": "Commercial, motorcycle, dealer, trailer and bus plates", "goal": "Add the remaining Ontario classes, the plaza motorcycle, parked vans and buses, and the register call for vehicle families."},
  {"title": "Records, lookups, ownership and saving", "goal": "Offer lookups, partial matching, plate changes, the family car sale and saved records to other items."},
  {"title": "Whole map audit", "goal": "Check every vehicle, design, format and socket in Waterloo and Kitchener and settle the time and memory budget."}
]
```

Milestone 1 uses only the crown design: a car whose rule needs a later design shows a D text with its own number until that milestone ships. It already changes between the three shapes at the stated distances. Milestone 4 makes the change invisible. Until Milestone 4 the family car and visitors keep their own boxes, and until Milestone 7 the vans, buses and motorcycle keep their blanks.

## Acceptance checks

No check has been run, because nothing here is built. Places, floors, camera points and counts were traced in code and computed in Node on the current map. None was seen in the running game.

**Shared setup.** Use the capture harness with `?qa` on localhost, `viewport` 960 × 600, `when` `2026-10-06T14:00:00-04:00`, `sky` `Clear` and `seed` 317. Replacing `Date.now` alone does not work. The offset must be the one Toronto has on that day, −05:00 from 1 November 2026. The seed does not reach traffic, which always starts from its own fixed seed and depends only on the hour and weekday. Wait for `document.body` to have class `ready`, for `walk.things.ready` to be true, and for `walk.licencePlates.ready()`, which each milestone provides for its own parts. Call `walk.freeze()`. Positions are metres east and south, and angles are radians. Player views await `walk.go(x, z, yaw, 0.10)`, which puts the camera about 7 m from the plate. Close views use `view` with 55°. Then one metre is 576 / d pixels, so at 2 m a plate is 88 × 44 and at 1 m 176 × 88 pixels, and letters are 19 and 39 pixels tall. The close cameras are 2 m from the plate along its normal, with the pitch of the car included. All ten player points are free of walls and water. The sun stands 40° high in the south-southwest. It lights the rear plates of AB, 1982, Green, Blue and French and the front of C. The rears of C, NY, Own, Peel and QC are in the shade of their own car.

|Name|Car|Player view|Close camera → plate|
|---|---|---|---|
|C|`252.57/-243.25/0`|(249.516, −246.879), −2.655|(250.534, 8.221, −247.088) → (251.466, 8.060, −245.326)|
|NY|`262.32/-232.44/2`|(264.493, −236.409), 2.419|(265.083, 7.325, −235.547) → (263.761, 7.261, −234.049)|
|AB|`282.04/-241.03/1`|(279.885, −236.760), −0.678|(279.253, 7.432, −237.563) → (280.506, 7.470, −239.121)|
|1982|`280.16/-242.84/1`|(277.975, −238.579), −0.685|(277.351, 7.480, −239.385) → (278.615, 7.513, −240.934)|
|Green|`263.26/-206.22/2`|(261.079, −202.257), −0.726|(260.481, 6.594, −203.089) → (261.808, 6.647, −204.585)|
|Own|`285.37/-205.23/3`|(287.567, −209.370), 2.440|(288.169, 6.836, −208.530) → (286.878, 6.780, −207.004)|
|Blue|`196.92/-583.98/1`|(199.980, −580.301), 0.484|(198.988, 7.497, −580.029) → (198.058, 7.585, −581.797)|
|Peel|`294.64/-230.64/0`|(296.828, −234.851), 2.450|(297.425, 7.622, −234.030) → (296.150, 7.568, −232.490)|
|French|`320.19/-269.97/0`|(323.144, −266.262), 0.460|(322.133, 8.609, −266.059) → (321.246, 8.511, −267.848)|
|QC|`347.82/-191.01/0`|(344.850, −194.707), −2.677|(345.841, 6.996, −194.954) → (346.736, 7.063, −193.167)|

Wide plaza view: camera (290, 16, −250) → (268, 8, −232), 55°. By projection, without things in front, 36 plates face it. Wide Lot C view: camera (342.13, 6.13, 325.61) → (334.13, −2.20, 317.61), 55°, with 35 plates.

1. **Milestone 1, first plates.** Take the player and close views of car C, the wide plaza view, a close view of the front of car C from (254.633, 7.386, −239.338) to (253.701, 7.547, −241.100), and one frame of the traffic view in check 4. Front and rear must show the same seven characters with a crown, starting with C. Every character must be readable in both close views. On the front, which faces the sun, the lit side of the letters is brighter than the shaded side. No blank box with ticks is left, except on the family car. In Node, the 6,663 cars give 6,663 different ids, and each loaded body loses 84 + 84 triangles. Edge case, in a plain `?qa` page because the harness stops on a failed file: serve one letter file as 404. The old boxes stay, one error is logged, `walk.things.ready` is still true and `plateOf` still answers.
2. **Milestone 2, Ontario eras.** Take the player and close views of 1982, Green, Own, Blue and French, and the wide plaza view. 1982 shows three letters first and raised `YOURS TO DISCOVER`. Blue is flat, with white letters. Node counts for Ontario cars are 1,945 D, 2,352 C, 70 blue, 984 B, 388 A, then 69, 109, 50, 20 and 10 for the older eras in table order, 29 French, 164 green and 334 personalised, which sum to 6,524. Edge case: force the text `WWWWWWWW` on car Own. Its 268 mm must stay inside the rim. No generated text contains a string on the block list.
3. **Milestone 3, other places.** Take the player and close views of NY, AB and QC, the wide plaza view, and the front of AB from (284.828, 7.475, −244.493) to (283.575, 7.438, −242.935). NY has a plate at both ends. The front of AB has none. Node counts are 36, 21 and 82 for the classes, 139 in all, with 59 Quebec and 18 New York. Edge case: pin noon on 8 and then 9 November 2026 with `walk.clockQA.pin(Date.parse('2026-11-08T12:00:00-05:00'), 'Clear')`. The new Alberta design occurs on no car on the first day and may occur on the second. `row('places')`, seen from (268, 40, −240), shows all 44 designs, and each is named correctly by a reviewer who sees them in random order without file names.
4. **Milestone 4, special cars and distance.** Go to (195.923, 1258.799), yaw −1.4040, pitch 0.10. Call `walk.step(1/60)` 600 times and keep every 60th frame. In Node 2 to 5 cars are within 60 m in this time. Each car's plate stays on its bumper within 2 pixels and its text never changes. Take the wide Lot C view, and a player view of the family car from (261.169, −242.972), yaw 0.500. Then compare levels: force near and mid for the plate of car C at 12 m, and mid and far at 43 m, along the normal of the plate. Inside the plate and 2 pixels around it the mean difference must be at most 2 of 255 and no pixel more than 24 of 255. Edge case: at (253.760, −243.880), beside car C, enter it, drive 20 m, stop and leave. Capture 0.6 s after leaving, while the split door is drawn, and again at 2 s. Both plates are there in both frames and the id is the same as before.
5. **Milestone 5, wear.** Take the player and close views of Peel, the wide plaza view, and the wide view again with `when` `2027-01-20T14:00:00-05:00` after `walk.environmentQA.capture({sky: 'Snow', precipitation: 'snow', celsius: -8, snowDepthM: 0.04}, [])`. Peel shows bare metal with raised letters. The rear plates of parked cars are white over the top 60%. The Node count is 64 peeling plates. For reading, pass `points` of car C to `resolve` from `senses.ts`, with light 1, no obstacle and an explicit `eye` on the normal through the plate's centre, turned to it. With forced dirt 0.65 V is 1 − 0.9 × 0.91 = 0.181. All seven characters are read at 0.88 m, only the last two at 0.95 m, and none at 1.85 m. After `wash` the limits are 5 and 10 m. After 7 pinned days the dirt is half of its rule value. Edge case: force a 25 mm bend at one corner. The corner must not enter the body or leave its bolts.
6. **Milestone 6, night.** With `when` at 22:00 on 6 October, take the player and close views of car C, the wide Lot C view, and the traffic view of check 4. Rear plates of moving cars are readable in a picture at 5 m, and those of parked cars stay dark away from street lamps. Then call `lamp({behind: 20, height: -0.65, light: 1})`, which puts lamps 20 m behind car C's rear plate and 0.65 m below the camera. The angle is atan(0.65 / 20) = 1.86°, so k = (2.5 − 1.86) / 2 = 0.32 and full lamp light gives 1 + 7 × 0.32 = 3.24. Compare with `light: 0`. The sheet is 3.24 times as bright in linear light within 5%, unless capped. Edge cases: at 0.3° the letters can still be told from the sheet, forcing `on-1982` gives a factor of 1, and forcing `on-2020` with full light gives a contrast of 1.6 to 1 within 0.2.
7. **Milestone 7, other classes.** Take a player view of the plaza motorcycle from (272.064, −257.784), yaw −2.642, and a close view from (273.037, 8.03, −258.088) to (273.996, 8.03, −256.332). Take player views, 2.2 m out, of the catering van's rear at (369.367, −241.489), yaw −1.132, the dock van's front at (−671.578, −207.932), yaw −2.666, and bus 2207's front at (206.138, −494.164), yaw 2.059. Take a wide view of `row('classes')`, with one test vehicle for each of the 10 rows in the class table. The motorcycle has one plate and the trailer one at the rear. The vans and a pickup have black letters and two plates. In 100,000 test keys the share of personalised commercial plates is 4.59% within 0.2 points. One standard deviation is 0.066 points. Edge cases: `register` with a socket of 200 × 100 mm for a car plate returns `wrong-size` and draws nothing, and the class `spaceship` returns `unknown`.
8. **Milestone 8, records.** Take the player view of car C before and after `remove` of its rear plate, a close view of the empty place, and the wide plaza view. In Node, `find` of each of the 6,663 texts returns its vehicle. With the reading setup of check 5 a clean plate at 7 m gives five empty strings and two characters, and `match` with them includes the car. At 4.9 m it gives seven. In the game, `walk.perception.probe(pose, sample, true)` with an eye 3 m from each end of car C reads all seven at the sunlit front and only the last two at the shaded rear. Pass `initial()` through `settle` of `src/fleet.ts` with `talk`, `offer`, `inspect`, `buy` and `register`, each with the current revision. The family car shows the seller's plate, then none after `buy`, then a new D plate, and the buyer pays 246,400 cents at the last step as before. Edge cases: repeat one request id, send an old revision, send a list whose second row is stale, reload from the save, and restart the item. The first gives the same answer, the second `stale`, the third changes nothing, and after the last two all 6,663 ids and the changed records are equal to before.
9. **Milestone 9, whole map.** The audit loads each streamed area and lists every drawn vehicle without a plate, and every text outside its format, pool or sides. The list is empty for the 6,663 parked cars, the 424 cars of `new Traffic(physics, 14, 2)`, the family car, visitors, motorcycle, two vans and four buses. Take player views at (274.45, 187.11) with yaw 0 and at (213.384, 1255.657) with yaw −0.3893, and the wide view of camera (258.46, 0.22, 328.12) → (258.46, −1.00, 228.12) at 56°. Edge case: from the first point go to (274.45, 487.11), 300 m away, and back. All parked plates in the pictures before and after are equal.
10. **Performance, Milestones 4 and 9.** At (269.41, 184.66), (415.37, 105.76) and (715.72, 23.94) turn the camera once around in 120 frames, three times, with and without this item. These are densest points inside car rows, so set the player there with `walk.p.teleport` and use only the camera. The item adds at most 4 draw calls. Its own triangles are at most 28,592 and never above 100,000 on laptop or 50,000 on phone. Its time at the 95th percentile is at most 1.0 ms on laptop and 2.0 ms on phone. `scope` of the performance budget measures only inside a session of `tools/things/performance-budget/run.mjs`. Elsewhere it just calls the function. `stats().bytes` is at most 17,309,780 and 13,375,316. Time a whole frame with `walk.render()` and a read of one pixel, because `info().ms` does not change while frozen.
11. **Full against reduced, Milestone 9.** In the wide plaza view and the view of 56° in check 9, draw all plates at level near and then with normal levels. The mean difference over plate pixels is at most 2 of 255, and at most 0.1% of all pixels differ by more than 24 of 255. Then move the camera sideways by 0.05 m for 60 frames. No plate beyond 20 m changes its average brightness by more than 3 of 255 between two frames.

## Out of scope

- Owners, insurance, papers, stolen plates and the hot list: `vehicle-registry-and-plates`.
- Police records and witness reports: `suspect-identification` and `witness-reporting`.
- Camera readers: `security-cameras`. Parking payment: `parking-payment-and-permits`.
- The hand action and tools for removing a plate: `vehicle-theft-and-security`. This item gives the commands.
- Permit cards, bumper stickers and invented university frames: `vehicle-personal-details`.
- Body dirt, salt and wash bays: `vehicle-paint-dirt-and-salt` and `car-washes`. Plate lamps: `vehicle-lights`.
- Recesses and positions on new vehicles: each family item. Which vehicles appear: `parked-vehicles` and `traffic-population-mix`.
- Veteran, year-of-manufacture, amateur radio, diplomatic, government and other reserved plates. They are about 0.06% of cars.
- Plates of 20 other states and other countries, and temporary paper permits.
