# Rooftop solar panels, antennas and mechanical penthouses

## Summary

Put the real things on the roofs of both cities. Houses get solar arrays, solar water heaters, attic hoods, plumbing pipes, skylights and a few old television antennas. Apartment and office towers get mechanical penthouses with open wells, cooling towers, chillers, air handlers, window-washing davit bases and paved patios. One survey record feeds the street view, the skyline and the fast-travel flight, so the roof the player leaves is the roof they see from above. In today's playable map that means 23 homes with solar found in the 2026 aerial picture, 5,539 attic hoods on 1,429 pitched homes and 56 tall buildings. Later milestones make fans, steam, snow, light and damage work and cover the rest of Waterloo and Kitchener.

## References

All pages, data and pictures were read on 24 December 2026. No footage was watched and no street-level roof picture was found, so heights are inferred. Aerial pictures are for measuring only and must never ship.

- [Waterloo aerial imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, spring 2026, 10 cm. I looked at 1,607 house and terrace footprints and 62 tower roofs. Take every surveyed position below.
- [Kitchener Building Permits](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Permits/FeatureServer/0), 77,013 records, edited 14 December 2026. 915 descriptions hold "solar". Take the addresses, dates and the panel counts that 75 of them state: least 12, middle 34 to 39, most 42.
- [Kitchener 2026 aerial imagery](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer), layer 48. Its licence does not allow reuse. Take the size and place of each permitted array.
- [Kitchener Building Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), edited 8 December 2026. 162 outlines have 8 storeys or more and 24 have 20 or more. Take the tower list.
- [OpenStreetMap](https://www.openstreetmap.org/copyright), read through Overpass, data of 24 December 2026. It has 59 roof arrays in both cities and no cooling tower. Take it as a cross-check only.
- [Canadian Solar CS6K data sheet](https://s3.amazonaws.com/ecodirect_docs/CANADIAN/CS6K/CS6K-290-300MS_All-Black_Data_Sheet-35mm.pdf), April 2018. Take the older panel: 1.650 × 0.992 × 0.035 m, 18.2 kg, 6 × 10 square cells.
- [Canadian Solar CS6R data sheet](https://cdn.shopify.com/s/files/1/0630/3360/6371/files/Datenblatt_CanadianSolarCS6R_395MS.pdf), March 2023. Take the newer all-black panel: 1.722 × 1.134 × 0.030 m, 21.3 kg, two halves of 9 × 6 half cells.
- [EVAPCO ESWA closed circuit cooler](https://www.evapco.com/sites/evapco.com/files/2024-02/ESWA%20Closed%20Circuit%20Cooler%20Brochure.pdf), February 2024. The smallest model is 2.578 × 2.731 m, 4.29 to 5.28 m high and 5,439 kg full. Take the shape: a galvanized casing, louvres low on the sides and one large fan facing up.
- [Pro-Bel davit systems](https://pro-bel.com/3-davit-systems-brochure-2/), about April 2021. Take a fixed base pier 0.457 m high, a portable arm with a 1.83 m reach, and the fact that bases stay on the roof while arms are put away.
- [Ontario Building Code, 7.5.6.5](https://obc-342.pages.dev/volume-1/division-b/part-7/b-7.5.6.5.), an unofficial copy. Vent pipes are 3 inches at the roof, rise at least 0.15 m and stand 2 m above an occupied roof. Take pipe size, height and 0.50 m square flashing.
- [Ontario Building Code, 9.19.1.2](https://obc-342.pages.dev/volume-1/division-b/part-9/b-9.19.1.2.), same copy. Attic openings equal 1/300 of the ceiling, with at least a quarter near the top. Take the hood count.
- [VELUX fixed skylight data sheet](https://cdn.intelligencebank.com/us/share/M7y7/GyMg/Y499/original/FS+Product-Data-Sheet), January 2024. Deck-mounted skylights need a pitch of 14 to 85°. Take the lower limit.
- [Channel Master antenna guide](https://pdf.lowes.com/productdocuments/b65c4d24-a38f-4a53-9383-0b34da909521/08181726.pdf), September 2014. Take the look: a long boom, crossing elements that shrink toward the front and a mast clamp.
- [Transport Canada Standard 621](https://tc.canada.ca/en/corporate-services/acts-regulations/list-regulations/canadian-aviation-regulations-sor-96-433/standards/standard-621-obstacle-marking-lighting-canadian-aviation-regulations-cars), found by search and not read in full. Lights start at 90 m above the ground. The tallest building in the live map is 82.35 m, so none gets one.
- [Enova Power, distributed energy](https://enovapower.com/saving-energy-and-money/distributed-energy-resources/). Small generators are at most 12 kW. Take the upper size of a home array.
- [Roof kit](roof-kit.md), [building shell generator](building-shell-generator.md) and [apartment amenity spaces](apartment-amenity-spaces.md), specs in this repository. Take the split of ownership below.

## Player experience

**A good one.** Walking down a crescent the player sees sun slide across a dark grid of 38 panels on a front roof, with white rails and seven panels missing at the bottom around a pipe. Two streets away an old antenna leans over a chimney. They choose a trip. The camera pulls up once, twice, and the same 38 panels are below, in the same gap-toothed shape. On the third pull whole towers show their white-rimmed wells, each with a fan turning in a grey box. Later, on a roof between two student towers, they sit out of the wind under a black pergola, twenty metres above the street.

**A bad one.** Every tower wears the same three grey boxes. The house had a chimney from the street and none from the air. The panels are a flat blue sticker that flickers during the flight. A fan spins backwards.

**What the player can do.** Look, and recognise places from above. Once another item brings them up, walk on the roofs, hide behind a cooling tower, sit at a patio table, look over the parapet, break panels, and stop the fans by cutting the power. Nothing on a roof asks for a button press unless it is a door or a seat.

## Behaviour and numbers

### One record for every roof

`roofs.json` holds one row for each building, keyed by its map ID. A row lists fittings. Each fitting has an ID that never changes, a kind, a variant, a centre, a facing, a size, a height above the roof, a source and a label: `observed`, `inferred` or `ruled`. Observed was seen in a picture. Inferred was worked out from something seen, such as a shadow. Ruled comes from the rules below. The street, skyline and flight must read this file and nothing else for fittings.

**Placing from the picture.** The aerial picture leans, and by a different amount in each place. The roof of Hespeler House, 65.19 m up, sits about 4.6 m east and 7.5 m south of its map outline. The roof of 693974816, 49.99 m up, sits about 4.4 m west and 2.1 m north. So measure each fitting from the visible edge of its own roof, as a fraction of roof length and width, and apply that fraction to the map outline. Never copy picture coordinates.

**Heights from shadows.** Beacon Tower is 49.59 m tall and casts about 30 m, so 1 m of height casts 0.604 m. Divide a shadow by 0.604. A value read this way is good to ±0.3 m.

**When the map roof has another shape.** If the roof plane under a fitting faces more than 45° away from the observed direction, move the fitting to the nearest free place on a plane that faces within 45° of it. If there is none, leave it out and print the ID in the audit. 45° is chosen, because beyond it sun and shadow land on the wrong side.

### Solar arrays

|Variant |Panel |Frame and rail |Cells |Used for|
|---|---|---|---|---|
|`silver` |1.650 × 0.992 × 0.035 m |Bright aluminium |Blue, white grid |Arrays before 2016|
|`white` |same |White, as at 220675430 |Dark blue |Observed only|
|`black` |1.722 × 1.134 × 0.030 m |Black |Near black, thin lines |2016 and later|
|`thermal` |2.20 × 1.20 × 0.09 m |Dark bronze |One black sheet under glass |Solar water heating|

The 2016 split is chosen. The thermal size is inferred from two panels that together cover about 2.5 × 2.2 m in the picture.

- Panels lie parallel to the roof with the glass 0.12 m above the shingles, on two rails for each row. The clearance is chosen.
- Gaps between panels are 0.020 m. Panels keep 0.20 m from hoods, pipes, skylights, folds and roof edges, the roof kit's own limit. An observed array may come closer to a ridge or edge, but may never cross it.
- On flat roofs rows tilt 10° south or along the roof axis, whichever is within 30° of south, and rows stand 1.60 m apart from front edge to front edge. A panel laid sideways is 0.992 m deep and rises 0.992 × sin 10° = 0.172 m. All chosen.
- One grey conduit, 0.027 m wide, leaves the lowest corner and runs down the nearest wall to a box 0.30 × 0.40 × 0.15 m at 1.5 m, chosen. `house-exterior-services` takes the box over when it exists.

**The first house, 220675430.** Its map roof is 16.96 m wide and 11.05 m deep with a rise of 2.33 m. The pitch is atan(2.33 ÷ 5.525) = 22.87°, and each slope is 5.525 ÷ cos 22.87° = 5.996 m long. The array is on the front slope, facing south, and has exactly 38 panels standing upright: 15, 15, and then 4 at each end of the third row with seven left out.

- Width: 15 × 0.992 + 14 × 0.020 = 15.16 m, centred, which leaves 0.90 m at each side.
- Length down the slope: the top edge is 0.43 m below the ridge. Rows run 0.43 to 2.08, 2.10 to 3.75 and 3.77 to 5.42 m. That leaves 0.58 m to the wall line.
- Four hoods stand 0.55 m down the rear slope at −5.2, −1.9, 1.6 and 4.8 m along the ridge from its middle. One white pipe stands in the gap at 0.6 m, 5.0 m down the front slope.
- Today `pitchedRoof` puts a brick stack 0.89 × 0.67 m at (−737.16, 677.77), 2.52 m down the front slope, inside the second row. The picture shows no stack. Leave it out for this house. The flight never drew it, because `pitchedRoof` adds stacks only to near homes. The general rule is that something observed always beats something the old code made up.

**Which homes have arrays.** Waterloo publishes no permits, so the picture decides. 23 of 1,474 homes in the live map have one, 1.56%. In Kitchener use the permits: 884 of the 915 are not cancelled, 9 of those are about solariums and one is an office renovation, which leaves 874. Keep permits about removing or moving panels, because they prove an array, and settle each with the picture. Where the picture is hidden by trees use `silver` before 2016 and `black` after, and the count from the permit, or 34 when none is given.

### Hoods and pipes

A hood is the roof kit's own: 0.40 m base, 0.20 m throat, 0.22 m high. The code asks for 1/300 of the ceiling as openings, a quarter of it near the top, and one throat is 0.04 m². So a home needs footprint ÷ 300 ÷ 4 ÷ 0.04 = footprint ÷ 48 hoods, rounded up, from 1 to 8. For 220675430 that is 187 ÷ 48 = 3.9, so 4, which is what the picture shows. Space them evenly on the rear slope, 0.55 m below the ridge, and leave out any that would hit a skylight or stack.

Each pitched home also gets one plumbing pipe, 0.089 m across and 0.30 m high, with a 0.50 m square flashing. 0.30 m is chosen: twice the least allowed, and what shows above old snow. Homes over 180 m² of footprint get a second, chosen. Pipes sit on the slope away from the street, 1.5 m above the eave, unless observed. On an occupied tower deck pipes are 2.00 m high.

### Skylights

The opening, curb, frame and glass are the roof kit's: 0.80 × 1.20 m clear, 0.96 × 1.36 m over the frame. This item only chooses where. In a random sample of 60 homes, 6 had one or two, 10%. Survey each home as below. Where trees hide the roof, use pitched homes whose ID leaves 3 after division by 10, which picks 134 of the 1,429 before the survey. Skip pitches under 14°. By day the glass shows sky and a dark shaft. From dusk a skylight glows when its room is lit. Until rooms report light, it stays dark.

House 766794180 has a skylight at (−187.73, 981.56) on the slope that faces south-east, pitch 36.2°, and a two-panel water heater beside it. In the map the heater's own spot is on a slope facing south-west, so by the 45° rule it moves to the south-east slope, 2.6 m south-west of the skylight.

### Old television antennas

No antenna can be made out at 10 cm, so every one is ruled. Homes whose ID leaves 7 after division by 40, that have a pitched roof and no solar array, get one. In the live map that is 35 of 1,474, 2.4%, chosen as rare enough to notice. The [Toronto Star](https://www.pressreader.com/canada/toronto-star/20200229/281745566428057) reported in 2020 that about 15% of Canadians use an antenna, most of which would be indoors.

- Boom 2.30 m long, 0.025 m square. 14 thin elements on it. The longest is half a wave at 57 MHz, 150 ÷ 57 = 2.63 m. The shortest is half a wave at 470 MHz, 150 ÷ 470 = 0.32 m. Lengths shrink evenly by ratio.
- Mast 0.038 m thick, strapped to the chimney the house already shows, its top 2.0 m above the brick shaft, not above the cap. IDs that leave 1 after division by 3 have a black pipe instead of a brick shaft, so they count as homes without a chimney. A house without a chimney gets a tripod 0.90 m wide on the ridge.
- One in three has lost two elements and one in four leans 6°, by ID, chosen. Aim is east toward Toronto for two in three and south-east toward Buffalo for the rest, chosen.
- One flat brown cable runs down to the eave.
- In wind the boom swings by 0.004° × speed², at most 3°. At 10 m/s that is 0.4° and at 25 m/s, the most the game's weather allows, it is 2.5°. The 3° limit only guards against gusts added later. Chosen, so it is still on an ordinary day.

### Mechanical penthouses

**Hespeler House, 760268547.** The roof is at 10.57 + 65.19 = 75.76 m and covers 971 m². Local axes start at the roof centre (496.36, −387.41). U points along (0.882, −0.471) and V along (0.471, 0.882). All positions are observed and all heights are inferred from shadows.

|Part |Centre U, V |Size |Height above the roof|
|---|---|---|---|
|Penthouse with its screens |0, 0 |30.3 × 13.7 m |3.3 m|
|East well, open to the sky |12.0, 0 |5.7 × 13.3 m inside |floor at 0|
|West well |−12.0, 0 |5.7 × 13.3 m inside |floor at 0|
|Roofed middle |0, 0 |18.0 × 13.7 m |3.0 m, 0.30 m below the cap|
|Cooling tower |12.0, 1.2 |2.6 × 2.6 m |3.2 m casing, fan ring to 3.55 m|
|Cream air handler |12.7, −3.7 |1.3 × 2.6 m |1.7 m, chosen|

Screens are 0.20 m thick with a white cap 0.50 m wide. The whole block stays 4.2 m or more from the outline, so a person can walk all the way round. The west well has only pipes and two small fans, because nothing else can be made out. A steel service door, 1.000 × 2.144 m, stands in the south face at U 3.0, and another opens from the middle into the east well.

**Other towers with a survey.** ICON has two such roofs, each with a cooling tower 3.0 m wide and about 4.2 m high, wrapped pipes, a long grey air handler and a cream unit. 222 Albert Street, 438272087, has a sunk well along its west side with a six-fan chiller, 4.2 × 2.1 × 2.4 m, near (834, −456) on its tower roof, and a unit with a white duct. 228 Albert Street, 438272086, has the same chiller, and building 760090114 one with eight fans. 693974816 and its sister towers have one pale unit with two fans in an open well. Marsland Centre, 89585912, has two ten-fan chillers, 5.8 × 2.3 m, joined by white pipes. Older towers such as Beacon Tower have plain brick or metal boxes and small fans.

**Towers without one.** A flat-roofed city building with 8 or more levels and at least 24 m of height, 56 in the live map, gets a ruled penthouse: 0.71 of the roof's length and 0.56 of its width, Hespeler House's own ratios, and 3.3 m high. Shrink it in steps of 5% until every corner stays 2.0 m inside the outline. Under 4 × 4 m, use one box of 3 × 3 × 2.6 m. Buildings after 2005 get the open well with a cooling tower. Older ones get closed boxes. The year and all of these limits are chosen.

**Lower flat roofs.** Of 401 buildings over 7 m without a pitched roof, the other 345 keep whatever the street view draws today. That is not always a box: `roofPlant` draws nothing on roofs below 3 levels, on roofs a tower part covers or where its box does not fit, and campus roofs can have up to 8 boxes. The record copies the size and place of what is drawn, or an empty list, so the flight can show the same.

### Fans, steam and noise

- **Cooling tower fan:** six blades, 2.2 m across. Speed share is (air − 12) ÷ 16, from 0 to 1, with air in °C. Full speed is 5 turns a second. At 12 °C it stops, at 20 °C it makes 2.5 turns and at 28 °C 5. Above 2 turns a second draw a blurred disc, because six blades at 60 pictures a second would seem to run backwards.
- **Chiller fans:** 0.86 m across. The number running is the count × (air − 16) ÷ 14, rounded up. Of six, none run at 16 °C, three at 23 °C and all at 30 °C.
- **Cream air handler:** always runs while there is power. Below 8 °C its flue gives white vapour 0.25 × (8 − air) m long, up to 6 m. At 0 °C that is 2 m and at −16 °C it is 6 m. It leans with the wind.
- A fan changes state only after the air has moved 1 °C past its limit, so it does not flutter.
- Sound at 1.5 m: cooling tower 74 dB at full speed, chiller 72, air handler 65. `audio-system` takes a gain, not decibels, so register each source with `r: 1.5` and gain 10^((level − 74) ÷ 20): 1.00, 0.79 and 0.35. All fan rules and levels are chosen.

### Davits and roof anchors

At 10 cm no davit can be told from a vent, so every base is ruled. Each of the 56 tall buildings has them.

- A base is a galvanized pier 0.457 m high and 0.20 m square on a 0.36 m plate, with a pin hole and a cap.
- Every straight roof edge of 4 m or more gets bases 1.0 m from each end and not over 3.6 m apart. The count is (length − 2) ÷ 3.6, rounded up, plus 1. An edge of 9.15 m gets 3 and one of 18.30 m gets 6. Use the roof outline, or each part of `city.parts` that ends 24 m or more above the ground. Hespeler House gets 42, and all 56 buildings 2,460, before any is dropped for a clash.
- A base stands 0.60 m inside a parapet 0.20 m thick, so 0.80 m from the wall face. An arm reaching 1.83 m hangs its rope 1.03 m outside.
- Between two bases, 1.80 m further in, is one yellow anchor ring 0.12 m wide.
- One pair of arms lies on a rack beside the penthouse. Arms go up only when another item asks. A raised arm has a mast 2.90 m high, so that its top clears a 0.50 m parapet by 2.40 m.

### Roof patios

|Place |What is there|
|---|---|
|710344443, the link roof between two student towers |Pavers, two black pergolas, two tables under them, four loungers, one white parasol|
|710344444, its twin to the west, 0.25 m lower at 32.47 m |The same, one more table|
|ICON 553423731, beside each tower |Bare paver walks. The large terrace belongs to `apartment-amenity-spaces`|
|203 Albert Street, 1086329663, main roof |Picnic tables, planters on the parapet, tall fins, a sunk plant well|
|203 Albert Street, lower roof 14.82 m above its base |Nothing from this item. Its five picnic tables belong to `apartment-amenity-spaces`, which names this podium|
|Beacon Tower 43352674, roof |Pavers and four parasols|

**The link roof 710344443** is 12.35 × 20.74 m at 13.13 + 19.59 = 32.72 m. In the picture it is about 14.6 m wide, so all places across it are scaled by 12.35 ÷ 14.6. Pavers 0.60 m square lift the walking surface to 32.78 m, chosen. South and north ends have solid white parapets 1.07 m high. The towers close the long sides. From the south-west corner (378.71, −965.42), U points along (0.898, −0.440) and V along (−0.441, −0.897).

|Part |U, V |Size|
|---|---|---|
|South pergola and table |6.5, 7.0 |5.6 × 4.0 m, 2.6 m high|
|North pergola and table |8.0, 16.7 |same|
|Loungers |4.4, 5.9, 8.1 and 9.5, all at V 2.8 |2.0 × 0.65 m|
|Parasol |11.0, 1.2 |1.6 m across, 2.4 m high|

Tables are 1.80 × 1.50 m with benches for six. Heights are chosen. Seats are real seats: add each as an `ActionPoint` with `seat`, its own `y` and a radius to `physics.streetActivity.points`, the list `src/life.ts` offers outdoors, and remove it on cleanup. The game has a sitting pose and no lying one, so people sit up on a lounger until another item adds a pose. This roof has no hours. Its door, on the wall of tower 693974816 at V 10.4, is locked to visitors.

### Walking up there

Today nobody can stand on these roofs, for three reasons that milestone 3 must all fix. A few other roofs, such as the parking deck and the West Heights terrace, already have their own height rules and stay as they are.

1. **Bodies.** For every record with a `deck`, register the roof with `physics-and-ragdoll` as one fixed body: convex slabs that follow the outline and holes, and parapets, screens, casings, tables and posts as boxes that touch but do not overlap. The service takes only spheres, capsules, boxes and convex hulls. It refuses a body more than 2 cm inside a world wall, so set `accepts` to `['solid', 'thrown', 'car', 'actor']`, without `'world'`. It returns `{ok: false, reason}` and does not throw, so read the result. The player controller already stands on such bodies.
2. **Height.** Whenever the game places the player, `src/main.ts` sets their height to `Physics.height`, which is the street under the tower. The camera uses the same call. Add a deck lookup to `Physics.height`, in the way `deckWalk` works for the parking deck: inside the outline, return the deck when `walkY` is no more than 0.60 m below it, and the street otherwise. 0.60 m is chosen. Ground under the building must stay as it is.
3. **Walls.** `Physics.shells` carries every outer wall 1.7 m above the roof, to 77.46 m at Hespeler House, as an invisible fence. A jump rises 5.55² ÷ (2 × 15.8) = 0.97 m, so nobody could pass it. For a building with a `deck`, end those walls at the top of the parapet. `shells` also runs for each streamed page, so make the change inside it.

Add the same upright faces to `physics.outdoor` with `line`, not `box`: an unowned `box` 0.48 to 2.4 m high becomes a ledge people can climb. The camera and `perception` read only those lists. Take back every line on cleanup.

This item brings no way up. Service doors are real but locked. Behind each is a closed recess 0.30 m deep and dark, chosen, until another item builds stairs. Leave a hole in the wall body for the door's own body. Stairs and hatches belong to others, and `openDoor` lets an owner unlock one. Stepping over a 0.50 m parapet is possible with a jump, and the fall is the damage model's business.

## States and edge cases

- **Before loading ends.** A building keeps today's drawing until its roof set is ready. Then the old boxes and new fittings swap in one update in the street. The skyline is built once at the start, from the record itself, and the flight takes the state when a trip begins. No update may show both or neither. Until milestone 6 the flight and the skyline keep today's boxes on towers, and only solar and hood fittings reach the flight before that.
- **Loading fails, is cancelled or arrives late.** Catch the error inside this item: an error that leaves `setup` stops every feature and the start of the map. The old drawing stays or comes back, with one warning naming the building. A late result for a page that has gone is thrown away.
- **Another item draws the building.** When the roof kit or the shell generator takes over a roof, fittings move to its slots in the same update. If a slot is refused, leave that one out and name it.
- **Two owners want one place.** `apartment-amenity-spaces` terraces win over everything here. Then observed fittings, then skylights, solar, pipes, hoods, antennas and davits, in that order. The loser moves up to 1.0 m or is left out.
- **No power.** Nothing in the game cuts power today. The future `power-outages` item calls `setPower`. Then fans run down in 6 s, vapour and patio lamps stop, and the sound stops with them. Solar arrays without a battery also stop giving power, as grid-tied systems must.
- **Night.** One lamp above each penthouse door, 6 candela, 3000 K, reaching 12 m, registered with `gate: 'automatic'` so that it burns from dusk to dawn. All chosen. Pergolas on the two link roofs have none in the picture, so none.
- **Rain.** Glass gets drops and dark streaks. Pavers darken. A dry patch stays under a running air handler.
- **Snow.** Roof depth is `snowDepthM` from `surface-weather-layer.sample`, asked with the face's normal, a `part` and a `surface` such as `roof/220675430/panel-1`. Without those names it answers only for the ground. It lies on penthouses, casings that are not running, tables and panels. Running fans keep 0.5 m round them bare.
- **Snow on panels.** A row steeper than 15° with 0.03 m or more slides off after 30 minutes on the game clock above 1 °C, or after 60 minutes of clear sun that meets the glass at 0.5 of full strength or more. It takes 1.5 s, falls to the ground and does no harm. With 0.10 m on 4.99 m of slope, each metre drops 0.50 m² of section, which packs to half: a ridge 1.0 m wide and 0.50 m high. All chosen.
- **Glare.** The sun's reflection on glass may move with the camera, but must not turn the whole picture white. The flight never shows a white flash.
- **Damage.** Register each part in `damage-model` with kind `fixture` and a fixed key such as `roof:220675430/panel-1`: panels as `glass`, casings, screens and hoods as `metal`, davits as `steel` and pergolas as `wood`. Bind each to its body and shape name, because the model finds a struck part that way. Register before asking for its state, also in the flight. A 5 kg body at 20 m/s gives floor(20 × √(5 ÷ 60)) = 5 points, times 5 for glass, so 25. A panel goes from 100 to 75, 50, 25 and 0. A broken panel keeps its frame with crazed glass. If the roof plane under it is removed, it becomes a loose 18.2 kg body. A tower fan stops when its casing reaches 0.
- **Cars.** None reach a roof. A vehicle dropped on a deck by a test must rest on it.
- **People at an edge.** `navigation` walks people only on networks that owners register, and this item registers none, so nobody goes up alone. An owner that sends people builds its network from `deck(id)` and keeps it 0.60 m inside the edges, chosen.
- **Reload.** This item saves nothing. `damage-model` saves broken parts and `exterior-door-family` its locks. Whoever raised a davit raises it again. Fans, snow and vapour are worked out again. A player who reloads on a roof starts where the game starts them, on the ground.
- **Bad rows.** An unknown building, two rows with one ID, a fitting outside its roof or a number that is not finite is refused by the build with the building's ID. All other rows stand.
- **Turned off.** Remove every mesh, body, barrier, light and sound, and give back the old drawing.
- **Phones.** The same fittings at the same places. Only the levels of detail change sooner.

## Interfaces

Put code, Blender sources and exports in `rooftop-equipment-and-solar/` under `src/things/`, `tools/things/` and `public/assets/things/`. Register through `setup(ctx)` with `ctx.signal` and `ctx.onCleanup`, and no save. Name in `requires` only features whose code exists: a missing one stops the whole game from starting. Catch each building's work, also after an `await`, so that one bad roof cannot do the same.

### What this item provides

`ctx.get<Rooftops>('rooftop-equipment-and-solar')` offers these calls. None exists today. Results are copies. An unknown ID throws an error that names it.

- `roofs(filter)` and `roof(id)`: fittings with ID, kind, variant, transform, bounds, label, source, state and revision.
- `reserve(id, polygon, owner)` returns a release function or `taken` with the ID in the way. The owner's fittings may then stand there.
- `deck(id)`: height, walkable polygons with holes, edges, guards, doors and whether it is private ground.
- `spots(id)`: poses of kind `view`, `hide`, `seat`, `lounge`, `door`, `davit` and `rack`. A `view` stands 0.6 m behind a parapet and faces out.
- `openDoor(id, door, owner)`, `setDavit(id, base, up, owner)` and `setPower(id, on, owner)` return a release.
- `sources(id)`: running sound sources with place, kind and level.
- `output(id)`: the array's present power in kilowatts and its rating.
- `on(kind, fn)`: `ready`, `changed`, `broken`, `power` and `removed`. Listeners run after the change. One that throws is removed with a warning.

`output` is rating × the cosine between the panel and the sun × 1.0 for clear sky or 0.25 for overcast × the share of rows free of snow × 0.85 for losses. Below the horizon it is 0. The last three factors are chosen. The first house has an inferred 38 × 0.260 = 9.88 kW.

### For the items that need this one

- `hobby-urban-exploration`: `deck`, `spots`, `openDoor` and the private-ground flag. Penthouses and casings are solid, so they hide a person from `perception`.
- `collect-viewpoints`: `spots` of kind `view`, with `ready`.
- `trades-and-construction-crews`: `setDavit`, the rack and the anchor rings.
- `home-utilities-and-hvac`: `output`. `ambience-director` and `ambience-industrial-areas`: `sources`.
- `ladders-and-fire-escapes`: deck edges, doors and free polygons.

### What it uses

- **Roof kit**, a spec without code. Ask for skylights, hoods and pipes by its reservation IDs and use its free polygons. Until then place them on the plane that `roofLift` gives, in one file, `roof.ts`. A skylight then stands on the roof with a dark box 0.30 m deep behind its glass, because the old roof has no hole.
- **Shell generator**, a spec without code. Take free patches with their load anchors. Until then use the building's outline, base and height.
- **Apartment amenity spaces**, a spec without code. Read its terrace rectangles and `subscribe` for `terraceChanged`. Until then keep the nine podium roofs it names empty.
- **Built services:** `material-library`, `asset-pipeline`, `physics-and-ragdoll` through `registerBody`, `damage-model` through `bindOwner` and `registerPart`, `night-light-rendering` through `register`, `audio-system` through `register`, `wind-field` through `sample`, `environment-state`, `surface-weather-layer`, `game-clock` and `sun-moon-ephemeris`.
- **`exterior-door-family`**: `bind(owner, revision, cuts)` with role `service` gives a 1.000 × 2.144 m door that starts locked, at any height. Its lever opens freely from the inner side. A refused try only rattles and sends `refusal` with `locked`, so listen with `subscribe` and show the text here. `openDoor` works through the cut's `authorize`.
- **`level-of-detail`** through `registerPart`. It chooses by pixels on the screen, needs a proof picture for each level, and serves the street only, not the flight.
- **`world-streaming`** through `register(provider)`. A provider that rejects makes the player's whole move fail, so catch inside it and stage the old roof.

Live roofs come from streamed records and `session.aerial`, not from `campus.json`, which only the builder and the tests read. So the build must write the roof record per 256 m page, plus one small file for the flight and the skyline.

### Existing code to change

- `src/city-skin.ts`: `roofPlant` draws one slatted box on most flat city roofs. Skip it for a building whose record is ready. `cityOutline` calls it too, for `CitySkyline` in `src/city-skyline.ts`, which is built once, holds only buildings of 12 m or more and hides one while its street mesh is live.
- `src/physics.ts`: the deck lookup in `height` and the lower walls in `shells`, both described in Walking up there.
- `src/main.ts`: add `rooftops` to the `walk` test object, as its neighbours do.
- `src/city-roofs.ts`: `pitchedRoof` adds a brick stack, or a black pipe, to near homes at 0.281 of the width and 0.21 of the depth, or beside it where that falls outside the walls. Let the record leave it out or move it. The roof itself stays.
- `src/buildings.ts`: `roof` puts up to 8 random boxes on campus roofs. Keep them, and copy their sizes and places into the record for the flight.
- `src/aerial.ts`: for every flat building over 7 m the flight draws up to three equal boxes, 2.8 × 1.03 × 2.35 m, in a zigzag, unrelated to the street. Replace them with the record's flight level. `Aerial` has no feature context, so reach the item through a `WeakMap` keyed by `ground`, as `flights` in `surface-weather-layer/shader.ts` does. Its meshes have one untextured material, so panels need a mesh of their own, tracked by the surface stage and disposed with the flight. The seeded numbers for roof colours, `roofOffsets` and `draws` must be drawn exactly as now, or 16,206 tree crowns change. Nothing here may call that generator.
- **Keep as they are:** the roofs drawn by hand in the Arts, M3, Optometry, Psychology, Engineering, Health, Grebel, Needles Hall and quantum buildings and the boiler house. The record lists them as `kept`, and the flight draws a simple form of each from the same sizes.

Tests to keep passing: `aerial-trees`, `aerial-park`, `city`, `city-deck`, `city-survey`, `city-retail`, `city-rev`, `albert-392`, `time-of-day-lighting`, `park-roof-contact`, `jump-and-landing`, `west-heights`, `occlusion` and `world-streaming` in `tests/`. Do not edit `campus.json`. Delete no file.

## Coverage

|Homes with solar in the live map |Array|
|---|---|
|**220675430** |38 `white`, 15 + 15 + 4 + 4|
|243701299, 766794186, 222365321 |About 15, 14 and 21 `silver`|
|1055860447, 220675436 |About 40 each, in 3 and 4 rows|
|220492099, 243696991, 243697006, 1182761738 |About 24, 20, 20 and 27|
|1174907731, 1174907812 |About 35, and 33 with 8 more on the garage|
|243697083, 1174907714, 232085402, 243701288 |`black`, on several slopes|
|243697090, 1182623677, 1182623684 |Four, five and three small groups|
|766794180 |Two `thermal`|
|799387298, 243698171, 219960316 |Six and a flat garage group, one slope, one red metal roof. The map gives 219960316 a flat roof, so its panels follow the flat-roof rule until `roof-kit` gives it a pitch|

That is 1 + 3 + 2 + 4 + 2 + 4 + 3 + 1 + 3 = 23 homes. "About" counts were made by eye. Count each again at full size before building it, and correct the table in the record.

**Other arrays in the live map:** 48359806, the low roof beside 50 Westmount Road North (67691661), T&T Supermarket (225058918) and the Frank C. Peters Building (113010274). The map names 48359806 Environment 2, not Engineering 3, which is 43250605. Check on the picture which roof has the panels before building them. The array with rows of about 7 and 3 near (960, −1034) is 131 m from the nearest mapped building, so it waits for milestone 7.

**The survey.** Milestone 7 delivers `node tools/things/rooftop-equipment-and-solar/survey.mjs CITY`, which writes private sheets of 140 roofs each at 15 cm a pixel. A person or agent marks solar, skylights, hoods, patios and plant. Every residential footprint in Waterloo and every one of the 874 Kitchener permits must have a mark: `seen`, `none` or `hidden`. Hidden roofs in Waterloo use an array rate of 1.5%, by ID, remainder 0 after division by 67.

**Kitchener.** Three named examples prove the kit: the Centre In The Square with its 2011 array, 176 Hayward Avenue with the array on its storage building, whose rows of units belong to `self-storage-facilities`, and the 25 panels on a garage at 219 Wellington Street North. All 162 outlines of 8 storeys or more get a tower record. None of these lies in the live map, so they are built and shown on isolated pages until the ground there loads.

**Variation.** Ruled fittings choose from four casing greys, two creams, three hood colours and three states of wear by ID. That is 4 × 2 × 3 × 3 = 72 looks. Two towers within 150 m may not share one.

**Models to build in Blender, all by script:** four panels with rail and clamp, tilt frame, conduit box, hood, pipe, skylight stand-in, antenna in three states, tripod, screen wall straight, corner and cap, two penthouse walls, cooling tower, two chillers, three air handlers, two exhaust fans, pipe straight and elbow, davit base, arm and rack, anchor ring, paver, pergola, table, lounger, parasol, planter and fin. That is about 38.

## Art direction

The reference is the spring 2026 aerial picture for layout, and the game's own metal and brick in `material-library` at 5 m for finish.

- **Solar glass:** dark, smooth and slightly blue at a low angle. Cells are a drawn grid with rounded corners, never a photo. Dust gathers along the lower frame.
- **Casings:** spangled zinc, faded to matt on top, rust at screw heads, white lime streaks under the louvres.
- **Cream units:** chalky paint, a darker access panel, one crooked hood in five.
- **Wells:** pale gravel and paver paths, white caps with grey drip lines. The dark inside of a well against its white rim is what a player recognises from the air. Protect it at every level of detail.
- **Pergolas:** plain black frames with thin bars. Real shadows in stripes.
- **Words:** warning plates only, from `sign-face-generator`, in English and French. No maker's name or logo.

|Part |Near, from 28 pixels a metre (25 m) |Middle, from 7.7 (90 m) |Far |Flight|
|---|---|---|---|---|
|Panel |44 triangles |12 |2 |2|
|Hood |120 |28 |10 |2|
|Antenna |900 |220 |40 |2|
|Whole penthouse without plant |4,000 |900 |120 |60|
|Cooling tower |3,500 |800 |90 |24|
|Chiller or air handler |1,500 |400 |50 |12|
|Davit base |90 |24 |8 |0|
|Patio furniture, whole roof |12,000 |3,000 |300 |60|

The player's camera has a field of view of 55° outdoors, in the street and in the flight, so with 720 lines 1 m covers 691.5 ÷ distance pixels. The harness's fixed cameras use 56°, 677 ÷ distance.

A trip under 100 m rises to y 202 and draws the street scene all the way. A longer one rises to 370 + 0.16 × distance, at most 545, and draws `Aerial`. The street fades into it between y 160 and 231 on a 16:9 screen. Over a roof at 15 m a one-metre panel is 691.5 ÷ 187 = 3.7 pixels at y 202 and 691.5 ÷ 530 = 1.3 at y 545. A 0.40 m hood is 1.5 and 0.5. So the flight needs panel gaps as a texture that fades to the right average colour, not as geometry, and hoods as flat marks. A davit base of 0.36 m is 0.5 of a pixel from y 545 over a roof at 76 m. It may go only where the comparison in check 19 passes. If it does not, draw it as a 2-triangle mark.

**Worst cases on desktop.** On the roof of Hespeler House: 4,000 + 3,500 + 1,500 + 42 × 90 = 12,780 near, three neighbour towers at the middle level about 3 × 2,100 = 6,300, 52 far towers × 260 = 13,520 and up to 400 homes × 4 hoods × 10 = 16,000, together 48,600. In the flight over the whole live map: about 575 panels × 2, 5,539 hoods × 2, 56 towers × 100 and 345 low roofs × 12, which is 1,150 + 11,078 + 5,600 + 4,140 = 21,968. The limits are what `performance-budget` gives a new item: 100,000 triangles, 32 draws and 1 ms on desktop, 50,000, 16 and 2 ms on phones. The triangle sums are counted from the table and nothing here has been timed. On phones the near level ends at 10 m.

**Textures.** Two sets, one for panels and one for plant, each colour, normal and roughness at 1024 × 1024 in KTX2: 6 × 1,398,128 = 8,388,768 bytes, chosen and far under the 32 MiB a new item may use. Phones load 512: 6 × 349,552 = 2,097,312 bytes. Everything else uses the shared library.

**For every player.** Sliding snow and a stopping fan have captions such as "[snow slides off a roof, left]". A locked door says so in text at least 18 px high at 1280×720, a new message in `localized-text-system`.

## Milestones

```json
[
  {
    "title": "One solar house that looks the same from the street and the flight",
    "goal": "Build the roof record, its reader and check tool, and put the 38 white-framed panels, four hoods and one pipe on house 220675430 in the street view and in the flight, with the old made-up chimney gone from the street, the only view that drew it."
  },
  {
    "title": "Every other house fitting and the 22 other solar homes",
    "goal": "Add silver, black and thermal panels, skylights, plumbing pipes, attic hoods and old television antennas by survey and rule, on the live map's pitched roofs."
  },
  {
    "title": "Hespeler House penthouse with a cooling tower and a roof you can stand on",
    "goal": "Replace the plain box on Hespeler House with its screened wells, cooling tower, air handler and service doors, and make the roof a solid walkable deck with cover and view spots."
  },
  {
    "title": "Patios, davit bases and the other surveyed towers",
    "goal": "Build the paved link roofs with pergolas and loungers, the patios at 203 Albert Street and Beacon Tower, chillers and wells on the other surveyed towers, and davit bases and anchors on all 56 tall buildings."
  },
  {
    "title": "Fans, steam, snow, power, lamps and damage",
    "goal": "Make fans and vapour follow the air, let snow slide off panels, report solar output and sound sources, stop everything in a power cut and let panels and casings break."
  },
  {
    "title": "The same roofs in the skyline and the whole flight",
    "goal": "Replace the flight's three equal boxes on every flat roof with the street's own plant, share one record with the skyline, and prove that reduced detail matches full detail."
  },
  {
    "title": "Survey and build all roofs in Waterloo and Kitchener within the limits",
    "goal": "Mark every Waterloo home and all 874 Kitchener solar permits, give 162 Kitchener towers a record, audit the result and keep the busiest roofs inside the triangle, draw, time and memory limits."
  }
]
```

## Acceptance checks

### Setup for every check

No check here has been run in the game. Node scripts read the map to get the counts, roof heights, pitches, sun angles and local positions above, and to see that the street poses stand on free ground. The rest needs the game.

**Still cases** use the capture harness that exists today: `node tools/things/capture-harness/run.mjs record SPEC --case ID --out DIR`, at 1280×720, scale 1, seed 17, en-CA and America/Toronto. Unless a check says otherwise `when` is `2026-10-06T13:00:00-04:00`, `sky` is `Clear`, and the fixture `environment-state` is `{global: {celsius: 15, wind: [2, 0]}}`, wind in metres a second toward the east and the south. `wait` lists `game`, `fonts`, `terrain`, `pose`, `environment-state/published` and `rooftop-equipment-and-solar/ready`. A second time of day is a second case. The harness stops at any failed request, so a missing file must be faked inside this item.

**Milestone 1 builds** the last gate, through `registerCapture('rooftop-equipment-and-solar', adapter)`, a `walk.rooftops` test handle and `node tools/things/rooftop-equipment-and-solar/check.mjs CASE OUTPUT`. The handle has `state(id)`, `air(celsius)`, `skip(minutes)`, `snow(metres)`, `power(id, on)`, `hit(part, mass, speed)`, `level(name)`, `fault(name)` and, from milestone 3, `stand(id, x, z, yaw, pitch)`. `skip` moves only this item's snow timer, not the date. `hit` sends one `impact` through `damage-model.applyBatch`. The same calls work as harness fixtures. `stand` sets position, height, `walkY` and camera, and needs the new `Physics.height`: the harness updates once after its fixtures, which today would drop the player to the street.

**The script `check.mjs`** opens the game itself for everything a still case cannot do: walking and changing values in one run, reloads and flights. The harness cannot advance while a flight runs. Record flights through `walk.skyQA.record.flight` with a stepped `requestAnimationFrame`, as `tools/things/exposure-and-tonemapping/flight.mjs` does. Hold other people and traffic still.

Player views use the player's own camera, 55° outdoors. Fixed views use the harness's 56°. A positive pitch looks down.

- **H1**, on the sidewalk before 220675430: (−739.0, 696.3), yaw 0.161, pitch −0.25.
- **HW**, fixed: (−741.9, y 34, 706), yaw 0, pitch 0.66, toward (−741.9, y 12, 677.5).
- **S1**, driveway south of 766794180: (−185.2, 1010.2), yaw 0.087, pitch −0.13.
- **A1**, road before 799387287: (−453.7, 552.2), yaw −0.560, pitch −0.15.
- **T1**, on the roof of Hespeler House: (515.69, −387.29), yaw 1.894, pitch 0.05.
- **T2**, in its east well: (508.68, −390.02), yaw 0.534, pitch −0.25.
- **TW**, fixed: (517.5, y 100, −347.7), yaw 0.489, pitch 0.47, toward the roof centre.
- **P1**, on the link roof 710344443: (379.18, −968.99), yaw −0.389, pitch 0.05.
- **PW**, fixed: (399.6, y 55, −937.1), yaw 0.458, pitch 0.46, toward (379.7, y 33, −977.4).

### The first house

1. Milestone 1, player view. Capture H1. Count 38 panels in rows of 15, 15 and 4 + 4. The camera is about 24.5 m from the middle of the array, so its 15.16 m must be 691.5 × 15.16 ÷ 24.5 = 428 ± 25 pixels wide. No chimney may rise from the roof, and one white pipe must stand in the gap. Hold D for 3 s and expect the reflection to move across the glass without the grid shimmering.
2. Milestone 1, wide view. Capture HW and expect the same count and four hoods behind the ridge. Read the record's places: the array's top edge 0.43 ± 0.01 m and bottom edge 5.42 ± 0.01 m down the slope, 0.90 ± 0.02 m free at each side, and glass 0.12 ± 0.01 m above the shingles at 20 points. In a private overlay on the 2026 picture, laid on the visible roof edges, every panel corner must fall within 0.20 m.
3. Milestone 1, flight. From H1 call `walk.travel(0)`, the Arts Quad, 1,021 m away, so the flight tops out at y 533. At the second stop the camera is 72 m above where it started, near y 77.7, looking straight down. The array is at y 14.0, so 63.7 m below, where 1 m is 691.5 ÷ 63.7 = 10.9 pixels. Expect 165 ± 6 pixels of width and the notch of seven in the bottom row. While the street view fades into the flight view, between y 160 and 231, the array's corners in both must agree within 1 pixel. No street frame may show the old chimney. The flight never had one.
4. Milestone 1, edge cases. Call `fault('panels')`. Expect today's roof, with its chimney in the street and the plain roof in the flight, one warning and every other feature running. Start loading, move away before it ends, and expect no late panels. Turn the item off and on ten times and expect the same number of meshes and listeners. Run `node --test tests/aerial-trees.test.mjs` and expect no change in any tree.

### Other houses

5. Milestone 2, player view. Capture S1 and A1. S1 must show one skylight and two dark panels to its left on the same slope. In the record the skylight is 0.96 ± 0.02 m wide over the frame. A1 must show an antenna strapped to the chimney at (−440.02, 530.39). The brick shaft ends at 18.43 m, below a cap, so in the record the mast top must be at 20.43 ± 0.02. Longest and shortest elements must measure 2.63 and 0.32 ± 0.01 m.
6. Milestone 2, wide view. For each of the 22 other solar homes capture a fixed view 25 m south of and 25 m above the roof, looking at its middle, beside the private 2026 crop. The slope must match for each group, and the count must match a new count made at full size. The audit must print 23 solar homes, 35 antennas and 5,539 hoods asked for on 1,429 pitched homes, with one reason for each hood left out.
7. Milestone 2, edge cases. Plan four made-up roofs: one with a 10° pitch, one 3 m wide, one with two wings and one whose ridge is taken up by a skylight. Expect no deck-mounted skylight on the first, no fitting over a fold or edge on any, and a named reason for each refusal. House 1055860447 leaves 7 after division by 40 and has solar, so it must have no antenna. Ask twice for one reservation ID and expect one fitting. At 25 m/s of wind, the most the fixture accepts, expect the antenna to swing 2.5 ± 0.1°.

### Hespeler House

8. Milestone 3, player view. Use `stand` for T1 and T2. At T1 the player's feet must be at 75.76 ± 0.02 m and the south screen must rise to 79.06 ± 0.05. Hold W for 10 s. Walking at 1.93 m/s, expect the player to touch the screen about 12.4 m along, at U 4.7, then slide west along it, never closer than 0.27 m to its face. At T2 expect the middle of the cooling tower 2.3 m ahead, with its casing to 78.96 and fan ring to 79.31 ± 0.05. Walk past it on the left and expect the cream unit behind it. Walk once round the outside of the penthouse and expect no place narrower than 1.0 m between it and the parapet.
9. Milestone 3, wide view. Capture TW. Expect the white rim with two open wells, one fan box and one cream unit at the east end, and nothing of the old slatted box. Measured from the record, the penthouse is 30.3 × 13.7 m and stays at least 4.2 m inside the outline.
10. Milestone 3, edge cases. Drop a 5 kg box from 3 m onto the deck, the middle roof and the casing and expect it to rest on each. Jump over the 0.50 m parapet, possible once milestone 3 lowers the walls, and expect a normal fall, no floor in mid-air and the damage of a fall over 18 m. Then use `walk.perception.probe(observer, sample)` with an observer at T1, world `waterloo` and revision 0. A point 1.5 m up at (491.87, −374.59), 27.0 m away along the south side, must be visible. One at (477.03, −387.53), 38.7 m away behind the penthouse and inside the 40 m limit, must not. Both doors must read `locked` and send `refusal` when tried from outside. With `walkY` at street level `phys.height` must be the same as before at 100 points under the tower. Call `fault('penthouse')` with the player on the roof and expect the deck to stay solid while the old box returns.

### Patios, davits and other towers

11. Milestone 4, player view. Use `stand` for P1. Feet at 32.78 ± 0.02 m. Expect a pergola ahead with a table under it, a second one beyond it and loungers near by. Walk to the bench and sit through the normal prompt, then stand up on the pavers, walk to the south parapet and look down at the street. The parapet must measure 1.07 ± 0.01 m and both tower walls must stop the player.
12. Milestone 4, wide view. Capture PW, and fixed views 40 m south of and 25 m above the roofs of 203 and 222 Albert Street, ICON, Beacon Tower and Marsland Centre, looking at the roof centre. If a building blocks a line, turn that camera about the roof in steps of 45°. Compare each with its private 2026 crop. Each fan count must match: six at 222 Albert Street, two at 693974816 and two sets of ten at Marsland Centre. PW must show two pergolas and four loungers and no slatted box.
13. Milestone 4, edge cases. The audit must print 42 davit bases for Hespeler House and 2,460 asked for on 56 buildings, and name each one dropped for a clash. Every base must be 0.80 ± 0.01 m from its wall face. Call `setDavit` for two bases and expect arms up, the rope point 1.03 ± 0.02 m outside the wall, and the rack empty. Release and expect both back. Reserve the middle of the link roof for a test owner and expect `taken` with the pergola's ID. None of the nine podium terraces may hold anything from this item.

### Working roofs

14. Milestone 5, player view. At T2 set the air to 12, 20 and 28 °C and expect the fan at 0, 2.5 and 5.0 ± 0.1 turns a second, with a smooth disc and no backward motion in the last two. Set 0 and −16 °C and expect vapour 2.0 and 6.0 ± 0.3 m long. At the chiller of 222 Albert Street, by `stand` 4 m east of it, expect 0, 3 and 6 fans at 16, 23 and 30 °C.
15. Milestone 5, wide view. Set `when` to `2027-01-15T12:30:00-05:00` and pin `celsius: -5` and `snowDepthM: 0.1` in the environment fixture, then capture HW. Panels must be white. The sun is 25.5° up in the south, so it meets the glass at sin(25.5° + 22.9°) = 0.75 of full strength. Skip 61 minutes and expect each row to slide in 1.5 ± 0.1 s and a ridge 0.50 ± 0.05 m high on the ground before the house. The snow on the shingles must stay. In a second case with `when` at `2026-10-06T21:00:00-04:00`, capture TW and expect one lamp above the outer door.
16. Milestone 5, output. Set `when` to `2026-07-10T13:27:00-04:00`. The sun is about 68.7° up in the south, 1.6° off square to the panels. Expect 9.88 × 0.9996 × 0.85 = 8.39 ± 0.1 kW. Set `Overcast` and expect 9.88 × 0.9996 × 0.25 × 0.85 = 2.10 ± 0.05. At midnight expect 0.
17. Milestone 5, edge cases. Cut the power at Hespeler House at 28 °C. The fan must stop in 6.0 ± 0.3 s and its sound source must report not running. Move the air between 11.6 and 12.4 °C ten times and expect no change. Hit one panel with 5 kg at 20 m/s four times and expect 75, 50, 25 and 0, crazed glass only on that panel, and 37 of 38 panels' output. Call `walk.things.flush()`, reload the page in `check.mjs` and expect the same. Hit a casing the same way and expect floor(5 ÷ 2) = 2 points off each time.

### Skyline and flight

18. Milestone 6, player and wide view. From H1 fly to Hespeler House, to the link roof's street and to Marsland Centre. At the highest point over each destination and in the street view after landing, list the plant drawn on every building in the picture. IDs, places within 0.10 m and colours within 8 of 255 must agree. No building may still have the flight's three equal boxes unless its street view has them. Check the skyline the same way from (330.2, −189.6), yaw −0.699, pitch −0.17, 258 m from Hespeler House.
19. Milestone 6, detail. Capture H1, HW, T1, TW, P1 and PW, and every frame of a flight from H1 to Marsland Centre at 30 frames a second, once normally and once with everything at full detail, by day, at 21:00 and with 0.05 m of snow. No more than 1% of the pixels this item covers may differ by more than 8 of 255, chosen. Between two neighbouring frames of the climb no fitting may appear or vanish. Repeat with a trip under 100 m, which stays in the street scene up to y 202, and one over 1,094 m, which reaches y 545.
20. Milestone 6, edge cases. Hold back the roof set of one tower with `fault` during a flight and expect its old look for that whole flight, then the new one on the next. Break five panels, fly over them and expect them broken from the air. Run all the tests named in Interfaces. The tree crowns must still match the seeded list exactly.

### Both cities

21. Milestone 7, player and wide view. Show the three named Kitchener buildings and two Kitchener towers chosen with seed 17 on isolated pages, from 12 m away at eye level or on the deck, and from 40 m away and 25 m up. Compare with the private Kitchener picture. Then choose 40 homes in each city with seed 17 and count wrong marks for solar and skylights. At most 2 of the 80 may be wrong.
22. Milestone 7, edge cases. The audit must print 874 permits marked, 162 Kitchener towers and the number of Waterloo homes marked `seen`, `none` and `hidden`. The nine solarium permits must place nothing. In a test copy give two rows one ID, remove a building, put a fitting 5 m outside its roof and write one height as text. Expect four named errors and all other roofs unchanged. Build twice and expect the same files. Move one page in and out 20 times and expect the same number of bodies, lights and sounds.
23. Milestone 7, speed. At T1, at H1 and over a full flight, record 120 updates in three runs after 10 s of warm-up, with this item's work inside `scope` from `performance-budget`, which measures only while its meter is connected. Take the 114th of 120 in order, then the middle of the three runs. The limits are 1 ms, 32 draws, 100,000 triangles and 8,388,768 bytes of new textures on desktop, and 2 ms, 16 draws, 50,000 triangles and 2,097,312 bytes in the 844×390 touch layout. Record the same views without this item first.

At every milestone the tests named in Interfaces must still pass.

## Out of scope

- Roof planes, gutters, chimneys, parapets and the skylight and hood models: `roof-kit`. Walls, stairs inside and floors: `building-shell-generator`.
- Large shared terraces with barbecues and hours: `apartment-amenity-spaces`. Terraces on townhouses: `stacked-back-to-back-townhouses`. Balconies: `balconies-and-balcony-life`.
- Units, kitchen hoods and fans on shops and big stores: `commercial-building-services`. Fans, stacks and coolers on plants: `warehouses-and-plants`.
- Mobile phone antennas and masts, also those on tower roofs: `telecom-towers`.
- Satellite dishes, meters, side vents and air conditioners: `house-exterior-services`. Bills and home power: `home-utilities-and-hvac`.
- Ladders, hatches and ways up: `ladders-and-fire-escapes`. Window washers and their stage: `trades-and-construction-crews`.
- The bodies of old slab towers: `rental-slab-towers-1970s`. The library, the observatory dome and other named campus roofs: `dana-porter-library`, `physics-building` and their own items.
- Rows of storage units: `self-storage-facilities`. Solar fields on the ground, such as the one at Conestoga College: the campus item that owns the land.
- Trespass charges and panorama rewards: `hobby-urban-exploration` and `collect-viewpoints`.
- Dripping and icicles: `runoff-and-drips` and `icicles`. Clouds' shadows: `cloud-shadows`. Collapsing buildings: `building-destruction-layers`. Fire: `fire-ignition-and-spread`.
