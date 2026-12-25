# Duplexes, triplexes and converted houses

## Summary

Houses in both cities that really hold two, three or four homes look and work that way. Extra homes have their own doors, unit plates, mailboxes and electricity meters, and some upper flats are reached by an outside stair the player can climb. Older divided houses keep their original shape, while purpose-built ones have regular stacked flats and planned entrances. Each home is closed off, with its own kitchen and household. The backyard has the parking the lot can hold. The buildings come from Kitchener's assessment codes and Waterloo's building permits, so a house with no evidence stays single.

## References

Sources were read on 23 and 24 December 2026.

### Where the buildings are

- [Kitchener Building Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), queried 24 December 2026. The assessment land use codes 332, 333 and 334 mean two, three and four units. Active dwelling footprints number 1,328, 513 and 105. Take the footprint, storeys, estimated year and code. Ignore the separate units field, which is mostly blank.
- [Waterloo Building Permits](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/City_of_Waterloo_Building_Permits/FeatureServer/0), data edited 23 December 2026. Permits that mention a duplex, triplex or fourplex, leaving out complete demolitions, cover 275 addresses. Of these, 48 fall inside house footprints on the current map. Take the unit count, the stairs, the doors and the dates from the descriptions.
- [Waterloo imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, spring 2026 at 10 cm. It shows two walks at 84 Albert Street, a rear deck and paved parking at 128 Albert Street, and a side drive to cracked asphalt with a worn gravel or bare strip at 318 Lester Street.
- [Statistics Canada dwelling dictionary](https://www12.statcan.gc.ca/census-recensement/2021/ref/dict/az/definition-eng.cfm?ID=dwelling-logements013), 2021. A duplex flat is one of two dwellings, one above the other. The wishlist counts of 3,185 in Kitchener and 1,015 in Waterloo are therefore flats, not buildings, and leave out triplexes and fourplexes.
- [Listing for 263 Highland Road West](https://www.remaxtwincity.com/Details/161204197), 30 October 2025. This purpose-built Kitchener triplex has a separate electricity meter per unit, a kitchen in the upper unit, a balcony stair to the ground from the middle unit, and five parking spaces.

### What was built

- [Ontario Building Code 9.8](https://www.buildcodes.ca/part-9/9-8-stairs-ramps-handrails-and-guards/), 2024 code in force 1 January 2025. It gives the stair, landing, rail and guard limits quoted below, including the 3.7 m limit on the height of one flight.
- [Toronto Hydro Reference 6](https://www.torontohydro.com/documents/d/guest/ref-6-metering-requirements-750-volts-or-less-as-of-jan-1-2026), 1 January 2026. It puts the meter centre at 1,700 ± 100 mm, gives each meter 400 by 600 mm of wall and 1,000 mm of working space, limits a gang to six and labels every socket with its unit. It stands in for Enova Power, for which no document was found.
- [Enbridge exterior clearances](https://www.enbridgegas.com/-/media/Extranet-Pages/ontario/connect-to-gas/Builders-and-HVACs/hvac-technical-documents/natural-gas-meter-regulator-equipment-exterior-clearances.pdf), document IS_B_019.2602. A regulator vent stays 3 feet from an opening window, door or air intake. A gas meter stays 1 m from the travelled part of a driveway and 1 m from arcing electrical equipment.

### What the cities allow

- [Kitchener's four-unit approval](https://www.engagewr.ca/enablingfourunits/enabling-four-units-approved-by-council), 25 March 2024, and the [owners' guide](https://www.kitchener.ca/media/jxzar2i0/dsd_plan_hhme-owners-adu-guide-april-2026-reduced-file-size.pdf), March 2026. Take the 1.1 m walk with 2.1 m of headroom to every entrance off the street, the 2.6 by 5.5 m stall, the 2.6 to 8 m driveway, the 6.0 m aisle, the 1.5 m margin around a rear lot and the 30% landscaped rear yard. The guide allows one set of services per lot, with a separate meter for each unit.
- [Waterloo's four units and four storeys](https://www.engagewr.ca/four-units-four-storeys), approved 9 December 2024. [By-law 2025-078](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/5017/6418/4984/By-law_2025-078_Amends_Zoning_BL_2018-050_for_General_Parking-related_Amendments.pdf), 2025, asks for 1, 2, 2 and 3 parking spaces for one, two, three and four units.

### In the project

- [City homes](../../src/city-homes.ts) draws one front door per house. It adds a mailbox and lamp only at near detail and only where the front has room, and a number plate only where the map has a number. The [13 December 2026 map](../../public/assets/campus.json) has 1,474 blocks drawn in the city style `home`, of which 815 also have kind `house`. The [classification data](../../tools/things/building-classification/placements/footprints/campus.json) gives all eight fixture houses one inferred unit, calls 178 Erb Street West `semi` and the other seven `detached`, and has no duplex row. No `home` block reaches 12 m, the lowest height [the skyline](../../src/city-skyline.ts) draws, so these houses have no skyline range today.

## Player experience

From the sidewalk a divided house first looks like its neighbours. Then I see two doors where I expect one, two boxes beside them, small unit plates and a row of electricity meters along the side wall. I follow the walk beside the house to a wooden stair climbing to a second-floor door. I can climb it, hear boards or steel under my feet and look over the rail at two cars on a gravel pad.

Behind the upper door is a whole flat with its own kitchen. I cannot walk from it into the flat below. If the people upstairs leave, the people downstairs stay home. A basement home has a railed stair cut into the ground, and its door opens into its own rooms.

In a good version the stair lands exactly at a real door sill, the last step meets sloping ground, and the lower window is not buried behind a stringer. The purpose-built triplex looks planned, while the brick house from 1900 looks altered. A bad version glues the same black stair to every fifth house, leads to a painted door, or fills the backyard with a lot no car can reach.

There is no new control, prompt, score or wait.

## Behaviour and numbers

### Which houses qualify

1. Use the exact unit count from the newest dated permit, listing, assessment code or owner record. A completed permit wins over an older assessment code. A permit to return a house to one unit removes its extra homes, as at 21 Avondale Avenue South in 2022. An open, refused or cancelled permit changes nothing.
2. Accept two to four units in one residential building. Five or more belong to low-rise apartments. A house with one unit and no evidence stays unchanged. A street or an age never creates a conversion.
3. Call a building purpose-built when a permit describes a new duplex or triplex. Without that wording, call it purpose-built when it has two units and was built in 1960 or later, or has three or four units and was built in 1940 or later. Otherwise call it converted. These cut-offs are chosen because 59% of dated Kitchener duplexes were built before 1940, while 63% of dated triplexes were built from 1940 to 1979. A building with no year counts as converted.
4. So a two-unit house from 1959 is converted and one from 1960 is purpose-built. For three units the years are 1939 and 1940.

### How the homes are arranged

Use an evidenced arrangement first. Otherwise use the first arrangement below that fits.

| Units | Storeys above ground | Homes from lowest to highest |
|---|---|---|
| 2 | 1 | Basement, main floor |
| 2 | 2 or 3 | Ground floor, everything above it |
| 3 | 1 | Basement, main floor front, main floor rear |
| 3 | 2 | Basement, ground floor, second floor |
| 3 | 3 | Ground floor, second floor, third floor |
| 4 | 1 | Basement front, basement rear, main floor front, main floor rear |
| 4 | 2 | Basement, ground floor front, ground floor rear, second floor |
| 4 | 3 | Basement, ground floor, second floor, third floor |

These are chosen to divide by whole floors before splitting one. Split a floor only when each half has at least 35 m² of clear area, a chosen minimum. If a half has 34.99 m², refuse the split, keep the evidenced count in the record and report an unresolved layout. Never reduce the count to make a plan fit.

Number homes 1 to 4 from the lowest floor up, then front before rear. Show an evidenced label such as “Upper” instead when there is one. A label change never changes the permanent unit key. One home occupies each numbered space. Halls, stairs, laundry rooms and parking stalls add no homes.

### Doors and access

Every home has a route to the outside that crosses no other home. Use evidenced doors first. For an upper home without evidence, draw one of the following from a value of 0 to 99.

| Building | Outside stair | Own ground-level door and private inside stair | Shared front hall |
|---|---:|---:|---:|
| Converted | 0–34 | 35–79 | 80–99 |
| Purpose-built | 0–9 | 10–69 | 70–99 |

For a basement home without evidence, 0–69 gives a side or rear door at grade with a private inside stair, and 70–99 gives an outside walkout. The shares are chosen, because permits prove these forms but do not count them. If the drawn form does not fit, try the others from left to right in the table, returning to the first. For a basement home, try the other form. If nothing fits, leave the whole building in its earlier state and report it.

Compute the value as unsigned 32-bit FNV-1a of the UTF-8 text `building key`, a null byte, `unit serial`, a null byte and `access`, modulo 100. Start at 2166136261, exclusive-or each byte, multiply by 16777619 and keep 32 bits. Replace `access` by `stair-material`, `parking-surface` or `meter-side` for those draws. This draw alone decides the access form. [Neighbourhood variety](neighbourhood-variety-control.md) is an offline step that settles only looks, such as wall, door and trim colours. Send it the finished door list and accept its colours for unobserved doors.

Extra doors use the [exterior door family](exterior-door-family.md) in the shell's 1.10 by 2.16 m rough opening. The built door family accepts a plain entry leaf only at 0.9204 m wide and 2.044 m high, within 0.001 m, with trim of at least 0.045 m. Pass that leaf size, and close the rest of the opening with frame and solid infill: 0.0898 m at each side and 0.116 m at the head. Never pass 1.10 by 2.16 m as the leaf. Put a new ground-level door on the side wall nearest the driveway, then the rear, then the front. This order is chosen. Purpose-built houses try the front first. Keep the existing 0.20 m solid wall strip between openings. Provide a clear 1.10 m walk from each off-street entrance to the street or driveway, with 2.10 m of headroom.

### Floor heights

The shell shares the height from the entry threshold to the eave between the storeys, unless floors are surveyed. It uses 2.741 m only when no eave is known. The map gives an eave for every fixture as base plus height less roof rise, so a storey is (eave − threshold) / storeys. The threshold is front ground plus the shell's chosen 0.15 m entry step.

| House | Threshold | Eave | Storeys | Storey height |
|---|---:|---:|---:|---:|
| 83 Fountain | 1.225 m | 7.10 m | 2 | 2.938 m |
| 84 Albert | 1.884 m | 9.90 m | 3 | 2.672 m |
| 128 Albert | 4.466 m | 11.43 m | 2 | 3.482 m |
| 318 Lester | 11.171 m | 17.23 m | 2 | 3.030 m |
| 178 Erb | 2.563 m | 7.32 m | 2 | 2.379 m |
| 263 Hazel | 2.904 m | 9.93 m | 3 | 2.342 m |
| 117 Erb | −1.622 m | 5.47 m | 3 | 2.364 m |
| 271 Hazel | 4.029 m | 8.46 m | 2 | 2.216 m, refused |

A storey below 2.34 m cannot hold the 2.16 m opening under a 0.18 m slab. Refuse it unless evidence says the house is raised. A raised house sinks its lower floor: give each storey 2.741 m down from the eave. At 271 Hazel Street the upper floor is then 5.719 m and the lower floor 2.978 m, which is 1.051 m below the threshold. Its two homes share a front hall at the threshold with one inside flight up and one down. This split entry is chosen. The permit says only “raised”.

These are the shell's proposed rules, not today's drawing. [City homes](../../src/city-homes.ts) now puts the floor 0.216 m above front ground at these houses, and the shell generator is not built.

### Outside stairs

An outside stair serves the upper floor it reaches. A stair to a third-floor home may also have a landing at the second-floor home.

- Let H be the upper floor height minus ground height at the foot, in metres. The number of rises is N = ceil(H / 0.190). Each rise is H / N. Each going is 0.255 m, so a straight run is (N − 1) × 0.255 m. The chosen 0.190 and 0.255 m sit inside the private stair limits of 0.125–0.200 m and 0.235–0.355 m.
- Find the foot by starting from ground at the door, computing the run, reading ground at the new foot and repeating. Stop when N repeats. After eight passes use the larger of the last two counts and set the final foot from it. Then recompute H and require a rise from 0.125 to 0.200 m, or refuse the layout.
- This rule starts at H = 0.60 m, which gives four rises of 0.150 m. Below that, the porch and step owner supplies the approach. H = 0.76 m gives four of exactly 0.190 m, and just above it five of 0.152 m.
- One flight climbs at most 3.70 m. Add a landing at each served floor, or halfway to the nearest whole rise when no floor lies between. H = 3.70 m uses one flight of 20 rises of 0.185 m. H = 3.71 m still has 20 rises but needs two flights of 10. A stair with M flights has N − M goings in total. The tallest accepted H is 8.30 m, a chosen limit just above three default house storeys of 2.741 m. No rise exceeds 0.190 m, inside the 0.200 m step limit of the [player controller](../../src/things/player-controller/support.ts).
- The clear width is 0.90 m. Add a 0.05 m stringer on each side for 1.00 m overall. Keep a 0.05 m gap to the wall.
- Landings are 1.10 m along the stair and 1.10 m deep. Their finished top is 0.02 m below the inside floor, a chosen drainage step. Measure H to the landing top when setting rises, and leave the final 0.02 m at the door sill.
- Treads are 0.28 m deep with a 0.025 m nosing. Wood treads are two boards, each 0.1375 m wide and 0.038 m thick, with a 0.005 m gap. Steel treads are 0.030 m deep open grating with bars at 0.030 m centres, both chosen.
- A guard is 1.07 m high around landings and 0.90 m high above the nosing line on flights. Balusters are 0.038 m wide at 0.125 m centres, so the clear gap is 0.087 m and stops the code's 0.100 m sphere. Put one handrail at 0.90 m on the open side, returned to its posts and 0.050 m clear of the wall where it runs beside one.
- Wood posts are 0.140 m square and steel posts 0.089 m square, both chosen. Place them at every landing corner away from the wall and no more than 2.40 m apart. Each stands on a 0.30 m diameter concrete pier rising 0.05 m above grade.
- A recorded fire escape uses steel. For other unobserved stairs use wood for draws 0–74 and steel for 75–99, both chosen.

Try, in order, a straight flight along the wall, a flight pointing away from the wall, and a switchback with a 2.10 by 1.10 m middle landing. Within each form try both directions, preferring the foot nearest the unit's walk. The straight form needs its landings plus its run within the wall length less 0.20 m at each end. A flight may cross in front of a lower window only when that room has another window. It may never cross a door, a meter's working space or another home's only route. Every point below a landing used as a walk needs 2.10 m of clear height.

The worked cases below use the raw ground survey, the floor heights above and the 0.02 m sill step. The running game's finished ground is the final input and can change a count.

| House | Landing top | Ground at foot | H | Result |
|---|---:|---:|---:|---|
| 83 Fountain Street, second floor | 4.163 − 0.02 = 4.143 m | about 1.71 m | 2.434 m | 13 rises of 0.187 m, run 3.060 m |
| 128 Albert Street, second floor | 7.948 − 0.02 = 7.928 m | about 4.27 m | 3.659 m | 20 rises of 0.183 m, run 4.845 m |
| 84 Albert Street, second then third floor | 4.536 m, then 7.208 m | about 3.09 m | 1.445 m, then 2.672 m | 8 rises of 0.181 m, then 15 of 0.178 m |

The 128 Albert flight is only 0.041 m below the 3.70 m limit for one flight. If finished ground at its foot is below 4.228 m, split it with a middle landing or try the next form.

### Decks and basement walkouts

A recorded rear deck replaces the upper landing. At 128 Albert Street make it 2.00 m along the wall by 2.50 m deep. The depth is estimated from the 2026 aerial and the length is chosen to fit. The flight leaves its outer edge parallel to the wall and occupies 1.50 to 2.50 m out. Deck plus run is 2.00 + 4.845 = 6.845 m, within 7.35 − 2 × 0.20 = 6.95 m.

A walkout is an open stair cut beside the foundation. It has a clear width of 0.90 m, 0.20 m concrete retaining walls, a 1.10 m bottom landing with a 0.15 m square drain, and a 1.07 m guard on its open sides. Its basement floor is 2.70 m below the main floor unless surveyed. Count its rises with the same formula. At 128 Albert Street that gives 4.466 − 2.70 = 1.766 m for the floor and 4.29 − 1.766 = 2.524 m of descent. This needs 14 rises of 0.180 m and a 3.315 m run. With a landing and end wall the cut is 3.315 + 1.10 + 0.20 = 4.615 m long and 0.90 + 2 × 0.20 = 1.30 m wide, which fits between the wall and the outer flight.

Keep a walkout 0.50 m from an interior side lot line, following the Kitchener guide. Do not place one under a driveway, across another home's walk or where the visible and walkable ground cannot both be cut. In that last case use the grade-level door with an inside stair.

No built service can cut one house's ground during play. `Ground.grade` in [height](../../src/height.ts) replaces its whole list of cuts, so a call from this item would erase another owner's. Milestone 2 adds a keyed form, `gradeFor(owner, cuts)`, which merges every owner's list, rebuilds the drawn and walkable ground together and returns a remover. Until it works, every walkout takes the grade-level door.

### Plates, mailboxes and meters

Place one unit plate and one doorbell position beside each home's own outside door. For a shared hall, group them beside the hall door. Place one mailbox per home at the main front entrance, side by side in unit order. Keep the building's one civic number once. The [house number and mailbox item](../wishlist/buildings-generic.json) is not built. Once installed it owns all these objects and gets the unit list and free wall patches from here.

Until then use fallback boxes 0.25 m wide, 0.35 m high and 0.10 m deep, at 0.30 m centres and 1.50 m above the entrance floor. Four boxes occupy 3 × 0.30 + 0.25 = 1.15 m. If that width is not free, use two rows 0.40 m apart. Fallback plates are 0.10 m square with black digits 0.05 m high on off-white. All fallback sizes are chosen.

Provide one electricity meter position per home unless a source says the meter is shared. Place the gang on the side wall nearest the street, starting a chosen 1.50 m behind the front corner. Use the other side for `meter-side` draws 50–99. Each position is 0.40 m wide, so two, three and four homes use 0.80, 1.20 and 1.60 m. Centre them 1.70 m above grade and keep 1.00 m clear in front. Do not add an owner's meter without evidence. Provide one gas position per building unless separate meters are recorded, because the Kitchener guide describes one service per lot. Keep the gas regulator 0.914 m from openings and 1.00 m from the electricity gang.

[House exterior services](../wishlist/buildings-generic.json) owns the finished meters, vents and coach lights. Until it is installed, show a simple electricity meter: a 0.20 by 0.30 by 0.10 m grey box with a 0.17 m round glass face. Show no fallback gas meter. When either owner reports ready, remove this item's fallback in the same publication, so no box or meter is doubled.

### Interiors

Request one plan per home from the [interior layout generator](interior-layout-generator.md). Require exactly one kitchen, at least one full bathroom and one living area in every home, with no door, gap or stair between homes. Shared halls touch each home only through its own suite door. A studio is allowed only when evidence gives no bedroom. Permit descriptions set bedrooms where they give them, as with three on each floor at 271 Hazel Street and four in each added home at 178 Erb Street West.

Keep the original inside stair for a private route when it serves only one upper home. When both floors have outside access, close the floor opening and publish one continuous fire separation. At 128 Albert Street a 2016 permit removed the basement stair this way. Walls between homes use the shell's planned 0.20 m party wall and floors its 0.18 m slab. Use the conversion year for new kitchens, doors and separation walls only. Keep the original year for the façade and untouched rooms.

### Parking behind the house

Use observed stalls and surfaces first. Otherwise ask for 2, 2 and 3 stalls for two, three and four homes in Waterloo, from its by-law. Ask for one stall per home in Kitchener, chosen because no Kitchener minimum was found. This never removes an observed stall.

- Each stall is 2.60 by 5.50 m. The aisle is 6.00 m deep. A rear pad of n stalls is n × 2.60 m wide and 11.50 m deep, giving 59.8, 89.7 and 119.6 m² for two, three and four stalls.
- Start the aisle 2.00 m from the rear wall, or 1.10 m beyond the outside stair or deck when that is farther. Keep 1.50 m to every lot line and leave 30% of the rear yard landscaped. The drive is an observed width from 2.60 to 8.00 m, with 3.00 m for an unobserved single lane.
- If the full pad does not fit, remove one stall at a time. Then try tandem stalls in the drive. If neither fits, publish no invented parking and report the shortage. The homes still publish.
- Use an observed surface when one exists. Otherwise use gravel for draws 0–39 at converted houses built before 1960 and for 0–9 at all others, with asphalt for the rest. These shares are chosen. Aerials show paving at 128 Albert, 178 Erb and 263 Hazel, and a worn gravel or bare strip at 318 Lester.
- Gravel uses the driveway item's 150 mm bed, cover code 2 and wheel-worn material. Do not paint stall lines on gravel. Asphalt has lines only when they are observed, as at 263 Hazel Street.

This item requests the pad. [Residential driveways](residential-driveways.md) owns its ground, edges and drive. [Surface parking lots](surface-parking-lots.md) owns stall identity and painted lines. They must publish one shared pad, never two.

## States and edge cases

A building is `single`, `planned`, `staging`, `ready` or `failed`. `single` is the current house. `planned` has valid evidence and a fitted plan. `staging` is hidden work. `ready` shows the whole conversion. `failed` keeps the last ready building and gives the stage and reason. Parking has its own state, because a parking failure must not erase homes.

### Publishing and recovery

1. Validate evidence, shell, access, interiors, unit records and ground before changing anything visible.
2. Stage the shell, extra doors, stairs, collision, navigation, rooms and unit bindings under one generation number.
3. In one game update, hide the old house drawing, its roof in the flight view and its wall barriers, then show all replacements. Hide its skyline range too if it has one, which no `home` block does today. The old front mailbox and lamp go with the old drawing.
4. On any error restore every old part together, release the new ones and emit one failure. Never leave a door without a room or a stair without collision.
5. Cancel work when its map area unloads. Ignore a result from an older generation. Retry a failed load when the area next loads, or on an explicit test request, at most three times per session. The three attempts are chosen.
6. Never let `setup` fail because of a missing file, a bad row or an absent service. In the [feature host](feature-modules.md) one rejected setup stops every feature and the map. Setup registers the calls and returns. The placement file loads afterwards, and an error there leaves every house `single` and is reported in the audit. An error thrown from `update` suspends this item and its dependants, so catch it per building.

If the player, another person or a vehicle overlaps new solid geometry, wait and test again on the next update. Do not move either body. If the player is on an old floor inside the house, keep the old house until that floor is clear. If the area unloads with the player on a stair, keep the stair and its support loaded until the player has left it by 2.00 m, a chosen margin above the 0.58 m body diameter.

### Contacts

Outside stairs, landings, guards, posts and retaining walls are fixed. A walking body steps on treads and stops at guards. A moving vehicle stops or bounces by its own collision rule and the damage service gets the contact. A loose object falls through an opening only if its real shape fits. If the damage owner removes a tread, landing or guard, remove its walkable or solid shape in the same update. If fewer than two supported posts remain under a landing, close that route to navigation. The visible remains stay with the damage owner.

A closed door, wall, floor or guard blocks a body. Glass follows the shell's sight and solid rules. Meter and door clearances are planning volumes and never invisible walls. Positions under a stair need the player's 1.74 m clearance. An upper landing and the ground below it are different supports at the same east and south coordinates.

Today's stair list cannot do this. [Interiors](../../src/interiors.ts) owns `Physics.stairs` and replaces it on every room change. `flightAt` returns a flight wherever its footprint covers the point, with no height limit, so a stair added there would lift a person walking under it. Milestone 1 adds a separate outdoor list to [physics](../../src/physics.ts):

- `addOutdoor(owner, supports)` takes flights and flat landings and returns a remover. A room change never clears it.
- `heightNear(east, south, y)` returns the highest outdoor support no more than 0.20 m above y, or the ground. The caller passes its own height, because `walkY` holds only the player's. The player's calls to `height` use this with `walkY`.
- Each tread, landing, post and guard section is one static body registered through `PhysicsService.registerBody`, with this item as owner. Two boards are one tread body.
- Door handling refuses a standing point more than 0.30 m from `physics.height`, so the upper door works only after this list exists.

### Other cases

- A locked or private home remains locked. An outside stair is still walkable, but access to its room follows the building access owner. An unready room keeps its door shut without a false prompt.
- A resident moving does not change doors, plates or unit keys. A vacant home keeps its kitchen, box and meter position.
- A new evidence revision with the same unit keeps its key. A removed home is retired by the occupancy registry only after its household has moved. Until then the old layout stays.
- Two footprints for one civic address count once when an explicit link joins them. A shared parcel alone does not join them. A semi-detached house remains two buildings.
- Snow, wetness, dirt and lighting reach these parts through their normal materials. Weather does not change unit access. Each outside unit door has one light position, and its owner decides when the light is on.
- During a demolition or renovation, the [renovation state item](../wishlist/buildings-generic.json) decides whether this item publishes. A burned, removed or blocked stair is never replaced by a hidden teleport.
- The game never invents a conversion during play. A new permit enters when the map data is rebuilt.
- This item saves nothing. The registry saves unit and household changes, and the damage and door owners save theirs. Reloading rebuilds the same plan from the same data. An older save without extra unit keys keeps the original household in its evidenced unit, or in the main-floor home when the source does not say. New homes start with the registry's normal vacancy and household rules. That registry is not built. Among the fixtures, only 318 Lester Street has a named household on the map today, in the [resident model](resident-model.md).

The car wash at 318 Lester Street stays usable. Its record is `{home:219956329,x:449.003,z:-730.939,wash:true}` in [yard life](../../src/yard-life.ts). It shows only when a car with body 2 stands within 0.01 m of that point, the car is not reserved, the player is within 65 m, and the date, minute and weather pass `choreTime`. No pad, meter or walk may cover that point, move that car or change the home ID.

## Interfaces

### Files

Put runtime code in `src/things/duplex-triplex-conversions/`, with a `thing.ts` descriptor. Put the data builder, Blender source, fixtures and checks in `tools/things/duplex-triplex-conversions/`. Put models and the versioned placement file in `public/assets/things/duplex-triplex-conversions/`. Follow the [feature module](feature-modules.md) and [asset pipeline](asset-pipeline.md) rules.

### Provided to other items

- `conversion(id)` returns null for a single house, or an immutable record with building key, evidence, origin (`converted` or `built`), conversion year, unit keys, arrangement, doors, routes, mounts, parking state and revision.
- `conversionsIn(rect, signal)` returns a releasable list in stable building-key order. A cancelled call returns no partial list.
- `routeFor(unit, minute)` returns its outside approach, doors, supports, stair parts and route state. It gives no permission to enter.
- `mountsFor(id, kind)` accepts `plate`, `bell`, `mail`, `electric`, `gas` or `light` and returns unit key, wall position, outward direction, free rectangle and clearance. Any other kind throws an error naming it. A single house returns an empty list.
- `onConversion(listener)` reports `ready`, `changed`, `failed`, `cancelled` and `removed` with building, generation, revision and reason, and returns a remover. Replay the current state once to a new listener. Call listeners after the publication has finished, each in its own `try`, so a failing listener cannot undo a house or stop the others.
- `audit(city)` returns source rows, accepted rows, unit totals, draws, fallbacks, failures and unavailable data, grouped by city.

No wishlist item lists this one as a dependency.

### Used from dependencies

Built today: exterior doors, door handling, classification, navigation, level of detail, damage, performance budget, world streaming, the capture harness and the material library. Specified but not built: the building shell, interior layout, occupancy registry, residential lots, driveways, surface parking lots, neighbourhood variety and the art reference set. Names quoted from the second group come from their specs and may change. List only built items in `requires`, and look the others up with an optional check, because a missing required item stops the host.

- From the [building shell](building-shell-generator.md), use `planShell` offline and `stageShell`, `shell`, `applyShellState` and `onShell` at runtime. Submit openings, party walls, half-floor divisions, basement and addition records. Take thresholds, slabs, free wall patches and part IDs from its result. Export with `shell.mjs build --input FILE --out DIR`. Use a house family kit if one exists, otherwise the shell's default kit with the current wall and roof colours.
- From the [interior layout](interior-layout-generator.md), use `prepare`, `publish`, `release`, `current`, `roomAt`, `routeBatch`, `validate` and `on`. Its refusal is final for that arrangement. Try the next allowed arrangement only for an unobserved building.
- From the [occupancy registry](building-occupancy-registry.md), use `register`, `building`, `units`, `unit`, `anchor`, `access`, `preview`, `commit` and `subscribe`. Register a complete unit schedule before layout. Bind doors, mail slots, rooms and stalls after geometry is prepared. The registry decides capacity and households. This item decides only physical units and their evidence. A batch built on an old revision fails, so read the building again before each `commit`.
- From [exterior doors](exterior-door-family.md), use `bind(owner, revision, records)`, `sweep`, `aperture`, `subscribe(key, listener)` and `audit(city)`. A subscription covers one door key, so make one per door. Each new `bind` needs a larger revision. A record with `ready: false` throws, so a door without a room is bound with `ready: true`, `locked: true` and an `authorize` that refuses. That item owns movement, locks, storm doors, sound and saved door state. [Door handling](door-handling.md) owns the reach, the hand and the prompt.
- From [classification](building-classification.md), use `get` and `inArea`. It has no import during play. Its offline `classify.mjs` accepts a supplied `unitCount`, so hand this item's evidence to that build step. Until those rows are rebuilt, the placement file wins for unit count at listed buildings, while classification still decides style, era and cladding. A conflict appears in the audit.
- From [navigation](navigation.md), use `registerNetwork(owner, {revision, edges})`. It takes edges, not Flight fields. Give each flight one edge with its foot and top heights in `y0` and `y1`, each landing its own edge, and each level its own `support`. Use `registerGate` once per door. Close a damaged stair with `change(owner, revision, [{id, closed: true}])`.
- From [world streaming](world-streaming.md), use `register` with a provider that stages this item's houses by map page and rolls them back.
- From [residential lots](residential-lot-layout.md), use `lotsIn`, and `fits` on the handle it returns. From driveways use `stageDrivewayEdit`, `drivewayReady` and `drivewayFailed`. From parking lots use `stageLotEdit`, `lotReady` and `lotFailed`. The driveway result decides ground support if the two disagree. Without either service leave today's yard and report parking as unavailable.
- From [level of detail](level-of-detail.md), use `registerPart`, `registerOpening` and `prepareViews`. Report costs through [performance budget](performance-budget.md). Register stair parts with [damage](damage-model.md) by tread, stringer, landing, post and guard section.

Milestones 1 and 2 publish in the QA build only, with the unit doors shut because their rooms do not exist yet. Milestone 3 first enables a finished conversion in the live map, and only once the shell, layout and occupancy services have shipped. Where a hook above has not shipped, use a fixed adapter in the test build only. Milestone 1 delivers three: a shell adapter that builds the fixture walls, roof and openings from the map ring and the floor table, a unit adapter that holds the unit keys and one household per house, and a layout adapter that reports every room as not ready. Milestone 3 replaces the layout adapter's answer with fixed one-kitchen plans if the real generator is still missing. Milestone 4 adds a lot and driveway adapter. A check passed with an adapter says so in its results and is run again when the real service ships. The live map keeps the old house until then.

### Existing code and tools

Keep `homeEntries`, `homeDoor`, `homeFacade`, `clearSpans`, `addressPlate`, `citySkin`, `cityOutline` and `pitchedRoof` for all other houses. Add an exclusion by building ID at the point where the old house is drawn, not inside each helper. Delete nothing. The exclusion has four places:

- `Architecture.update` and `make` in [buildings](../../src/buildings.ts), which build and remove each house by distance.
- The roof loop in the [flight view](../../src/aerial.ts), which draws every block from the map data.
- The wall barriers whose `owner` is this layout. Set `breached` and mask the solver's copy with `PhysicsService.replaceWorld`, as the damage model's [world file](../../src/things/damage-model/world.ts) does. [World streaming](../../src/things/world-streaming/local.ts) adds walls again when a page loads, so apply it again then.
- The parts list in the [skyline](../../src/city-skyline.ts), only for a house of 12 m or more.

Preserve the results of `tests/city.test.mjs`, `tests/city-survey.test.mjs`, `tests/albert-392.test.mjs`, `tests/west-villas.test.mjs`, `tests/world-view-build.test.mjs`, `tests/home-life.test.mjs`, `tests/yard-life.test.mjs` and `tests/exterior-signs.test.mjs`, and the player controller and door handling tests. `addressPlate` also serves several apartment and campus fronts, so do not change its output. The affected build tools are `tools/city-access.mjs`, `tools/city-address.mjs`, `tools/city-profiles.mjs`, `tools/world/band.mjs` and `tools/world/restore-bays.mjs`. `tools/things/resident-model/cases.mjs` and the saved baselines for occupancy, housing and reputation use building 219956329, so keep its household. The skyline, map page cache, facade cache and navigation cache must include the conversion revision, so an old cached house cannot return.

## Coverage

The current game map holds only part of Kitchener and Waterloo. Prepare an offline plan for every row in both cities, publish those on the installed map, and list the others as unavailable until their map areas ship.

### Counts

| Kitchener source | Buildings | Homes | One storey | Two storeys | Three storeys |
|---|---:|---:|---:|---:|---:|
| Two units | 1,328 | 2,656 | 484 | 839 | 5 |
| Three units | 513 | 1,539 | 21 | 487 | 5 |
| Four units | 105 | 420 | 13 | 90 | 2 |
| Total | 1,946 | 4,615 | 518 | 1,416 | 12 |

Of 1,907 dated rows, 1,205 are converted and 702 purpose-built by the rule above. The converted group is 1,023 duplexes, 138 triplexes and 44 four-unit houses. The other 39 undated buildings count as converted, for 1,244. The 108 buildings under code 322 stay with the semi-detached item.

Waterloo has 275 permit addresses to resolve. The 48 matches on the present map include 7 one-storey, 36 two-storey and 5 three-storey blocks. Every candidate ends as accepted, returned to single, replaced, duplicate, unbuilt or unresolved, with its permit ID.

The 2,656 homes in Kitchener's two-unit buildings are 529 fewer than its 3,185 census duplex flats. Report both cities' differences and do not add houses to close them.

The draw shares apply only where the form is unknown. On at least 300 unknown rows, the drawn share of each form must be within 10 percentage points of its table share before fitting. Below 300, report the count only. Report the placed form separately.

### Fixtures

| House and block | Use in this item | Evidence |
|---|---|---|
| 83 Fountain Street, 243698231 | Duplex with rear steel stair | Permit 1999 062883, 3 December 1999, new open fire escape entry |
| 84 Albert Street, 243698141 | Triplex with stair to third storey | Permit 2001 100752, 15 February 2002, stair extended one floor |
| 128 Albert Street, 220798628 | Triplex with rear deck and walkout | Permits of 13 October 2015, 14 July 2016 and 11 August 2016 |
| 318 Lester Street, 219956329 | Triplex with rear parking | Permit 30 November 2015 and 2026 aerial |
| 178 Erb Street West, 220492099 | Triplex by addition | Permit 13 September 2002 |
| 263 Hazel Street, 219957251 | Purpose-built triplex | Permit 6 June 2002 |
| 271 Hazel Street, 219957278 | Purpose-built raised duplex | Permit 3 June 2002 |
| 117 Erb Street West, 222401108 | Four units with new basement home | Permit 17 March 2003 |

The permit proves the stair at 83 Fountain Street but not its wall. The rear is chosen because it has 19.4 m of free space behind it. The southwest wall at 84 Albert Street is inferred from the walk in the 2026 aerial. A dated street photograph overrides either.

## Art direction

The original house keeps its silhouette, roof and main materials. A conversion adds thinner, later parts: a different door, a patched brick opening, a run of treads and grey service boxes. New infill in old brick differs by a chosen 6% in lightness, enough to read as a patch at 5 m. Purpose-built houses use matching openings and one finish date, without patches.

Use brick, painted metal, wood, concrete, glass and gravel from the [material library](material-library.md). Chosen base colours are weathered wood `#8b8375`, black steel `#2b2d2e`, galvanized steel `#9a9ea0`, meter grey `#8d9294` and off-white plate `#e8e4d8`. Put wear on tread centres, handrail tops and the outer nosing. Model screw heads, brackets, grating and end grain near the player. Unit digits are real text from the shared text service.

Model the reusable parts in a repeatable Blender script and export GLB in metres. Scale stringers and rails along their length only, and keep texture density in metres. Give each destructible group its own material and collision ID.

| Per conversion, excluding shell and doors | Triangles | Colour draws |
|---|---:|---:|
| Full detail | 8,000 | 4 |
| Middle detail | 2,500 | Merged by material |
| Far detail | 600 | Merged by material |

Choose the level from the projected height of the tallest added part in a view 900 pixels high. Use full detail at 200 pixels or more, middle detail from 75 to below 200, and far detail below 75, only where the image check below passes. With the harness's 56 degree vertical field, a 3.50 m stair crosses these limits at 14.8 and 39.5 m. These limits are chosen. If the image comparison fails, keep the fuller model.

The [performance budget](performance-budget.md) gives a new item a first share of 32 calls and 100,000 triangles on the laptop, and 16 calls and 50,000 triangles on the phone, shadows included. Its busiest measured views leave only 469 and 241 calls for everything still to come. The densest group is around 34 Hohner Avenue in Kitchener, off the installed map, with 52 qualifying buildings within 150 m. Merge middle and far parts into four shared materials per level, so those two levels cost 8 calls together. Only the nearest houses cast shadows from added parts.

| 52 houses | Full, middle, far | Shadow casters | Calls | Triangles |
|---|---|---|---:|---:|
| Laptop | 4, 12, 36 | 2 full | 16 + 8 + 8 = 32 | 83,600 + 16,000 = 99,600 |
| Phone | 1, 4, 47 | 1 middle | 4 + 8 + 3 = 15 | 46,200 + 2,500 = 48,700 |

These are chosen limits and nothing here has been timed. If the image check needs more full models, ask for a new versioned share. Extra doors count against the door family's share. Three per house at its 4,000, 1,000 and 240 triangle limits would be 109,920 triangles and up to 180 near and middle calls, so Milestone 5 must measure them first and merge closed doors before any group this dense ships.

All fallback boxes, plates and meters share one 1,024 by 1,024 atlas with colour, normal and packed surface maps. In BC7 or ASTC 4×4 KTX2 with mipmaps this is 3 × 1,024² × 4/3 = 4,194,304 bytes, or 4.19 MB, once for the whole map. Its 4 by 4 grid of 256-pixel cells holds ten digits, one box, one meter, two metal details and two spares. All other textures come from shared libraries. Interiors and shells report their own cost.

Once the [art reference set](art-reference-set.md) is built, render the 83 Fountain stair beside its approved brick window `bay` in the same light and at the same distance. Until then compare it with the neighbouring brick house in check 1's view.

## Milestones

```json
[
  {
    "title": "Turn one confirmed house into a readable duplex",
    "goal": "At 83 Fountain Street, load the evidence, register two homes, replace the old house in one step, and add the second door, climbable rear stair, unit plates, mailboxes and meters."
  },
  {
    "title": "Handle tall stairs, decks, walkouts and failed loads",
    "goal": "Build the stairs to two floors at 84 Albert Street and the deck and basement walkout at 128 Albert Street, with correct contacts, cancellation, rollback and damaged routes."
  },
  {
    "title": "Give every home its own rooms and kitchen",
    "goal": "Connect layouts, access and occupancy for converted and purpose-built houses with two, three and four homes, and prove that no home opens into another."
  },
  {
    "title": "Connect rear yards and parking",
    "goal": "Fit observed and unobserved pads, drives, stalls, gravel and paving to the lot while keeping walks, yard work and landscaping clear."
  },
  {
    "title": "Cover both cities at the required detail and speed",
    "goal": "Resolve every Kitchener and Waterloo source row, publish every supported conversion on the map, and pass the image, count and performance checks."
  }
]
```

## Acceptance checks

### Common setup

These cases were worked out from code and map data and have not been run. The [capture harness](capture-harness.md) exists. Milestone 1 supplies `node tools/things/duplex-triplex-conversions/check.mjs --case N --out DIR`, which runs harness cases into a new folder outside the project and judges the results.

Every case uses `device: desktop`, `viewport: [1440, 900]`, `when: 2026-10-06T13:00:00-04:00`, `sky: Clear` and `seed: 37` unless a check changes one. The harness sets the date, clock, random numbers, weather and empty saves from these. `wait` holds `game`, `fonts`, `terrain`, `pose` and `duplex-triplex-conversions/settled`. A gate times out after 90 seconds. `pose` is `[east, south, yaw, pitch]` with pitch 0.08. Yaw 0 faces north, positive yaw turns west and positive pitch looks down. A wide view is a second camera `{type: fixed, at: [east, height, south], angles: [yaw, pitch]}` with the harness's 56 degree lens. “Looking at” points only explain the angles.

Milestone 1 registers a capture adapter with `registerCapture('duplex-triplex-conversions', …)`. Its `prepare` reads `fixtures` with `state` (`old` or `new`), `force`, `failAt`, `holdAt`, `removed`, `detail` and `actions`, a list of `[tick, action]`. Its `settled` gate opens when the house is `ready`, `failed` or deliberately held. A before and after pair is therefore two cases. Inputs start at tick 60, at 60 ticks per second, and cannot wait for an event. Walking speed is 1.93 m/s. `observe` returns the player's position, the conversion state, the events, the measured parts and the route state. The adapter exists only in the QA build and loads again after a reload.

A tolerance of 0.01 m applies to positions and 0.001 m to rises unless stated. A blocked pose fails the case. If a tree hides the named part, correct the pose before judging the result.

1. Milestone 1, normal view of the duplex. Stand at 1264.41 m east, 82.30 m south, yaw −1.3883. The `old` case shows the rear of house 243698231 with no outside stair. The `new` case shows one second-floor door left of centre and one steel stair descending to the right. The door centre is 1.50 m left of the rear wall centre. With foot ground near 1.71 m, require a landing top at 4.143 m, 13 equal rises near 0.187 m and a run of 12 × 0.255 = 3.060 m. If finished ground differs, recompute from its recorded height and require the formula's result.

2. Milestone 1, wide view. Keep the player from check 1. Put the camera at (1255, 20, 95), yaw −1.0358, pitch 0.4458, looking at (1282, 5, 79). See one house, one roof and one rear stair inside the wall ends. Read `conversion(243698231)`: two unit keys, origin `converted`, two mail mounts and two electricity mounts. The electricity gang is 0.80 m wide. The test build's unit adapter has two homes and keeps the household key it was given for the first. Repeat against the real registry when it ships.

3. Milestone 1, stair input. Stand at 1275.18 m east, 83.07 m south, yaw 0.1825, 0.60 m before the foot and facing up the flight. Hold `KeyW` from tick 60 to 240, enough for 5.79 m, so the guard at the end of the landing stops the player after at most 4.76 m. The player rises about 2.434 m and never drops by more than one rise. Hold `KeyA` from tick 260 to 320, toward the open side, and require the guard to stop the player. Hold `KeyD` from tick 340 to 400, toward the wall and the closed upper door, and require no entry, because rooms arrive in Milestone 3. Hold `KeyS` from tick 420 to 580 and require a return to the ground with no fall event. In a second case stand on the ground under the landing and require the player's height to stay at ground level.

4. Milestone 1, edge cases for one house. Use check 1's pose for before and after images. Force one unit and require the original house. Force two units with an unusable 4.20 m rear wall: 4.20 − 0.40 = 3.80 m is less than 3.060 + 1.10 = 4.160 m, so the straight stair is refused and the outward form is tried. Test H values of 0.60, 0.76, 0.761, 3.70, 3.71, 8.30 and 8.31 m. Require 4, 4, 5, 20, 20 and 44 rises, then a refusal. Require one flight at 3.70 m and two at 3.71 m.

5. Milestone 2, normal view of the tall stair. Stand at 1283.20 m east, 162.13 m south, yaw −0.9912. After house 243698141 is ready, see doors at the second and third floors on the southwest wall. With foot ground near 3.09 m, require 8 rises to the first landing and 15 to the next. Goings are 7 × 0.255 = 1.785 m and 14 × 0.255 = 3.570 m. With two 1.10 m landings the length is 7.555 m, below 10.24 − 0.40 = 9.84 m. The third-floor opening reaches 7.228 + 2.16 = 9.388 m, below the 9.90 m eave.

6. Milestone 2, wide view of the tall stair. Keep the player from check 5. Put the camera at (1270, 26, 172), yaw −0.9576, pitch 0.4992, looking at (1297, 8, 153). See one continuous stair with a stop at each upper floor, no part outside the wall ends and no second copy of the house. The northeast front door remains.

7. Milestone 2, deck and walkout. Stand at 1151.76 m east, −78.37 m south, yaw 2.3148. After house 220798628 is ready, see its rear deck, a flight from the deck's outer edge and the guarded walkout beside the wall. With foot ground near 4.27 m, require 20 rises on the stair. The walkout has 14 rises to about 1.766 m. For the wide view put the camera at (1165, 24, −92), yaw 2.3562, pitch 0.4482, looking at (1140, 7, −67). Require no overlap between the two stairs. In a second case start 0.60 m before the walkout's top step, at the pose the plan prints. Walk into the cut, stop at the closed door and walk back out, with visible and walkable steps agreeing within 0.01 m. This needs Milestone 2's `gradeFor`. If the cut is refused, require the grade-level door and a named refusal, and leave this check open.

8. Milestone 2, failures and damage. At check 7's pose capture the old house. Inject one failure at each stage of shell, door, stair collision, navigation and unit binding, one case each. Each run emits one `failed`, no `ready`, leaves the old drawing, flight-view roof and walls, and leaves every other feature running. Hold a load, cancel it, start another, then release the held result. Only the newer generation appears. Reset and publish. Remove the third tread and require its walkable shape to disappear in that update. Remove all outer landing posts and require its route to close. Repeat the player and wide images after recovery and require one house.

9. Milestone 3, normal view of separate homes. This uses Milestone 3's layouts and access, or its fixed plans. Use check 3's start and climb, with the player granted both homes through the door records' `authorize`. Open the upper door with the door handling key, walk in and see the upper flat and its kitchen. In a second case start outside the front door and repeat for the lower flat. Each plan reports one kitchen. Search all open and closed internal links and require no path between unit 1 and unit 2 that avoids the outdoors. Lock the upper home and require the lower home's access to remain unchanged.

10. Milestone 3, wide view and purpose-built homes. Put the player at 1026.09 m east, −705.16 m south, yaw −2.7068, in front of 263 Hazel Street. Put the camera at (1012, 24, −724), yaw −2.5770, pitch 0.4691, looking at (1031, 6, −694). After `ready`, require origin `built`, three homes and three kitchens on floors at 2.904, 5.246 and 7.588 m. The top opening ends at 9.748 m, below the 9.93 m eave. Repeat at 1007.77 m east, −761.86 m south, yaw 2.0701 for 271 Hazel Street. This pose is 5 m from the front, because the walkable world ends about 6 m from it. Require two homes with three bedrooms each, floors at 2.978 and 5.719 m, and one split front hall at the threshold. No upper floor above the drawn roof is allowed.

11. Milestone 3, four homes and refusal. Stand at 1039.47 m east, 820.87 m south, yaw −2.6219 for 117 Erb Street West. Require four homes, four kitchens, four mail mounts and a 1.60 m electricity gang. The separate test plan gives a split floor two 35.00 m² halves and passes the area rule. At 34.99 m² for one half it reports an unresolved layout, keeps four units in the evidence and leaves the old house visible. No household is recorded at this house today, so the case first places a test household in home 2 through the registry or unit adapter. Move it out and require the home's kitchen, plate and key to remain.

12. Milestone 4, normal view of observed rear parking. Stand at 464.01 m east, −750.00 m south, yaw 2.0116, behind 318 Lester Street. After the driveway owner reports ready, see worn asphalt with a gravel edge where today's data has grass. In a second case use yaw −1.1300 and see the rest of the pad. The unit record has three homes. The car wash is not due on 6 October 2026, so test it in two more cases, with `when` 2026-10-04T12:10:00-04:00 and 2026-10-04T12:40:00-04:00. It is due from 12:08 to 12:38 that Sunday. With the old and the new house, the adapter's observation must show the washer visible beside the car at 449.003 m east, −730.939 m south in the first case and hidden in the second. If the old house has no body 2 car there, fail the setup.

13. Milestone 4, wide view and forced gravel. Keep check 12's player. Put the camera at (478, 30, −756), yaw 2.0074, pitch 0.4502, looking at (448, 14, −742). First see one connected drive and pad. Then force an unobserved gravel surface with three stalls in the test build. The pad is 3 × 2.60 = 7.80 m by 11.50 m, or 89.7 m², starting 2.00 m from the rear wall. Its stall centres are 10.75 m from that wall, near 463.78 m east and −749.90 m south. Require cover code 2, no painted lines and one ground surface. If the real lot margin is too small, require the reported two-stall or tandem result instead.

14. Milestone 4, parking edge cases. At check 12's pose force a rear width of 7.79 m inside the margins. Three stalls fail and two stalls at 5.20 m pass. Force a landscaped share of 29.9% and require another stall to be removed. At 30.0% accept it. Force no driveway route and require no pad, a parking shortage and three working homes. Fail the driveway publication and require the original ground, with no change to the house.

15. Milestone 5, normal street and wide coverage. Stand at check 10's Hazel Street pose. Load the 12 permit-matched candidates within 150 m of 263 Hazel Street. Every accepted candidate shows its own unit count, and every rejected candidate looks single or follows its other owner. Use check 10's wide camera and then a map camera at (1033, 170, −690), yaw 0, pitch 1.5707. Require no missing house, duplicate house, stair crossing a road or parking pad crossing a mapped lot.

16. Milestone 5, whole-city audit. On the frozen Kitchener source require 1,328, 513 and 105 accounted rows and 2 × 1,328 + 3 × 513 + 4 × 105 = 4,615 homes before corrections. Resolve all 275 frozen Waterloo permit addresses and list the 48 current-map matches by building ID. Require no duplicate unit keys, no unexplained row and no single-house control changed. Reverse input order and require the same placement bytes. A newer source has its own totals and a named difference report. Every supported row on the installed map is `ready` or has a named physical refusal. Every row outside it has a validated offline plan, is listed as `unavailable` and is never counted as shown.

17. Milestone 5, detail comparison. At checks 1, 5, 7 and 10 compare full detail with every reduced level at the distances where the game selects it. Freeze light, weather, people and exposure. Require the same object mask and a maximum difference of 1 out of 255 in each red, green and blue channel at every pixel. Test an artificial difference of 1, which passes, and 2, which fails. Then, in the private bench with nothing in the way, use fixed cameras from 5 to 60 m from the stair every 0.50 m. That is 111 positions, or 14 cases of at most eight cameras. If any switch fails, retain the fuller level.

18. Milestone 5, performance. The builder's machine is an Apple silicon Mac mini, so it decides this check. At check 15's street view run the old and new houses alternately, three runs each, at the performance budget's laptop view of 1,280 by 720 and phone view of 844 by 390. Record the frame times and require total calls at or below 1,500 and 1,200. Then stage 52 test assemblies in the private bench on an 8 by 7 grid at 18 m centres, leaving four cells empty, with the player at its centre. Excluding doors, require at most 32 added calls and 100,000 triangles at the laptop setting, and 16 and 50,000 at the phone setting, shadows included. Report door cost separately. The limits of 20 and 50 ms on an M1 MacBook Air and 35 and 70 ms on a Pixel 7 stay unproven until those devices are used. Unload and require zero remaining stairs, listeners and private buffers.

## Out of scope

Other items own these:

- Basement suites in otherwise single houses, coach houses and garden suites: `additional-residential-units`.
- House style, original windows and roof: the house family items, `residential-window-family` and `roof-kit`. Semi-detached pairs: `semi-detached-houses`. Stacked townhouses: `stacked-back-to-back-townhouses`.
- Rental by the bedroom: `student-lodging-houses` and `rooming-houses`. Five or more homes: the apartment items.
- Finished numbers, bells and boxes: `house-numbers-and-mailboxes`. Finished meters, vents and door lights: `house-exterior-services`.
- Front porches and approaches below 0.60 m: `porches-steps-and-stoops`. Retractable ladders and apartment fire escapes: `ladders-and-fire-escapes`. The stair at 83 Fountain Street stays here because it is the upper flat's entrance.
- Driveway ground, stall operation, parked cars and waste storage: `residential-driveways`, `surface-parking-lots`, `parked-vehicles` and `waste-bins`.
- Furniture: `room-furnishing-generator`. Residents, leases, keys and routines: their existing owners.
- Construction in progress: `renovation-and-construction-states`. Ageing: `property-condition-and-wear`. Breaking, debris and repair: the damage items.
