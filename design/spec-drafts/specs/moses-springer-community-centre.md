# Moses Springer Community Centre and pool

## Summary

Moses Springer Community Centre is a City of Waterloo recreation building at 150 Lincoln Road, with one ice pad, a rental room and a 50 metre pool beside it. This item delivers the building on its surveyed outline, the pool and its two spiral slides, the arena hall, both parking lots, the trail connections and the lawns. The wishlist line calls the pool indoor, but the city's page, its recreation data and aerial images all show an outdoor pool. The park has open lawns and a playground but no marked sports field. In the winter of 2026 to 2027 the building is open only for booked ice and rentals while it is retrofitted. It returns to normal use in 2027.

## References

All pages were opened on 24 December 2026. No floor plan, interior photograph or dated ground-level photograph of this building was found, so everything that depends on one is marked inferred.

- [City of Waterloo, Moses Springer Community Centre](https://www.waterloo.ca/recreation-and-sports/find-a-community-or-rec-centre/moses-springer-community-centre/) lists the outdoor pool with 8 lanes of 50 metres, a 3 foot shallow end, 2 waterslides, a ramp and stairs, 2 change rooms, shaded seats and picnic tables; and 1 ice pad with 4 change rooms, 1 community room, an elevator, free parking and a front desk. The building is open only for booked ice and rentals, lobby space is limited, and the pool opens in June 2027.
- [City of Waterloo, plan an event](https://www.waterloo.ca/recreation-and-sports/book-space-for-your-event/plan-an-event/) gives the arena as 56 by 26 metres, 200 spectator seats and 1,080 people on the floor, the pool for up to 500 and the meeting room for up to 30. It lists three pool change rooms where the centre's own page lists two.
- [City of Waterloo, closures](https://www.waterloo.ca/news-and-service-updates/closures-and-cancellations/) says the lobby restriction should end in summer 2027.
- [City of Waterloo, retrofit funding, 17 June 2025](https://www.waterloo.ca/news/posts/city-of-waterloo-receives-24-million-from-green-and-inclusive-community-buildings-fund/) lists heat pumps, energy recovery, a new arena roof, a dehumidifier, summer cooling, LED lighting and a universal washroom.
- [City tender RFP25-05](https://waterloo.bidsandtenders.ca/Module/Tenders/en/Tender/Detail/4a5a7077-f85a-4693-8a7e-0186872325c2) describes a building of about 73,000 square feet.
- [City of Waterloo open data services](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/) supplied the layers `RecreationPoints`, `Parks`, `Playgrounds`, `BicycleParking`, `Bridges`, `Trails_and_Pathways`, `Street_Tree_Inventory` and `City_of_Waterloo_Building_Permits`.
- [OpenStreetMap building way 143670515](https://www.openstreetmap.org/way/143670515), [pool way 39945836](https://www.openstreetmap.org/way/39945836) and [fence way 792749913](https://www.openstreetmap.org/way/792749913) supplied the outlines, under the Open Database License.
- [Natural Resources Canada elevation service](https://datacube.services.geo.ca/ows/elevation) supplied the ground and roof heights, from its high-resolution `dtm` and `dsm` layers.
- [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) showed the roofs, slides, deck furniture and lot markings. Its record here names a 0.5 metre satellite image of 2 June 2025. The sharper close-up tiles have no confirmed date.

Read inside the project: `design/direction.md`, the five dependency specs, and the specs for `kitchener-community-centres` and `surface-swimming`. The pool slide and arena models are in the `src/city-wmrc-*.ts` files; `src/rink.ts` is a different building. Statements about existing code were read in the files named, not seen running.

## Player experience

The player follows the drive downhill from Lincoln Road and sees a long white arena roof behind a lower flat-roofed wing. Beyond are two coiled slides on blue supports and, in summer, bright water. The entrance is on the west side at the lower level, near four bicycle racks.

On a January evening, people carry hockey bags past a barrier with signs, because part of the lobby is closed for the works. Upstairs a door opens onto cold air, white ice and four rows of seats. The player can sit, watch, talk to a parent standing on the walkway, or go onto the ice. The pool outside is closed, its furniture stacked.

On a July afternoon, the place is loud before it is visible. Children queue on the slide stairs, swimmers use the lanes, families sit under round shades, and a lifeguard watches from a blue chair. Once the game has swimming, the player can pay at the desk, walk down the ramp until the water is deep enough to swim, or climb the tower and ride a slide. Before that, the pool is watched from outside the fence.

Rules are enforced by people. A resident who is close enough to see the player climb the fence at night trusts them less afterwards, and a fine may follow. Someone who throws a chair into the water gets shouted at by a lifeguard. A broken window or board panel stays broken until it is repaired.

No on-screen instruction explains the building. Signs, open doors, people and light show what is available.

## Behaviour and numbers

### Position and height

Positions are metres east and south of the project origin, as in `src/geo.ts`: east = (longitude + 80.542) × 80,920 and south = (43.47 − latitude) × 111,110. Game height is surveyed elevation minus 330 metres.

The building outline is way 143670515. Its corners in order are:

(2466.64, −414.68), (2473.93, −413.71), (2472.92, −406.31), (2510.24, −401.24), (2512.22, −415.75), (2516.26, −415.21), (2524.50, −475.40), (2491.44, −479.88), (2485.79, −484.33), (2480.07, −475.18), (2476.00, −445.47), (2477.31, −445.30), (2476.99, −442.98), (2472.16, −443.64), (2470.87, −434.12), (2478.81, −433.04), (2477.88, −426.14), (2470.42, −420.13), (2467.42, −420.34), (2467.09, −417.93).

The last corner is the mapped main entrance. The outline has 20 edges, an area of 3,267.3 m² and a perimeter of 264.7 metres. The city's own outline is 1.3 percent larger and shifted by up to about 3 metres, and the pool, fence and drives do not fit it.

Inside the building this spec uses a local frame. The origin is (2516.26, −415.21). Local `u` runs east along (0.9908, 0.1356) and local `v` runs north along (0.1356, −0.9908). The arena hall covers `u` from −33.36 to 0 and `v` from 0 to 60.75.

| Surface | Game height | Basis |
|---|---:|---|
| Lincoln Road at the drive | −2.7 | Survey |
| South parking lot | −9.96 | Survey |
| Drive at the entrance | −9.24 | Survey |
| Entrance floor | −8.95 | Inferred from the survey beside the door, about −8.94 |
| Upper floor, hall floor and ice | −5.30 | Inferred from the pool's north deck and the north service drive |
| Pool north deck | −5.25 | Survey |
| Pool south terrace | −4.80 | Survey |
| North service drive | −5.80 to −5.95 | Survey |
| Ground along the east wall | −4.9 | Survey |
| Entrance block and west wing roof | −1.6 | Survey |
| South wing roof | −2.0 | Survey |
| Northwest corner block roof | −0.35 | Survey, between −0.4 and −0.3 |
| Arena roof edge | 0.0 | Survey |
| Arena roof ridge | +2.4 | Survey, near `u` = −17.5 |
| Slide tower platform | −0.60 | Inferred; survey samples there lie between −0.96 and −0.2 |

The two floors are 3.65 metres apart, which fits the published elevator. The arena roof rises 2.4 metres over about 16.7 metres, a slope of about 8.2 degrees. The hall is 5.3 metres high at its edge and 7.7 metres at its ridge.

The tender's 73,000 square feet is 6,782 m². Two full floors here would be 6,534 m², which supports two storeys.

### Exterior

Divide each edge into equal bays no longer than 6 metres, giving 55 bays: 2, 2, 7, 3, 1, 11, 6, 2, 2, 5, 1, 1, 1, 2, 2, 2, 2, 1, 1 and 1 in outline order. A bay is a wall section from ground to roof with its own collision, material and damage state. The interior standard uses bays of at most 2.4384 metres for the parts it opens. Join the two systems at bay edges, never in the middle of an opening.

Known from above, and built at traced positions: a bright white membrane on the arena roof; a dark gravelled roof with a pale walkway strip on the west wing; white parapet caps with regular notches; two roof units beside the arena wall; a stained white roof on the south wing; an open square yard with mechanical equipment at its southwest corner; and an angled block at the northwest corner.

Not known: wall material and colour, windows, doors other than the main entrance, and the sign. Before modelling the walls, the builder must obtain at least eight dated ground photographs, a chosen number, two for each side, from the city or by a visit. Without them, build this plain version and record every wall as inferred:

- Painted concrete block, 390 by 190 millimetres with 10 millimetre joints, in warm off-white below and ribbed off-white metal above 3.0 metres on the arena. A 2023 permit for "block wall repairs" supports block at the southwest corner. The rest is chosen.
- One pair of glazed doors in the 5.71 metre wall that holds the main entrance, with a clear opening of at least 0.85 metres each. No other window is added.
- Plain steel doors only where a traced path or drive meets the wall.
- The name on the wall in plain letters 300 millimetres high, which is chosen.

No picture shows the retrofit's new roof, so every phase uses the same one.

### Grounds

| Part | Size or position | Basis |
|---|---|---|
| South lot | Way 143670514, west of the pool | OpenStreetMap |
| North lot | Way 143670517, west of the building | OpenStreetMap |
| Drives | Ways 120382512, 120382518, 1276539946, 1276539947 and 1276539956 | OpenStreetMap |
| Bicycle racks | 4 ring racks at (2465.1, −421.8), (2460.2, −423.9), (2463.0, −423.3) and (2457.0, −424.3), 11 bicycles each, 44 in total | City data; OpenStreetMap shows 6 spaces, so the city record wins |
| Laurel Trail | Ways 120382515 and 1276539951, asphalt, cleared in winter | City data |
| Loop east and south of the building | Three pieces of 83.6, 49.0 and 80.2 metres, not cleared in winter | City data |
| Walk from Lincoln Road | 66.7 metres, cleared in winter | City data |
| Bridge PB-11 | (2394.8, −431.5) to (2409.6, −420.5), a half-through truss in weathering steel, 18.3 metres long and 2 metres wide | City data; it replaces the "wood" in OpenStreetMap |
| Playground | (2365.2, −571.3), wood fibre surface, 18 posts, 5 platforms | City data; equipment belongs to `playground-equipment` |
| Park facility | 2.799 hectares, with 0 diamonds, 0 fields and 0 courts | City data |
| Park reserve | 5.424 hectares of woodland and creek | City data |

The "fields" in the wishlist line are the mown lawns north of the north lot and west of the creek. Build them as open grass with no lines or goals.

The city's inventory has 214 trees here, nearly all with trunks of 3 centimetres. Place them by its record: 39 smooth serviceberry, 37 nannyberry, 21 Kentucky coffeetree, 19 basswood and the rest by species. The mature woods are traced from the aerial image, and their trees come from `private-and-woodlot-trees`.

The bank north of the entrance rises from −9.1 to about −6 and is planted in terraces. Two storage containers stand at the northwest corner of the north lot, boulders line its north edge, and a fenced snow pile stands near (2475, −497) from 1 December to 31 March, which is chosen. The game has no snow clearing. Milestone 3 adds it for this site: at 16:00, on a day with more than 2 centimetres on the cleared paths, both chosen, it calls `correct` in `surface-weather-layer` to set `snowDepthM` to 0 in their half-metre ground cells. `correct` accepts only cells the layer already knows, so sample them first. Do not use `contribute`, which allows one writer for the whole game. Trace parking lines from the image; do not invent a count.

### Pool

The tank follows way 39945836, which has an area of 1,237.1 m². Its corners are (2472.84, −366.97), (2462.23, −368.30), (2466.21, −399.94), (2515.89, −393.74), (2513.05, −371.16), (2473.98, −376.04), (2473.72, −373.89) and (2473.13, −369.17). It is a tank of 50.07 by about 22.8 metres with a bay about 10.7 by 9 metres at its southwest corner.

| Item | Value | Basis |
|---|---|---|
| Lanes | 8 across the tank, each 2.50 metres | Count published; width chosen as the usual lane |
| Space beside the outer lanes | (22.76 − 20.00) ÷ 2 = 1.38 metres | Derived |
| Water surface | −5.35 | Chosen, 0.10 metres below the north deck. The survey's −5.90 was read at an unknown season |
| Shallow depth | 0.9144 metres | Published as 3 feet |
| Shallow part | The east 25 metres of the tank | Inferred from the stairs and ramp, which the image shows near mid length on the north side |
| Slope | From 0.9144 to 1.80 metres deep between 25 and 45 metres from the east end | Chosen; a slope of 4.4 percent |
| West end | 1.80 metres deep | Chosen so that swimming works |
| Southwest bay | 2.40 metres deep, reached by a 2 metre slope | Chosen; the image shows darker water there |
| Ramp and stairs | On the north side between (2489, −396) and (2502, −396) | Traced; about 3 metres accuracy |
| Fence | Way 792749913, 209.0 metres around, 1.83 metres high | Outline traced; height chosen as a common 6 foot fence |

Swimming begins at a depth of 1.35 metres in `surface-swimming`. On this slope that is 25 + (1.35 − 0.9144) ÷ 0.8856 × 20 = 34.8 metres from the east end.

The two spiral slides follow ways 1276540924, 1276540925, 1277824326 and 1277824327. One is orange and one pale yellow. They start from a blue tower near (2482.5, −370) and end at the pool edge near (2473.13, −369.17) and (2473.72, −373.89). A third, small yellow slide at the southeast edge is deck equipment. The city counts two waterslides, so signs also say two.

The platform is 4.65 metres above the exits at −5.25. The flume radius is 0.625 metres, as in `src/city-wmrc-slide.ts`. The stair from the south terrace rises 4.20 metres in 24 steps of 175 millimetres. `waterRide(r)` in that file is tied to its own building's centreline, so copy its method: 216 steps along the traced centreline, a start speed of 1.056 metres per second, and drag of 0.059 + 0.0367 × speed². It works out the ride once and samples it by time, so the frame rate does not matter. With no friction the exit speed would be √(1.056² + 2 × 9.81 × 4.65) = 9.61 metres per second, so any faster result is a fault. With drag on an even slope, the estimate is about 6.0 for a 30 metre path and 4.4 for 60 metres.

A ride uses the game's existing slide action: an activity point at the flume mouth with a `slide` value, the prompt `city.prompt.ride-the-waterslide`, a radius of 1.419 metres and a height difference of at most 0.302 metres. `src/life.ts` then moves the player and turns the camera. Three parts are new:

- An `exitSpeed` value, which the probe reports.
- Occupancy. The next rider waits at the top until the last one has left the exit, with at least 10 seconds between starts, which is chosen.
- The ending. The present ride brings the rider to a stop in 2.42 metres and stands them up. Here the exit is over water 2.40 metres deep. When `surface-swimming` is installed, the ride hands it the rider, position and exit speed. Until then the player is not offered the ride, and a probe ride ends standing on the deck beside the bay ladder.

`src/life.ts` moves only the player. Residents ride with this item's own movement, using the same samples, from Milestone 6. If the pool has no water, the flume mouths are closed by a chain.

Deck objects traced from the image are round shades, blue lifeguard chairs, green picnic tables, light poles and a grey shed at the northwest corner. Place what the trace shows, up to chosen limits of 6 chairs, 10 shades and 12 tables. A water wheelchair rated for 250 pounds, 113 kilograms, stands by the ramp in season.

### Rooms and evidence

No plan of the rooms was found. The interior standard gives a landmark with no interior source only its visible entrance. The arena hall has better evidence: its shell is the surveyed white roof, 33.36 by 60.75 metres, and the published ice size fixes the ice along it to within about 2.4 metres. So the hall opens as a derived room, and everything else that opens is recorded as inferred.

| Space | Built as | Status |
|---|---|---|
| Vestibule and lobby edge | `u` −49.09 to −41.70, `v` −7.20 to −1.54, floor −8.95 | Outline observed; inside inferred |
| Desk | 2.40 metres long at (−44.4, −2.2) with a low section 0.92 metres wide and at most 865 millimetres high | Existence published; position inferred |
| Stair | Along `v` = −6.0 from `u` −41.50 to −34.88, 1.80 metres wide, 21 risers of 173.8 millimetres | Inferred |
| Elevator | Landing at (−38.9, −3.5) on both floors | Existence published; position, and the short passage to it beside the stair, inferred |
| Upper corridor | `u` −35.0 to −30.0, `v` −7.2 to 0, floor −5.30 | Inferred |
| Hall door | Double door in the hall's south wall at `u` = −31.5 | Inferred |
| Arena hall | Full 33.36 by 60.75 metres | Shell derived; fittings inferred |
| Change rooms | 4 closed doors in the west wall of the hall at `v` 5, 9, 13 and 17 | Count published; positions inferred |
| Resurfacer room | A closed door 3.0 metres wide in the west wall at `v` = 55 | Room confirmed by a 2024 permit; position inferred beside the north drive |
| Community room | A closed door on the upper corridor | Existence published; position inferred |
| Pool change rooms | 2 closed doors on the south wall facing the deck | Count published; positions inferred |

The stair flights have 9 and 10 treads of 0.28 metres with a 1.30 metre landing: 2.52 + 1.30 + 2.80 = 6.62 metres. The vestibule keeps 1.50 metres clear between its open doors. The hall floor meets the corridor without a step.

All other floor area is closed with solid walls and no route, and the build report states it for each floor. Outside the hall, the outline contains 3,267.3 − 2,026.6 = 1,240.7 m² on each floor.

A permit of 30 November 2026 covers renovations to the washrooms "and other layouts". Give each evidence record a date and a phase, and do not use an older plan for the `open` phase without a newer photograph.

### Arena hall

- Ice is 56 by 26 metres, centred at (−15.5, 30.4), which is (2505.02, −447.43). This leaves 2.4 metres at each end, 2.5 metres on the east and 4.86 metres on the west. The offset toward the east is inferred, to make room for the seats.
- Corner radius is 8.38 metres, boards are 1.11 metres high and glass reaches 2.70 metres. Goal lines are 4.06 metres from the end boards. All four come from `src/city-wmrc-arena.ts`.
- There are 200 seats: 4 rows of 50 at 0.46 metres, which makes each row 23 metres long. Rows are 0.75 metres deep and rise 0.30 metres. They stand against the west wall from `v` 18.9 to 41.9. The depth of 3.0 metres leaves a walkway of 1.86 metres. The arrangement is chosen.
- Two team benches and a timekeeper's box are on the east side, 2.0 metres deep. The side is chosen, away from the seats and doors.
- The ice surface, boards and glass belong to this item. Skating belongs to `ice-skating`, games to `sport-shinny-hockey`, and the resurfacer to `ice-resurfacers`. Without ice, the floor is plain grey concrete.

Air in the hall is 10 °C with ice, which is chosen. The game has no room temperatures, so this item keeps the value and adds visible breath. LED lamps give even light at 4,000 kelvin when a booking is on and one quarter of that in the 30 minutes before and after.

### Phases and hours

This place has three dated phases. The register cannot hold them, because its phases have no dates and its season covers one weekday. So both records stay at `operating` there, and this item keeps the table below, the pool season and the session times in one data file, where a changed date needs no code change.

The register opens a place only when its weekly hours and the attached branch's `hours(time)` both say open. This item calls `attach` with a branch that answers from its own table, and the register's week must include every session: 7:30 to 22:00 on weekdays and 7:30 to 21:00 on weekends. Those are outer limits, not posted hours. The branch's `publicView` supplies the notice that the player reads.

| Phase | Dates used | What is open |
|---|---|---|
| `works` | Until 11 June 2027 | Building for booked ice and rentals only. Part of the lobby is fenced. Pool closed |
| `works-pool` | 12 June to 31 August 2027 | As above, and the pool during its season |
| `open` | From 1 September 2027 | Building during its normal hours, and the pool during its season |

The city says only "June 2027" for the pool and "summer 2027" for the works, so the exact days are chosen. The pool season copies the 2026 pattern reported by web search: weekends from 12 to 26 June, every day from 27 June to 5 September, and the weekend of 11 and 12 September 2027. Public swimming runs from 13:30 to 16:30, as reported for 2026. Lane swimming from 12:00 to 13:00 on the same days is chosen. Monday events with games run from 15:00 to 15:45 in July and August.

Normal building hours in the `open` phase are 8:00 to 21:00 on weekdays and 11:30 to 19:30 on weekends. They come from one weak business listing and are marked inferred. A reported snack counter has no known position, so it is not built.

No source gives the real ice bookings. These are chosen, from 1 September to 31 March: weekdays 17:00 to 22:00 and weekends 8:00 to 20:00, in hours of 50 minutes of skating and 10 minutes of resurfacing. In 2 of every 10 hours, fixed by the date and the world seed, nobody has booked and the hall is dark. In the `open` phase the building also stays open until the last booked hour ends. From 1 April to 31 August there is no ice, and the floor may hold one rental a week for up to 1,080 people.

In the `works` phase the outside door opens 30 minutes before a booking and closes to new entry when the last one ends. From 7:00 to 16:00 on weekdays, two contractors stand and carry stacked material behind the lobby fence.

### People

| Situation | People from this item | Drawn at once, laptop / phone |
|---|---:|---:|
| Booked ice hour | 24 skaters, 6 to 20 in the seats, 1 clerk, 1 attendant | 24 / 16 |
| Public swimming | 40 to 120 by weather, 4 lifeguards, 1 clerk | 24 / 16 |
| Lane swimming | 8 to 20, 2 lifeguards | 24 / 16 |
| Event on the arena floor | Up to 1,080 | 24 / 16, plus the crowd system's distant people |

All attendance is chosen, because the city publishes capacity only. Public swimming draws 40 people below 18 °C or in rain, and 120 at 28 °C and above without rain, with a straight line between. Thunder, the true or false value `storm` in `environment-state`, closes the water until 30 minutes after it ends, a common pool safety rule. People who are not drawn still count in the attendance, and drawn people keep their identity until they leave view.

Each person is a resident with a numeric city ID. The crowd's room patrons have no hours and do not move, so Milestone 6 uses `crowd.guests`, an optional function that adds residents before `Crowd.find` ranks and cuts its list. It does not exist yet; `personal-records` describes it, and the first item to ship adds it. The cut list holds 43 people on a laptop and 26 on a phone for the whole game, and 24 and 16 are shares of it. Moving on the ice, in shallow water and down a flume is new movement that Milestone 6 delivers.

The clerk stands at the desk during open hours. The player can talk only to a standing resident in `crowd.selected`, on the same floor and within 3.0 metres. From the front of the desk, the `offerDesk(resident)` hook planned in `kitchener-community-centres` offers the desk choices within 1.6 metres. The clerk can say what is on, take the admission fee, sell a pass and say why a door is closed.

Payment uses the installed `economy`. Admission is $5.00 and a pass of 10 visits is $45.00. Both are chosen, because no published price was found. This item opens its own account once, when `balance(id)` is `missing`, and then uses one `transfer` from the player's purse with the current revision of both accounts. With too little cash, nothing changes and the clerk says so. The queue starts 0.90 metres from the desk and adds a place every 0.80 metres, up to 4 people.

Lifeguards sit in chairs, stand at the slide exit and whistle at running, fighting or thrown objects. A person who keeps going after two warnings is told to leave. Work as a lifeguard belongs to `job-lifeguard`.

The game already reports assault, with its own $25 fine, so do not report it again. Climbing the fence out of hours and throwing deck furniture use the same `city.state.incident(description, fine, witnesses)`. It lowers each witness's trust to −1 or below, and issues the fine, a chosen $25, only when there is a witness. Witnesses come from `city.witnesses()`, where `city` is the `Connections` object: standing people in the nearby list, within 13 metres, within 1 metre of the player's height and in sight. Seated people never count, so a guard must stand to be one. Report a climb when the player lands, not at the top of the fence. No police come: `src/response.ts` handles only the two station bag cases. Gossip carries only the station shove story, so this news does not spread.

### Sound

Each sound has a real source: compressors at the north side while there is ice, pucks and blades in the hall, one buzzer at the end of an hour, water at each running flume, voices on the deck and roof units on the south wing. Use `audio-system` for distance, walls and doors. There a closed solid door makes a sound 9.0 decibels quieter and a wall 12.0, and this item accepts both.

### Building parts, damage and repair

Wall bays, roof strips, doors, glass panes, board panels, fence panels, slide sections, chairs and shades are separate parts in `damage-model`. Load-bearing block walls and the roof frame cannot be removed entirely. Every part in `damage-model` has 100 condition points, and one contact can carry at most 200 damage points. The material decides how much is lost. `initial` below 100 means "already damaged", not weaker.

| Part | Profile | Damage points to break | Blows of 20 |
|---|---|---:|---:|
| Tempered pane | `tempered` | 20 | 1 |
| Laminated pane | `laminated` | 40 | 2 |
| Board panel | `plastic` | 100 | 5 |
| Flume section | `plastic` | 100 | 5 |
| Fence panel | `metal` | 200 | 10 |
| Block wall bay | `masonry` | 400, but it still blocks | 20 |

Glass, board, flume and fence parts are registered with `removable: true`, so they stop blocking when broken. Wall bays use `removable: false`. A broken flume section closes that slide. An unknown profile silently becomes `masonry` with only a console warning, so `check.mjs` must refuse one. `damage-model` itself registers the walls, seats and panes of a loaded interior, so register only what it does not find.

There is no shared repair time. A repair job passes through `booked`, `working` and `finished`, authorized by the part's owner, with `replacement` and `clear` for a broken part. This item books one at 8:00 on the next weekday and finishes it at 16:00, both chosen, while nobody stands in the gap.

A vehicle can break a fence panel or enter the pool. Until `water-bodies-system` exists it drops to the solid bed. Water does not leak through the pool wall.

### Budgets

Limits apply to this item alone. They are chosen, not measured, to fit within the shared laptop limits of 1,500 draws and 5,000,000 triangles.

| Part | Full | Middle | Low |
|---|---:|---:|---:|
| Wall bay with its roof strip | 8,000 triangles / 6 draws | 3,000 / 3 | 800 / 1 |
| Slide, or slide tower, 3 in total | 24,000 / 8 | 7,000 / 4 | 1,800 / 2 |
| Tank segment, 5 in total | 12,000 / 6 | 4,000 / 3 | 1,000 / 2 |
| Fence panel up to 3 metres, 70 in total, shared draws | 400 | 120 | 40 |
| Deck object, up to 60 visible, shared draws | 2,000 | 500 | 100 |
| Hall section 6.075 metres long, 10 in total | 20,000 / 10 | 6,000 / 6 | 1,500 / 2 |

The busiest outdoor view, the pool deck, has at most 10 bays at full detail and 14 at middle detail. Triangles are 10 × 8,000 + 14 × 3,000 + 3 × 24,000 + 5 × 12,000 + 70 × 400 + 60 × 2,000 = 402,000. Draws are 60 + 42 + 24 + 30 + 4 for the fence + 12 for deck objects = 172. The limit is 450,000 triangles and 200 draws, without people.

The hall is 10 × 20,000 = 200,000 triangles and 100 draws, plus 200 seats of 300 triangles in 2 shared draws, which adds 60,000. The limit is 280,000 triangles and 120 draws. This is inside the interior standard's ceiling of 448,000 and 384.

Use shared materials for walls, metal, glass and ground. This item may add one set of three 2,048 pixel maps for slides and tower, 16.78 MB, and two sets of three 1,024 pixel maps for signs and ice, 8.39 MB: 25.17 MB together. Its files may total 14 MB to download and 64 MB in memory with geometry, both chosen.

## States and edge cases

- **Pool out of season.** The gate is locked, shades are folded, flume mouths are chained and chairs are stacked by the shed. The water stays at −5.90 from September to May, as surveyed, and freezes on top with the weather. The bed is always solid.
- **No swimming system.** Until `surface-swimming` and `water-bodies-system` are both installed, the pool looks filled but its gate stays shut to the player, and residents use only the shallow part, the slides and the deck. A resident leaving a slide climbs the bay ladder at once. A player who climbs in walks on the bed unhurt and can leave by the ramp, stairs or ladders.
- **No skating system.** From Milestone 6, residents circle the ice on this item's simple skating movement. The player walks on the ice at normal speed.
- **Closing with people inside.** Entry stops at once. Exit doors always open from inside. The clerk locks up after the last visitor or 15 minutes, whichever is later.
- **A phase begins while the player is inside.** Changes are held until the player is at least 60 metres away and cannot see the place. Doors and hours change at once.
- **Storm during a ride.** The ride finishes and the next is refused.
- **Two riders in one flume.** The second is refused until the first has left. If physics pushes someone in, both slide at the slower speed without overlapping.
- **Lobby blocked by a crowd.** People line up outside along the wall, not in the drive.
- **Power cut.** Today only the probe's `fail('power')` can start one. Lights, compressors, elevator and slide water stop. The stair and doors still work. The ice lasts 6 hours, which is chosen.
- **Broken stairs or elevator.** If both are out, the hall is closed to new visitors, and the clerk says so.
- **Loading failure.** The exterior stays. Inner doors remain locked. Try again 5 seconds after the first failure, then 30 seconds after each later one. `Interiors.load` is synchronous today, with no failure state or retry. Milestone 5 adds the asynchronous loader, its retry times and the `hall-ready` event for this building only.
- **Startup failure.** Today one error thrown in any `setup` stops every feature, and one in `update` releases that feature and those that need it. So `setup` here must catch errors from its own files and records, report them, and return a service whose places are closed.
- **Leaving before loading ends.** Discard the late result and release its memory.
- **Saved game.** Save only the player's bookings, passes and the visits left on them, through `ctx.checkpoint`. The phase follows from the date, and attendance from date and seed. `damage-model` already saves changed parts, under keys that must not change, and `economy` saves the money.
- **Player inside a wall.** The game does not save where the player stood. If a change in the running game puts them in a wall, move them to the main entrance.
- **Date outside the known records.** The game clock runs from 2000 to 9999. Before 2027, use the `works` phase. After 2027 the pool season repeats the same weekdays. The report warns that both are assumed.

## Interfaces

Runtime code lives in `src/things/moses-springer-community-centre/`, tools and Blender scripts in `tools/things/moses-springer-community-centre/`, and built assets in `public/assets/things/moses-springer-community-centre/`.

The item provides one service, `mosesSpringer`:

- `status(time)` returns the phase and whether the building, hall, pool, slides and desk are open, with one reason when closed: `season`, `hours`, `works`, `weather`, `power` or `damage`. The register's own `status` cannot give these reasons.
- `sessions(date)` returns each session with its place, start, end, attendance and whether its time is observed or chosen.
- `book(space, start, end, person)` returns a number, or `closed`, `busy`, `outside-hours` or `unknown-space`. Spaces are `ice`, `community-room` and `pool`. `cancel(number)` can be repeated safely.
- `ride(slide, person)` returns `started`, `occupied` or `closed`. The slide action asks it before the ride begins.
- `anchors(kind)` gives positions of seats, benches, chairs, tables, slide mouths, desk and doors to other items.
- `subscribe(owner, listener)` reports changes of phase, opening, session, ride and damage, and returns a function that stops it. Changes are delivered once per frame after the update. A listener that throws is reported and removed.
- `connect(id, hooks)` lets a later item attach itself.

An unknown slide, kind, person or `id` throws an error that names it.

It may list only installed features in `requires`: `landmark-register`, `placement-data`, `asset-pipeline`, `material-library`, `level-of-detail`, `sign-face-generator`, `game-clock`, `weather-system`, `environment-state`, `surface-weather-layer`, `world-streaming`, `resident-model`, `save-state`, `economy`, `physics-and-ragdoll`, `door-handling`, `interaction-arbitration`, `navigation`, `damage-model` and `audio-system`. Add each one in the milestone that first uses it. `landmark-interior-standard` has no code yet, so follow its rules without requiring it. The installed `events-calendar` owns general programmes. Milestone 1 must first check whether its records can hold these sessions, and use them if they can.

`ctx.get(id)` works only for features in `requires`, and a missing one stops the whole game. So each later item below requires `moses-springer-community-centre` and calls `connect`.

| Item | Connection |
|---|---|
| `water-bodies-system` | Its planned `register(record)` takes the pool as `pool/moses-springer/main`, kind `pool`, with its polygon, water height and bed heights. A repeated name throws, so only one item may register this pool |
| `surface-swimming` | Uses those depths; this item supplies ladders, the ramp and the end of a slide ride |
| `job-lifeguard`, `sport-swimming-lanes` | Use the chairs, slide exit, lane lines and the pool sessions |
| `sport-pickleball`, `game-bingo`, `social-volunteering`, `social-neighbourhood-association`, `volunteers-and-community-groups` | Use `book` and the hall floor from April to August. The community room stays closed to them until evidence exists |
| `retirees-routines`, `municipal-and-parks-workers` | Read `sessions`, `anchors` and the cleared paths |
| `ice-skating`, `ice-resurfacers`, `sport-shinny-hockey` | Use the ice outline, goal positions and resurfacer door |
| `building-elevators` | Uses the two landings; until then `Room.elevators` works as in other buildings |
| `public-swimming-pools` | Owns shared pool rules and programmes for all city pools. This item owns the physical pool here |
| `tabletop-and-bar-games-equipment` | Places its two folding tables, cards and boards in the community room, which stays closed until evidence exists |
| `surface-parking-lots`, `multi-use-trails`, `playground-equipment` | Read the outlines and positions above. If they are installed, they draw those parts and this item does not |

### Changes to existing files

| File | Change | Milestone |
|---|---|---:|
| `tools/things/landmark-register/city.json`, `city.mjs` | The record changes below. `expand()` makes exactly one part for each record, and `policy()` gives every `leisure` record open ground at all hours, so both need an optional override if no other item has added one | 1 |
| `public/assets/things/landmark-register/` | Built again with `import.mjs`, never by hand. `city.test.mjs` compares it byte for byte with a new build | 1 |
| `city.test.mjs`, `register.test.mjs`, `operations.test.mjs` in `tools/things/landmark-register/` | New expected values for these two records only. Keep 247 places, 422 links and 416 unique links | 1 |
| `src/geo.ts` | Make the playable boundary a setting that the page can replace, if not already done | 1 |
| Users of that boundary: `src/physics.ts`, `src/paths.ts`, `src/encounters.ts`, `src/layout.ts`, `src/stalls.ts`, `src/rail-bed.ts`, `src/hud.ts`, `src/travel.ts`, and `sweep.ts` in `player-controller`, `service.ts` in `placement-data`, `index.ts` and `ground.ts` in `world-streaming` | Read the setting. `src/physics.ts` and `sweep.ts` use the centre and radius directly, not `insideWorld` | 1 |
| `src/height.ts` | Accept surveyed heights from the inspection page. Today it returns 0 more than 1,792 metres from the origin on either axis, and this site is about 2,480 metres east | 1 |
| `src/main.ts` | Only what the inspection page needs to reuse its start-up. The build finds `thing.ts` by itself, so the feature starts in every game and must do almost nothing while the player is far away | 1 |
| `src/things/sign-face-generator/owners.ts`, `fixtures.ts` | Add this item to the closed `Content` list and to its fixtures. An unlisted owner throws | 2 |
| `src/actions.ts`, `src/life.ts` | An optional `exitSpeed` and an optional check before a ride starts | 4 |
| `src/interiors.ts`, `src/layout.ts` | One building branch, a layout for the lobby and hall, and the asynchronous loader | 5 |
| `src/crowd.ts`, `src/connections.ts` | Optional `crowd.guests` and `offerDesk` hooks, shared with `personal-records` and `kitchener-community-centres` | 6 |

The register's two records for this place are now open ground with no building, staff or useful hours.

| Record | Change |
|---|---|
| `moses-springer-community-centre` | Add building way 143670515 as a part with 2 storeys. Set the postal code to N2J 4A8 and the entrance to (2467.09, −417.93). It was at (2475.27, −482.61), about 65 metres away. Add the wide weekly hours described under Phases and hours, a `staff` zone and a `receptionist` role. Its phase stays `operating` |
| `site-way-39945836` | Add weekly hours of 11:30 to 17:00 every day, a `lifeguard` role and the optional `parent` field naming the first record. Leave `commonRoute` out: it would close the pool whenever the centre is closed. Move its entrance from (2472.84, −366.97) in the tank to the gate on the fence. Change its address from Laurel Trail to 150 Lincoln Road |

Identifiers do not change, so saved games stay valid. `attach` throws unless the version is higher than the last one and the binding's roles and zones are in the record. The register calls listeners at once and hides their errors, so this item's listener only marks that something changed.

## Coverage

| Wishlist words | Where covered |
|---|---|
| "The community centre at 150 Lincoln Road" | All 55 bays, both floors where evidence allows, desk and entrance |
| "indoor pool" | Built as the outdoor pool it is, with tank, ramp, slides, deck and fence |
| "arena" | Hall, ice, boards, seats and closed service doors |
| "surrounding park" | Lots, drives, trail, loop, lawns, young trees and bridge approach |
| "fields" | Mown lawns. The city records no diamond, field or court |
| "serving the Lincoln Heights neighbourhood" | Residents who live near it are chosen first for sessions, swimming and seats |

Full coverage means the counts in check 25. Closed rooms are listed with their area and never counted as finished.

The site is outside the current map. `insideWorld` in `src/geo.ts` keeps the player within about 1,300 metres of (−21, 31), and the centre is about 2,500 metres east of that point. Milestone 1 therefore delivers an inspection page, `tools/things/moses-springer-community-centre/inspect.mjs`. It runs the game's own renderer, feature host, clock, doors and walker at the real coordinates, inside a circle of 260 metres around (2480, −430), which includes the playground, the bridge and the start of the drive. It must supply the complete world object that `createHost` takes, the surveyed ground, and the boundary setting. `kitchener-community-centres` plans a similar page, so share whichever ships first. How much of `src/main.ts` can be reused is not known. When the map reaches this cell, the same records load in the normal game and the page is kept only for testing.

## Art direction

The long white arena roof identifies the place from the trail, and the coils on a blue tower from the lots. It is an ordinary, often repaired city arena and must not look new or grand.

Block walls have joints, patches and darker paint near the ground. Roof caps have streaks. Slides have flanges, bolts, faded outer colour and glossy wet inner surfaces. The deck is broomed concrete with cut joints and drains. About 20 percent of surfaces look clean, 65 percent used and 15 percent worn, as in `landmark-interior-standard`.

Pool water is clear and pale at the ramp and darker toward the bay. After sunset the deck is lit only by its poles. Out of season, leaves gather at the edges.

The ice has scratches, snow at the boards after skating, and a wet shine after resurfacing. Boards carry puck marks and no real advertising. Seats are worn plain benches.

Signs are part of the object that carries them, with no floating labels. Use the city's published facility names in our own lettering, without the city logo. During the works, printed sheets point to the open side of the lobby. Room plates are 200 by 150 by 6 millimetres with centres at 1.50 metres.

The quality reference is the campus bench described in `design/specs/art-reference-set.md` and built by `tools/campus-bench.py`, for joints, wear and roughness. The planned `references.json` does not exist yet. For place accuracy, compare with Milestone 2's photographs. Until then, record the exterior as awaiting evidence.

Reduced detail must match full detail as check 22 states, with the same outline. If a pair fails, change detail farther away or improve the lower model. Do not hide the change with a fade.

## Milestones

```json
[
  {
    "title": "Correct the register and open the inspection page",
    "goal": "Give both records their real building, entrance, address, hours and roles, and deliver the dated phase and session table, inspection page, probe and record checker at the real coordinates."
  },
  {
    "title": "Build the community centre exterior",
    "goal": "Obtain dated ground photographs, then deliver all 55 wall bays, the roofs, equipment yard, main entrance, sign, collision and separate breakable parts on the surveyed outline."
  },
  {
    "title": "Build the lots, trail connections and park lawns",
    "goal": "Deliver the drives, two parking lots, four bicycle racks, planted bank, trail loop, bridge approach, mown lawns and 214 young trees on surveyed ground without gaps, and clear the winter paths."
  },
  {
    "title": "Build the outdoor pool and its two waterslides",
    "goal": "Deliver the tank, ramp, stairs, deck, fence, furniture, tower and two slides the probe can ride, in both the summer state and the closed state."
  },
  {
    "title": "Open the lobby and the arena hall",
    "goal": "Deliver the vestibule, desk, stair, elevator landings, corridor and arena hall with ice, boards and 200 seats, add loading with retries, and keep every unproven room closed and reported."
  },
  {
    "title": "Run bookings, swimming and the retrofit phases",
    "goal": "Fill the place with a clerk, lifeguards, skaters, swimmers and spectators on dated schedules, through the guest and desk hooks, with weather closures, payment, bookings and the three phases of 2026 and 2027."
  },
  {
    "title": "Finish detail, damage, loading and full coverage",
    "goal": "Prove invisible detail changes, lasting damage, safe loading and speed for the whole place, and verify every part listed under Coverage."
  }
]
```

## Acceptance checks

**What exists now.** None of these checks has been run, and none can pass today. The register, its tests, the game clock, `environment-state`, `economy`, `damage-model` and the capture harness exist. The centre, its ground, the inspection page, the probe, `crowd.guests`, `offerDesk`, swimming and skating do not. Each check names the milestone that delivers what it needs. The capture harness refuses positions outside `insideWorld`, so it cannot be used here yet.

**Shared setup.** Checks 2 to 24 use Milestone 1's inspection page on Ralph, in Chrome with Metal, at 1,280 by 720 with a 56 degree vertical field of view. Unless a check says otherwise, the time is Wednesday 13 January 2027 at 12:00 local time, the sky is `Clear` and the seed is 1. "Summer setup" means Wednesday 14 July 2027 at 14:00, `Clear`, 28 °C, seed 1. The building is locked at that hour, so hall and lobby checks use the "booked setup": 10 minutes into the first booked hour from 17:00 on 13 January 2027, as `sessions` reports it. If all five hours are unbooked, use the next weekday that has one and record it.

The page sets the date through the `game-clock` service, not by replacing `Date.now`. It sets the sky, temperature and storm with `replacePins` in `environment-state`, and removes them with `clearPins`.

Camera positions are (east, south) with eye height as game height, followed by yaw and pitch in radians. Yaw 0 looks north and −1.571 looks east. Positive pitch looks down. They come from outlines and survey heights only. If something blocks one, move along the same line of sight and record the new position.

**The probe.** Milestone 1 delivers `moses-probe` with `open()`, `inspect(part)`, `move(object, path)`, `clock(time)`, `skip(time)`, `weather(sky, temperature)`, `storm(on)`, `snow(metres)`, `frameRate(number)`, `detail(level)`, `hit(part, points)`, `repair(part)`, `fail(kind)`, `delay(ms)`, `release()` and `counters()`. Milestone 4 adds `ride(slide)`, which starts a ride for the player even though the ride is not yet offered, and reports the exit speed. An unknown argument throws. `hit` sends one contact through `applyBatch` with a new event name and the part's current revision, and refuses more than 200 points. `repair` runs a whole repair job at once. `snow` uses `correct` in `surface-weather-layer`. `fail` accepts `interior`, `power`, `stair` and `elevator`, and it and `delay` act only inside this item until `release()` ends them. Captures wait for the event `site-ready`, or `hall-ready` for hall views. The counters report triangles, draws and memory for this item alone, and the attendance.

1. **Milestone 1, records.** Run `node tools/things/moses-springer-community-centre/check.mjs records`. It must report 2 linked records, 20 outline corners, 55 bays, a building area within 1 m² of 3,267.3 m² and a pool area within 1 m² of 1,237.1 m². The main entrance must be within 0.10 metres of (2467.09, −417.93). The register tests must pass.
2. **Milestone 1, player view.** Use (2446, −411), eye −7.9, yaw −1.255, pitch −0.085. The surveyed ground must be continuous, and the marked entrance, 22.2 metres away, must be within 20 pixels of the picture's centre horizontally.
3. **Milestone 1, wide view.** Use (2430, −350), eye 12, yaw −0.667, pitch 0.146. The building, pool and fence outlines must all be drawn at their true height. `inspect` must report each corner within 0.10 metres of its source.
4. **Milestone 1, dates and edge case.** `status` must return phase `works` on 11 June 2027, `works-pool` on 12 June and 31 August, and `open` on 1 September, each at 12:00. On 13 September 2027 at 14:00 the pool must be closed with reason `season`. `inspect` with an unknown part must throw an error that names it.
5. **Milestone 2, player view.** Repeat the camera of check 2. The main entrance, its two leaves, wall joints, roof edge and sign must be visible, with no open gap or flicker. If ground photographs were obtained, each opening must be within 0.25 metres of its measured position. If not, `inspect` must mark every wall as inferred.
6. **Milestone 2, wide view.** Repeat the camera of check 3 at 12:00 and at 22:00 with `Rain`. The gable, west roof, white caps, south wing and equipment yard must be recognisable. `inspect` must give the arena roof edge at 0.0 and the ridge at +2.4, each within 0.25 metres.
7. **Milestone 2, service side and damage.** Use (2470, −492), eye −5.0, yaw −2.173, pitch −0.051, which is 17.5 metres from the wall. The angled north corner and arena gable must be visible. One tempered entrance pane must survive 19 points and break at 1 more, and its neighbour must stay. The probe's `move` must then carry a test body 0.5 metres through the gap, because the lobby behind is not built until Milestone 5. Give one block bay five hits of 200 points. Two leave it at 0 and the rest change nothing. It may lose its surface but must still block the player and hold the roof.
8. **Milestone 3, routes.** Walk from Lincoln Road at (2459.68, −241.02) to the main entrance, then across the bridge from (2409.6, −420.5) to (2394.8, −431.5), without jumping. No unplanned step may be over 13 millimetres. The bridge must be 18.3 metres long and 2 metres wide, each within 0.20 metres.
9. **Milestone 3, wide view.** Use (2400, −425), eye −7.0, yaw −1.406, pitch −0.033, looking toward the building about 91 metres away. Trail, creek edge, lawn, lot and building must join without floating edges or a sudden change of texture. `inspect` must report 214 young trees, 4 racks with 44 spaces, 2 lots and 0 sports fields.
10. **Milestone 3, winter edge case.** Set 9:00 with `clock`, a clear sky at −5 °C with `weather`, and 0.10 metres of settled snow with `snow`. Then `skip` to 17:00. Laurel Trail and the Lincoln Road walk must be cleared by this item's 16:00 clearing. The 212.8 metre loop (83.6 + 49.0 + 80.2) must stay covered. The snow pile must not block a drive.
11. **Milestone 4, player view.** With the summer setup, use (2495, −385), eye −3.6, yaw 2.206, pitch −0.008. This fixed camera is over the water, 23.6 metres from the slides. Both slides, the tower, lane lines, moving water and south terrace must be visible, and water must meet every wall without a gap.
12. **Milestone 4, wide view.** With the summer setup, use (2512, −398.5), eye −3.6, yaw 2.251, pitch −0.002, about 43.7 metres from the slides. Repeat at 12:00 on 13 January 2027. In winter the gate must be locked, both flumes chained, shades folded and the water at −5.90.
13. **Milestone 4, depths.** `inspect` must give summer depths of 0.914 metres at 10 metres from the east end, 1.35 metres at 34.8 metres, 1.80 metres at 48 metres and 2.40 metres in the middle of the bay, each within 0.02 metres. The ramp must reach the shallow bed with no step over 13 millimetres.
14. **Milestone 4, slides.** With the summer setup, use the probe's `ride` on each slide 10 times at 30 and at 60 frames per second. The rider must stay inside the flume, leave it over the bay, and end standing beside the bay ladder. The reported exit speed must never exceed 9.61 metres per second, and the two frame rates must agree within 0.1 metres per second. The ordinary ride prompt must not appear while `surface-swimming` is missing. Call the service's `ride` for a second person 5 seconds after the first. It must return `occupied`. As an edge case, call `storm(true)` during a ride. That ride must finish and the next must return `closed`. When `surface-swimming` is installed, repeat from the prompt. The rider must then enter the water with the exit speed.
15. **Milestone 5, lobby.** At 12:00 the entrance must not open from outside. Then, with the booked setup, walk through the main entrance to the desk front at (2471.78, −417.66), eye −7.25. The desk, stair and closed part of the lobby must be visible. The low desk section must be at most 865 millimetres high. Climb the 21 steps to the floor at −5.30, then return by elevator. Neither route may need a jump.
16. **Milestone 5, hall view.** With the booked setup, stand at (2491.15, −449.33), eye −3.6, yaw −1.707, pitch 0.121, 14.0 metres from the centre of the ice. Wait for `hall-ready`. Ice, boards, glass, lamps and the sloping roof must be visible. `inspect` must report ice of 56.0 by 26.0 metres, within 0.05 metres, and exactly 200 seats.
17. **Milestone 5, wide view and evidence.** With the booked setup, from the south end of the walkway at (2486.47, −422.52), eye −3.6, yaw −0.640, pitch 0.055, the ice must be visible to its far end. The aim point is the ice centre, 31.1 metres away. Then run `check.mjs evidence`. It must list the four hall change rooms, resurfacer room, community room and two pool change rooms as closed, report closed floor area by floor, and call no inferred part observed.
18. **Milestone 5, loading edge case.** With the booked setup, delay the interior by 10 seconds, approach the entrance and leave before it finishes. No room may appear afterwards, and this item's memory in `counters` must return to within 1 MiB of its earlier value, a chosen limit. Then call `fail('interior')`. The rest of the page must work, the inner doors must stay locked, and retries must come 5 seconds after the first failure and 30 seconds after each later one, within 0.1 seconds.
19. **Milestone 6, player view of an ice evening.** On 13 January 2027, find the first booked hour from 17:00 with `sessions`. Use `skip` to reach 10 minutes before it and watch from the position of check 16 for 80 minutes, in real time. `counters` must show 24 skaters arriving, staying for 50 minutes and leaving. At most 24 people from this item may be drawn, and none may appear or disappear in view. Every drawn person must be in `crowd.selected` through `crowd.guests` and have a numeric city ID. Then use `sessions` to find an unbooked hour with no booking beside it, up to 31 March 2027, and `skip` to its middle. The hall must be dark.
20. **Milestone 6, wide view of a summer day.** With the summer setup and the camera of check 12, attendance must be 120 and 4 lifeguards must be on duty. At 23 °C it must be 40 + 80 × (23 − 18) ÷ (28 − 18) = 80. At 17 °C it must be 40. At 16:30 entry must close, and visible people must walk out.
21. **Milestone 6, edge cases.** With the booked setup, stand 1.5 metres from the clerk at the desk. The desk choices must appear through `offerDesk`, and the clerk must explain that the pool is closed for the season. At 2.0 metres the desk choices must not appear. Call `book` for an ice hour that `sessions` lists as unbooked. It must return a number, and the same call again must return `busy`. With the hall in use, call `fail('stair')` and `fail('elevator')`. The hall must refuse new visitors, and people inside must be able to leave once either route is restored. On 14 July, call `storm(true)` at 14:10 and `storm(false)` at 14:20. The water must empty and stay closed until 14:50. With $10.00 in the purse, pay one admission. The purse must hold $5.00 and this item's account must rise by $5.00. With $4.00 the clerk must refuse and neither balance may change. Finally set 23:00, put one guest 10 metres away in clear view and climb the fence. The guest must stand at the player's landing height. That guest's trust must fall and a $25 fine must be recorded. Repeat from a fresh start with nobody within 13 metres. No fine may be issued.
22. **Milestone 7, detail.** From the cameras of checks 2, 3, 12 (summer) and 16 (booked setup), capture the normal selection and forced full detail with the same time and seed. For each outdoor camera, move back in 10 metre steps up to 100 metres, which gives 11 pairs. With the one hall pair, that is 3 × 11 + 1 = 34 pairs. No colour channel of any pixel may differ by more than 1 of 255.
23. **Milestone 7, budgets and speed.** None of these costs has been measured. Repeat the views of checks 12 (summer) and 16 (booked setup), warm up for 30 seconds, then measure for 60 seconds with people. Without people, this item may use at most 450,000 triangles and 200 draws in the deck view, and 280,000 and 120 in the hall. On Ralph the 95th percentile frame must be at most 20 ms and the longest 50 ms, with the whole page under 1,500 draws and 5,000,000 triangles. On the reference phone the limits are 35 ms, 70 ms, 1,200 draws and 4,000,000 triangles. This item's files must be at most 14 MB to download and 64 MB in memory.
24. **Milestone 7, damage and saving.** With the booked setup, break one board panel with 100 points. Then, with the summer setup, break one fence panel with 200 points and one flume section with 100. One point less must leave each standing. Save, reload, set the summer setup and return. `damage-model` must still report all three at 0, the slide must return `closed`, and a person must be able to pass through the fence gap. This item's own save must hold no broken parts. Call `repair` on each while the gap is empty, and look at the board panel with the booked setup. The original shape and collision must return with no duplicate parts.
25. **Milestone 7, full coverage.** Run `check.mjs coverage`. It must report 55 bays, 1 hall, 1 pool, 2 waterslides, 209.0 metres of fence, 2 lots, 4 racks, 214 young trees and 3 phases, and list each closed room. It must fail if one is removed from a test copy. When the map cell exists, repeat checks 2, 3, 12, 16 and 23 in the normal game with the capture harness. Until then, the report must say that this is unchecked.

## Out of scope

- The interiors of all closed rooms, until a dated source shows them after the works.
- Swimming, diving and drowning (`surface-swimming`) and general water rendering (`water-bodies-system`).
- Skating, hockey rules and the resurfacer machine (`ice-skating`, `sport-shinny-hockey`, `ice-resurfacers`).
- Lifeguard and clerk jobs for the player (`job-lifeguard` and the job items).
- Playground equipment, the mature woods, Laurel Creek and the rest of Laurel Trail.
- The apartment tower at 140 Lincoln Road, the Lincoln Road bus stop and the houses nearby.
- Programme registration by phone or website (`recreation-registration-site`).
- The map cell itself.
