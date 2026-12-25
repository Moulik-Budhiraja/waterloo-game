# Emmanuel United Church

## Summary

Emmanuel United Church stands at 22 Bridgeport Road West, on the northwest corner of Bridgeport Road and Dorset Street. This item replaces one plain brown block with the red brick church of 1905, the 1938 Emmanuel Hall behind it, the concrete block wing of 1963 and the low glass and panel link between them. The player can walk up the steps or the ramp, open the ochre doors, pass through the link and sit in the sanctuary with its panelled apse, organ and curved balcony. Fellowship Hall opens in a later milestone with its laminated wood arches and floor labyrinth. Rooms without evidence stay closed. The church lies across the present edge of the playable area, so the first milestone also moves that edge.

## References

All web pages and photographs were opened on 24 December 2026 unless a line says otherwise.

### Building and history

- **Photograph of the south front**, JFVoll, taken 25 July 2025, 6,000 by 3,376 pixels, licence CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Emmanuel_United_Church_-_Waterloo,_ON.jpg. This is the newest source and the main one for shape, colour and height. Its data gives a 24 mm equivalent lens and a camera position of 43.467371, −80.524660.
- **Historic Waterloo page and winter photograph of the Dorset Street side**: https://www.historicwaterloo.ca/buildings/22bridgeportroadwest. It gives 1905 for the church, 1938 for Emmanuel Hall facing Dorset Street and 1963 for the concrete block hall to the west.
- **Heritage story and photograph from the corner**, 6 August 2015: https://waterlooheritage.com/2015/08/06/stories-from-the-macgregoralbert-heritage-conservation-district-emmanuel-united-church/. It shows the older grey roof. The 2025 photograph replaces it for roof colour.
- **MacGregor/Albert heritage district plan**, Goldsmith Borgal & Co.: https://www.waterloo.ca/media/3o0pxs5e/macgregor-albert-heritage-district-plan.pdf. Section 1.7.5 calls the style Tudor Revival or Arts & Crafts. Policy 3.1.10 protects the church and says the 1963 hall is not one of its heritage attributes.
- **Church history page**: https://emmanueluc.ca/about/2020-our-story/. It describes a sanctuary "built in the round", original woodwork, stained glass, a pipe organ, wooden purlins, a wooden ceiling, a lift, ramps and a labyrinth in Fellowship Hall.

### Rooms and use

- **Church weddings page with interior photographs**: https://emmanueluc.ca/weddings/. The photographs show the apse, organ, pews, balcony post and Fellowship Hall. The page says the sanctuary holds up to 400 and Fellowship Hall 120 to 200.
- **Wedding venue listing**: https://www.weddingwire.ca/wedding-banquet-halls/emmanuel-united-church--e68373. It gives 250 people over two levels for the sanctuary, 200 or 120 for Fellowship Hall and 50 for the Hearth Room. The two sanctuary figures disagree. See the seat plan below.
- **Room rental form**: https://emmanueluc.ca/wp-content/uploads/2021/12/Room-Rental-Applicaton.pdf. It names the Sanctuary, Hearth Room, Fellowship Hall, Purple Room, Blue Room, Celery Room, Green Room, Tower Room, Large Kitchen and Hearth Kitchen.
- **Church home page**: https://emmanueluc.ca/. Sunday worship is at 10:00 from September to July. August services are joint services with other churches.
- **What to Expect page**: https://emmanueluc.ca/about/what-to-expect/. It confirms the 10:00 Sunday service.

### Map and project data

- **OpenStreetMap way 159676355**: https://www.openstreetmap.org/way/159676355, copyright OpenStreetMap contributors, ODbL.
- `public/assets/campus.json`, block 159676355: outline, height 8.64 m, ground at 3.5 m, three levels, wall `#a16e50`, roof `#5c5c5c`.
- `tools/things/landmark-register/city.json`, row `emmanuel-united-church`: host `way/159676355`, no entrances, no sourced hours. The compiled record under `public/assets/things/landmark-register/` is different. It has an inferred main entrance at (1381.06, 238.43), which is the wing's northwest corner, and inferred worship hours of 09:00 to 11:00 every Sunday of the year.
- `src/geo.ts`: `edgeRadius` and `insideWorld`.
- `public/assets/ground.bin`: ground heights on a 2 m grid.
- Dependency specs in `design/specs/`: `landmark-register`, `asset-pipeline`, `material-library`, `level-of-detail`, `landmark-interior-standard`. `places-of-worship.md` leaves this church to this item and supplies the pew sizes.

Two other churches share the name. The Peterborough and Hamilton sites are not sources. A web result links an organ opus number to an Emmanuel United Church without giving a town, so this spec does not use it.

## Player experience

The player walks east along Bridgeport Road and sees a tall slate-dark roof with a small green cupola over the maples. Closer up, the front is deep red brick on a pale rough stone base. A green timber gable stands over one very large pointed window. A stone in the low corner section reads 1905. A blue sign on the lawn gives the church's name.

Five yellow-edged steps lead up from the walk. On the left a long ramp with cream rails reaches the same doors. The doors are flat ochre panels set back between the old church and the pale 1963 wing. On a Sunday morning they are unlocked and there is light in the big window. No resident goes to church in the game today, so people climb the steps only after `worship-and-congregations` sends them. At other times the outside handle does not open them. A person inside can always leave.

Inside the link, a short stair and a lift rise to the sanctuary level. The player enters beside the platform, under a small pointed arch, and faces the pews. Behind the pulpit is a curved wall of dark oak with a lit cross and a painted half dome above. Gold organ pipes fill a tall arch to the right of it. The pews hold red hymn books. A curved balcony on iron-like brown posts wraps the back of the room. The player can sit in any free seat, climb to the balcony, read the hymn board and look through the clear parts of the windows to the street.

Nothing forces the player to be reverent. The player may walk in late, talk, sit through the service or leave. Other systems decide how people respond.

## Behaviour and numbers

### Local measurements

All plan positions use a local frame. Its origin is the church's southwest corner at map point (1404.43, 269.02). The value `a` runs east along the front and `b` runs north into the building, both in metres.

- x = 1404.43 + 0.9823a − 0.1870b
- z = 269.02 − 0.1870a − 0.9823b

A player looking straight at the south front has yaw 0.1881 radians. Heights are measured above the front lawn. The lawn datum is 4.02 m in game height, which is the value of `public/assets/ground.bin` at the foot of the front steps (1407.60, 274.42). It is not the block's `base` of 3.5 m, which would put the step foot 0.52 m underground.

The site falls to the north. The same grid gives 4.35 m at the church's southwest corner, 3.84 m at its southeast corner, 4.39 m at the wing's southwest corner, 2.73 m at the church's northeast corner, 2.31 m at the hall's northeast corner and 2.32 m at the wing's northeast corner. The builder must read the ground along every wall with `plan.terrain.at(x, z)` and extend the base down to it, which is up to 1.71 m below the datum. `supportY` in `placement-data` takes a placement row, not a coordinate, so it does not answer this question.

The mapped outline divides into four parts:

| Part | a range | b range | Size | Area |
|---|---|---|---|---:|
| 1905 church | 0 to 17.43 | 0 to 21.38 | 17.43 × 21.38 m | 372.7 m² |
| 1963 wing | −17.24 to −4.36 | −2.16 to 34.42 | 12.88 × 36.58 m | 471.1 m² |
| Link | −4.36 to 0 | 4.62 to 21.38 | 4.36 × 16.76 m | 73.1 m² |
| 1938 hall | −4.61 to 15.11 | 21.38 to 30.74 | 19.72 × 9.36 m | 184.6 m² |

The parts add to 1,101.5 m². The outline encloses 1,097.2 m², a difference of 0.4 percent caused by treating slightly skewed corners as square. Use the mapped corners for the walls and this table for naming.

The map does not label these parts. Matching the outline to the photographs is this spec's work. The open notch at a −4.36 to 0 fits the recessed doorway in the 2025 photograph, and the 9.36 m set-back piece on Dorset Street fits the two-storey hall in the winter photograph.

### Heights from the photograph

No plan or height survey was found. The heights below were worked out from the 2025 photograph with a simple camera model. The lens gives a focal length of 6,000 × 24 / 36 = 4,000 pixels. Leaning vertical edges give an upward tilt of 10.3 degrees. The two front corners are 38.9 degrees apart, which places the camera near (1409, 290), about 6 m from the position stored in the photograph.

As a cross-check, about 110 brick courses were counted at the southwest corner over a computed 7.12 m. That is 7.12 / 110 = 0.065 m a course, close to the material library's 0.067 m.

| Feature | Height above lawn |
|---|---:|
| Top of stone base, southwest corner | 2.5 m |
| Top of stone base, southeast section | 1.4 m |
| Top of brick under the main eave | 9.6 m |
| Main eave edge | 10.1 m |
| Front gable peak | 13.4 m |
| Bottom and top of the large south window | 3.7 and 9.1 m |
| Sill of the small upper windows | 7.1 m |
| Shoulder of the southeast parapet | 5.1 m |
| Link roof edge | 5.2 m |
| Link floor | 1.6 m |
| Foot and tip of the cupola | 18.5 and 21.4 m |

Treat every value as derived, with a limit of ±1.0 m. If a survey or laser height appears, it wins. Change the model when a value differs by more than 0.25 m, which is the interior standard's limit for a fitted photograph.

### South front

Sideways positions come from the same camera model and carry a limit of ±0.5 m.

- The main brick wall runs from a = 0 to 4.7 at b = 0.4. The gable bay projects to b = 0 from a = 4.7 to 9.9. The 0.4 m projection is chosen because the photograph shows a shallow brick return but not its depth.
- The large pointed window is 3.0 m wide, centred at a = 7.2. From the bottom it has lancets, a green band with white quatrefoils and a clear upper field. The gable peak is at a = 7.5.
- Two windows sit one above the other at a = 1.8 and again at a = 3.35. The upper ones are pointed. The lower ones are rectangular with rough stone lintels and dark sills.
- The southeast section runs from a = 10.5 to 17.43. It has a stone-capped parapet that slopes down to the east, tall white-framed pointed windows with irregular coloured leading at a = 13.9 and 15.3, and the 1905 stone at the lower right.
- The main roof is a steep four-sided hip that rises to the cupola at a = 8.2, b = 10.7. The roof has dark blue-grey metal tiles and small snow guards near the eave.
- The cupola is a white louvred drum with eight sides under a green flared cone. It is about 1.3 m wide.

### East front and hall

From south to north, the Dorset Street side has a many-sided corner bay with its own small hip roof and a green door, a gable with a second large pointed window, one strip of paired windows and a square bay with a pointed window over a round-arched stone doorway. The 1938 hall follows. It has a stone ground floor, a brick upper floor, three sash windows on each floor, a stepped parapet and a tall brick chimney at the north end.

The photographs show the order but no fitted sizes. Place the gable centre at b = 10.7, the corner bay from b = 0.5 to 4.5 and the arched bay from b = 16.5 to 21.38. These positions are inferred and are chosen to centre the gable under the cupola. The hall eave is 7.2 m above the lawn, chosen as two floors of 3.6 m, and its chimney rises 2.5 m higher, chosen from its proportion in the winter photograph.

The green corner door, arched doorway, hall doors and rear doors stay locked. They are visible and breakable. They do not lead to an invented room.

### 1963 wing and link

The wing is pale painted concrete block with a low gable roof, a high band of windows and some reddish wood panels. Use an eave of 4.4 m and a ridge of 7.6 m. Both are chosen so that the arches in the Fellowship Hall photograph fit across the 12.88 m width, and both need a new photograph.

The link has cream vertical panels, a dark roof edge and a pair of flat ochre doors from a = −3.9 to −1.9 at b = 4.62. A window about 0.75 m wide stands to the right. The visible right leaf is about 1.0 m wide. The right leaf, from a = −2.9 to −1.9, is the working door. The left leaf is fixed and locked. This is chosen because one 1.0 m leaf matches a door stock the game already has.

### Steps and ramp

- The front steps are centred at a = 2.1 with their foot at b = −5.9. They are 2.4 m wide with five rises. Use 5 × 0.15 = 0.75 m and treads of 0.30 m. The five yellow edges are observed. The sizes are chosen as normal outdoor steps.
- A paved terrace at 0.75 m covers a = 0 to 3.3 and b = −4.4 to 0. Six more rises of 0.85 / 6 = 0.142 m go west from its edge at a = 0, between b = −3.3 and −0.9, with five treads of 0.30 m that end at a = −1.5. They reach the door landing at 1.6 m. The landing covers a = −6.2 to −1.5 from b = −3.30 to the wing face at b = −2.16, and continues north through the notch to the doors at b = 4.62. These extents are chosen.
- A ramp is visible on the west side of the doors, but its full path is not. Use the interior standard's 6 percent limit. The longest ramp needed from the lawn datum is 1.6 / 0.06 = 26.67 m, or three runs of 8.89 m, each 1.10 m wide. The ground at the ramp foot is about 4.25 m, or 0.23 m above the datum, so the real rise is about 1.37 m and the slope is 1.37 / 26.67 = 5.1 percent.
- The runs lie in front of the wing from a = −15.1 to −6.2. The first is the southern lane, starts at the west end and goes east. The second is the middle lane and goes west. The third is the northern lane and goes east to the door landing. The turning landings are 1.5 m long, at a = −6.2 to −4.7 between the first two lanes and at a = −16.6 to −15.1 between the last two.
- Three lanes with two 0.075 m gaps need 3.45 m, from b = −2.20 to −5.65. The mapped tree at (1400, 276) has local position (−5.66, −6.03), so its centre is 0.38 m outside the ramp. `trunkRadius` in `src/canopy.ts` gives 0.326 × 0.668 = 0.218 m, so 0.16 m stays clear. Its crown hangs over the ramp.
- The `approach` path already in `campus.json` from (1394.18, 273.17) to (1395.09, 278.23) is local (−10.84, −2.16) to (−10.90, −7.30). It cuts straight across all three ramp lanes to a blank wall, so it cannot be the ramp's approach. Remove it, and add a 1.5 m link from the ramp foot at a = −15.1, b = −5.1 west and south to the Bridgeport sidewalk, whose centre is near b = −8.1. A new 2.4 m path joins the steps to the same sidewalk.
- `tools/city-access.mjs` generates that `approach` row, and `tools/surfaces.mjs` paints it into the map surfaces. Change it in those tools and rebuild. Deleting only the row in the exported file would leave its painted surface.

### Which way the sanctuary faces

No source gives a floor plan. This spec puts the platform on the west wall for three reasons:

- An interior photograph shows three stained windows left of the apse, on the same wall. West of the church, the open notch gives daylight at b = 0 to 4.62. The north wall is fully covered by the 1938 hall.
- The wall to the right of the organ is blank in another photograph. A north wall behind the hall would be blank.
- The 2025 photograph shows a tall brick piece that projects west above the link roof. It fits an apse or organ chamber.

This is a reasoned inference, not a fact. Milestone 3 begins with a fresh search for a plan or a photograph that shows the platform and a known exterior window together. If one is found, turn the whole seat plan to match and update the checks before modelling.

### Sanctuary plan

The sanctuary floor is 2.7 m above the lawn. It is chosen so that the lower window sills at 3.7 m sit 1.0 m above the floor, as they appear beside standing people. From the 1.6 m link floor the rise is 1.1 m. Use seven rises of 0.157 m beside a lift. The church's history proves a lift exists, but its position at a = −3.7, b = 9.0 is inferred.

| Feature | Position | Status |
|---|---|---|
| Room | a 0.4 to 17.0, b 0.5 to 20.9 | derived from outline |
| Three stained windows | west wall, b = 1.2, 2.7 and 4.2 | seen, position inferred |
| Panelled apse, 4.2 m wide | b 5.9 to 10.1, back to a = −1.5 | seen, size inferred |
| Two small pointed arches and door | b 10.4 to 12.2 | seen, size inferred |
| Organ arch, 4.5 m wide | b 12.6 to 17.1 | seen, size inferred |
| Platform | to a = 3.4, two levels at 0.15 and 0.75 m | seen, size inferred |
| Southeast corner room | a 10.5 to 17.0, b 0.5 to 3.4 | inferred, closed |

The link door to the sanctuary is at a = 0, b = 11.3. It is 1.0 m clear, chosen above the standard's 0.85 m minimum.

**Pews.** Use the worship spec's 0.914 m row pitch and 0.508 m seat width. Rows begin at a = 5.2. Ten rows end at 5.2 + 9 × 0.914 = 13.43 m. Across the room there is a 1.10 m side aisle, a south bank of 8 seats, a 1.524 m aisle, a centre bank of 13 seats, another 1.524 m aisle, a north bank of 8 seats and a 1.10 m side aisle. The width is 2.2 + 3.048 + 29 × 0.508 = 19.98 m, which fits the 20.4 m room.

The corner room removes the south bank from rows 7 to 10. A balcony stair removes 2 seats a row from the north bank in the same rows. The floor therefore seats 10 × 13 + 6 × 8 + 6 × 8 + 4 × 6 = 250.

**Balcony.** Its floor is 3.1 m above the sanctuary floor, or 5.8 m above the lawn. That puts the upper window sills 1.3 m above it. It covers a = 12.0 to 17.0 along the back, with 2.0 m returns along both side walls that end at a = 9.5. The post, curved front beam and one side return are visible in photographs. The other return is inferred. Three rows of 30 seats give 90. The front guard is 1.07 m high.

The total is 250 + 90 = 340 seats. This lies between the listing's 250 and the church's 400. Neither source counts fixed seats, so do not add pews only to reach 400.

Each balcony stair has 18 rises of 3.1 / 18 = 0.172 m and is 1.0 m wide. The north one is open to the player. The south one is inside the closed corner room. If a source confirms it, open both.

### Fellowship Hall and closed rooms

Fellowship Hall fills a = −17.0 to −4.6 and b = 6.0 to 28.0 inside the wing. The 22 m length is chosen to leave space for the front rooms and the large kitchen. It has dark laminated arches at 4.4 m centres, a wood ceiling, hanging strip lights, cream walls, stacked chairs, a serving hatch and a pale tile floor. White labyrinth rings and older dark game lines cover the floor. The labyrinth is 10 m across, chosen to fit the 12.4 m room with 1.2 m at each side, and is centred at a = −10.8, b = 17.0. Its floor is level with the link floor, 1.6 m above the lawn datum. This is chosen so that the link needs no second stair, and it leaves 2.8 m to the eave and 6.0 m to the ridge.

The doors from the link are a wooden pair. Place them at a = −4.6, b = 12.0, inferred. Use the listing's 200 as the standing or row-seat limit and 120 as the table-seat limit.

The Hearth, Bamboo, Purple, Blue, Celery, Green and Tower Rooms, both kitchens, offices, washrooms and the basement keep closed doors. The names are real, but their places are not known. They must appear in the plan report as unknown areas. Do not put a room name on a door until a source places it.

### Hours and access

- The Sunday service starts at 10:00 from September to July. Its end is 11:00, chosen because the register already assumes worship ends then.
- Doors unlock at 09:30 and lock at 11:45. These follow the worship spec's 30 minutes before and 45 minutes after.
- August has no service here because the page does not say which church hosts each joint service. The doors stay locked.
- Fellowship Hall is open to the public from the end of the service at 11:00 until 11:45. This is chosen as a coffee period.
- The register today opens this church at 09:00 and closes it at 11:00 on every Sunday, August included, and sends visitors to the wing's northwest corner. Milestone 4 replaces both. The entrance becomes the centre of the working ochre leaf at a = −2.4, b = 4.62, which is (1401.21, 264.93). The week becomes Sunday minutes 570 to 705.
- The register's `season` field holds one weekday in one absolute date range, so it cannot say "September to July every year". Close August through `exceptions`, one empty list for each August Sunday. For 2026 these are 2, 9, 16, 23 and 30 August, and for 2027 they are 1, 8, 15, 22 and 29 August. Generate the dates for every year from 2026 to 2036, a range chosen to exceed normal play. In later years the service rule below still closes August.
- Rental events, weddings and office hours are not automatic. Web summaries gave two different sets of office hours and neither page could be opened.
- Leaving is always allowed. No caretaker behaviour exists today, so at 11:45 nobody asks people to leave until `worship-and-congregations` adds it. The church does not trap, push or teleport anyone.

### Breaking, light and sound

Brick, stone, roof, window, door, pew, rail and organ parts are separate. Wall bays are no wider than the standard's 2.4384 m. Every window pane group can break alone. A hole changes sight, sound, collision and routes in one revision.

At night, warm room light appears in windows only when the room is occupied or in use. The lit apse cross is a lamp behind glass, not a glowing texture. Speech in the sanctuary uses the room volume from the plan. Organ music needs an audio source from another item. Until it exists, the organ is silent.

### Cost limits

| Set | Full | Middle | Distant |
|---|---:|---:|---:|
| Exterior triangles | 96,000 | 24,000 | 6,000 |
| Exterior draws | 24 | 12 | 6 |
| Interior triangles | 160,000 | 40,000 | 10,000 |
| Interior draws | 64 | 24 | 8 |

These match the worship spec's limits for one site. Full exterior and interior together need at most 256,000 triangles and 88 draws. The church may use one set of three 2,048-pixel maps for windows, the painted dome and signs. That is 16.777296 MB compressed or 67.108860 MB uncompressed. Until compressed loading is installed, use 1,024-pixel maps, which take a quarter of the uncompressed size, 16.777215 MB. Ordinary brick, wood and glass use the shared library.

All these limits are chosen. None has been drawn or timed. The builder must measure the exterior in Milestone 2 and the interior in Milestone 3 before treating them as met.

Start loading the interior at 74 m and have it ready by 60 m, as the interior standard says. `Interiors.scan` normally reaches only 42 m on a desktop and 32 m on a phone. It uses 74 and 60 m only for buildings in its glazed list, so this church must join that list. If the interior is late, the door stays closed.

## States and edge cases

- **World edge:** today 10 of the block's 12 corners are outside `insideWorld`. The largest shortfall at the building is 31.2 m, at its northeast church corner. Until the edge moves, show the church only in a review scene and leave the old block in the game.
- **Exterior ready, interior missing:** use the full exterior with locked doors. Never open into an empty shell.
- **Failed model load:** keep block 159676355, with its drawing and collision. Retry after 10 s, as the interior standard says. `src/things/feature-modules/index.ts` treats a rejected `setup` as a failed startup of every feature and the map. So `setup` must return at once, start the load afterwards and catch every load and parse error itself. An exception thrown from `update` releases this feature and everything that depends on it, so `update` must not throw either.
- **Replacing the block:** its drawing, walls and rigid body go together in one step. If any part fails, all three return.
- **Page unload:** the block belongs to a streamed map page. `LocalScene.attach` in `src/things/world-streaming/local.ts` adds it again each time its page returns. The hidden state must be a rule that `attach` reads, not a one-time removal.
- **Service while the player is inside:** the player may stay. The door rule changes only entry from outside.
- **Door blocked at closing time:** the door waits, following `door-handling`. It never closes through a body.
- **Clock jumps:** calculate door and service state from the current time. Do not replay missed bells, crowds or closings.
- **Daylight saving:** service times are local clock times in the `America/Toronto` zone.
- **Seat conflict:** the game has no shared seat claim today. The player's seat is `life.seat`, held in memory, and residents use their own list in `crowd.seats`. This item supplies `claim(seat, actor)`, which refuses a seat already held and returns a release function. Claims are never saved. If a pew breaks, release its seats before removing its collision.
- **Lift stopped or broken:** the player can use the stairs. The lift edge has a gate registered through `navigation` `registerGate`, so residents get no route through it until it works again.
- **Snow and rain:** weather lies on the roof, steps and ramp. The recessed landing under the link roof stays drier.
- **Tree overlap:** keep all mapped trees. The trunk at (1400, 276) has a radius of 0.218 m now. If a tree update makes it wider than 0.35 m, shift the ramp lanes, not the tree.
- **Repeated visits:** a broken pane or forced door returns in the same state after unload and reload, through `damage-model` and `exterior-door-family`. A moved chair keeps its place only if `physics-and-ragdoll` saves it as one of its objects. Otherwise it returns to its stack.
- **New evidence:** a new plan creates a new revision. It waits until the player is outside.

## Interfaces

### Files

- Code: `src/things/emmanuel-united-church/`.
- Blender sources, recipes, source notes and `interior/plan.json`: `tools/things/emmanuel-united-church/`.
- Exports: `public/assets/things/emmanuel-united-church/`.

### Services used

- `landmark-register`: read `get('emmanuel-united-church')`, `access(id, portal, actor, t, direction)`, `approaches(id, service, t)` and `zoneAt(handle, id, level, x, z)`, whose handle comes from the asynchronous `near(rect)`. Submit the link entrance and Sunday hours as sourced register data. Runtime `change` accepts only `phase`, `close` and `clear`, so it cannot add them. `policy()` in `tools/things/landmark-register/city.mjs` fixes church hours at 09:00 to 11:00 and always writes empty `exceptions`. Extend it to read sourced hours and exceptions from the `city.json` row, rebuild the compiled file and update the register's city tests. The worship spec's Milestone 1 plans the same change. Use it if it has landed.
- `game-clock`: `registerSchedule('emmanuel-united-church', id, rules)` supplies the gathering, service and after times. The register has no such states.
- `asset-pipeline`: build models `church`, `hall`, `wing`, `site` and `interior`. Import `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor` and `costFor`.
- `material-library`: `registerFinish` for red brick, pale rough stone, painted block and dark oak, then `bind`. There is no stone family, so rough stone uses the concrete family with its own finish. Metal roof tiles use metals. Coloured glass uses glass with an artwork map.
- `level-of-detail`: `registerPart` for each part and `registerOpening` for doors and clear glass. Every part needs a level 0, and each reduced level needs its own `proof(view, part)` function. The service uses a level only when its proof passes for every view.
- `landmark-interior-standard`: plan format, room loading, evidence status and seat fixtures. Its code does not exist yet. If it has not landed when Milestone 3 starts, this item builds the sanctuary as a `Room` through the existing `Interiors` loader, keeps `interior/plan.json` in the standard's format and does the plan coverage count in its own build tool. `Interiors.load` is synchronous, so the model file must be fetched and parsed before the room is offered. Do not list this standard or `places-of-worship` in the feature's `requires`, because a missing requirement stops the whole game from starting.
- `exterior-door-family` and `door-handling`: door bodies and use. Use the 1.0 m `service` stock for the ochre door. It has a door operator, so `schedule(key, locked)` locks and unlocks it, a person inside can always open it, and it locks again when it shuts. `schedule` does nothing and reports nothing when the door is not loaded, so apply the current state again each time the door loads. Do not use house door stock. It has no operator, `schedule` is ignored, and one exit after closing would leave it unlocked. The `authorize(actor, side)` callback in the door's cut only decides who may turn the lock by hand, so refuse it to the player from outside. The `authorize` method on `door-handling` itself is one global WatCard policy. Do not replace it. The fixed stock has no pointed or round-arched leaf. Locked historic doors are parts of the church model until the family adds that stock.
- `sign-face-generator`: its `owners.ts` is a closed list with no owner for a church name, so it cannot make the lawn sign or 1905 stone today. Use authored text in the item's own map unless the worship spec's Milestone 3 has added that owner.
- `damage-model`: `registerManifest(inventory, placements)` when the parts load, and `applyBatch` for breaks. It saves broken parts itself.
- `navigation`: `registerNetwork(owner, batch)` for the steps, ramp and rooms, and `registerGate(owner, id, read, hooks)` for the door and lift.
- `night-light-rendering`: `register('emmanuel-united-church')` returns a handle whose `replace` and `patch` set the room lamps.
- `performance-budget`: `registerCost('emmanuel-united-church', descriptor)`. Without it, the tool lists this item as unregistered.
- The lift: `building-elevators` has no spec or code yet. Milestone 3 uses the existing `Room.elevators`, which moves the rider to the other level in one step. There is no moving car, so nobody can be between levels. Milestone 3 adds an out-of-service state that `Interiors.liftAt` and the navigation gate both read.
- `placement-data` and `save-state` keep their usual roles. This item stores no separate clock or save.

### Service supplied

None of this exists today. `status` and `subscribe` arrive in Milestone 1, and the other calls in Milestone 4. All but `claim` are read-only:

- `seats()` returns stable seat IDs, positions, facing and level.
- `claim(seat, actor)` holds one free seat and returns a release function, or nothing if the seat is held or broken. An unknown seat ID throws an error.
- `routes(entrance)` returns outside, link, lift, sanctuary and balcony points. An unknown entrance throws an error.
- `service(at)` returns `closed`, `gathering`, `service` or `after`, with the next change time. On a service Sunday, `gathering` runs from 09:30 to 10:00, `service` to 11:00 and `after` to 11:45. All other times, and all of August, are `closed`.
- `status()` returns exterior and interior revisions.
- `subscribe(listener)` reports a committed change once. Listeners run after the commit has finished, each inside its own error guard, so a failing listener does not stop the others. A listener must not do slow work in the call.

`worship-and-congregations` uses the seats, routes and service states. It owns the minister, choir, congregation and what happens in a service.

### Keep, replace and delete

- **Keep:** mapped trees, sidewalks (but not the `approach` path that crosses the ramp), bus stop, both streets, the parking lot to the north and the freestanding roof to the west. Their link to the church is not proved.
- **Replace:** only generic block 159676355. `src/buildings.ts` draws it from `plan.sceneBlocks` and also draws its distant skyline form. `physics.walls` holds its collision. The rigid-body copy is in `physics-and-ragdoll`. `src/aerial.ts` draws the block again during fast travel, `src/hud.ts` draws it on the map and `audio-system/geometry.ts` traces sound against it. No code or test names this block by its ID, but the landmark register's data does.
- **Add:** a hook that hides one block's drawing, walls and rigid body together, with the block ID as an input. It has four parts. `LocalScene.attach` must skip the block's walls and scene drawing while it is hidden, and do so again after each page reload. `LocalScene.query`, which builds temporary walls for landing searches, must skip it too. The aerial and skyline views must draw the new shell instead. The rigid copy needs no separate step for the walls, because `src/things/physics-and-ragdoll/world.ts` builds it from the lines in `physics.walls`. `replaceWorld(id)` masks one wall segment, not a block, and throws an error if that segment is already masked, so do not pass it the block ID. Keep the block in `plan.blocks`, so that the map, register and the landing rule in `src/travel.ts` still know its footprint. Sound rays then use the old outline until this item supplies its own shape. The worship spec plans the same hook for First Baptist. Use that hook if it arrives first.
- **Delete:** nothing before the replacement passes its rollback check. The entry in `campus.json` stays because the map, register and navigation still refer to it.

### World edge change

Add one smooth extension to `edgeRadius` in `src/geo.ts`. With angle θ = atan2(z − 30.51, x + 21.24) in radians, add this many metres:

46 × smooth(0.100, 0.136, θ) × (1 − smooth(0.172, 0.200, θ))

The full 46 m covers the church, whose corners lie between 0.1423 and 0.1713 radians. The Dorset sidewalk point (1430.5, 268.5) is 38.4 m outside now and would be 46 − 38.4 = 7.6 m inside. The point (1424.5, 232) would be 46 − 42.1 = 3.9 m inside. The 46 m is chosen as the smallest whole number that leaves at least 3.5 m at both points.

The largest radius on the new curve is 1,485.4 m, below the 1,520 m limit in `tests/area.test.mjs`.

The present function returns early in this direction, so the new term must be added before that return. Direct callers of `edgeRadius` are `src/hud.ts`, `src/physics.ts`, `src/things/player-controller/sweep.ts` and `tools/city-region.mjs`. The last one names its output from `RADIUS` and `PARK_REACH`, which do not change, so rebuild its region file or change its key. Land tiles `5_0` and `5_1` already cover the site.

`src/hud.ts` draws the map outline with one point every 1/512 of a circle, about 17.5 m, except on two short curves where it uses eighths of a step. The new bump spans steps 8.1 to 16.3, so add steps 8 to 17 to the fine range.

`insideWorld` calls `edgeRadius` and has many more users. In the running game they are `encounters`, `hud`, `layout`, `park-choice`, `park-gym`, `park-stadium`, `paths`, `rail-bed`, `stalls` and `travel` in `src/`, `placement-data/service.ts`, and `ground.ts` and `index.ts` in `world-streaming`. Many map build tools also use it, so a rebuild may add rows near the new edge. Compare the rebuilt map data with the old data, and accept only changed rows that lie between angles 0.100 and 0.200. Tests that use the edge include `area`, `city-perimeter`, `city`, `city-survey`, `garage-links`, `travel` and `streets` in `tests/`, and `src/things/player-controller/ownership.test.mjs`.

The new area also contains corners of blocks 216497208, 216497209, 239753948, 239780409, 239780410 and 239780412. They stay as they are, but the player can now reach more of their sides, so their collision must be checked.

## Coverage

This item covers one real place:

- The complete outside of the 1905 church, 1938 hall, 1963 wing and link.
- The front steps, ramp, terrace, lawn sign, two lawn benches, planting beds and rails.
- Four visible entrance groups: link, Dorset corner door, arched Dorset doorway and hall or rear doors. Only the link opens.
- Four public spaces: link, sanctuary, balcony and Fellowship Hall.
- Ten rooms named on the rental form. Sanctuary and Fellowship Hall are built. The other eight stay closed and are listed as unknown. The Bamboo Room is named only by the church history and makes nine closed named rooms.
- 340 pew seats and up to 200 places in Fellowship Hall.
- The weekly Sunday service and the August break.

Coverage is finished when the old block has gone, all sides are modelled, every opening in the photographs has a part and the plan report accounts for at least 99.5 percent of each floor as built or unknown.

## Art direction

The church should look cared for but old. Its strongest contrast is red brick against pale stone and green paint.

Starting colours are chosen by eye from the 2025 photograph, which was taken in warm evening light. Correct them against a neutral daylight photograph:

| Surface | Start colour |
|---|---|
| Main brick | `#8f4030` |
| Darker brick bands and arches | `#743126` |
| Rough stone | `#aaa9a5` |
| Trim | `#1f5a48` |
| Roof tiles | `#343b46` |
| Ochre doors | `#a57a32` |
| Lawn sign | `#125f96` |

- Corners have alternating dark brick ends. Pointed openings have two rings of arch brick.
- The timber gable has peeling green paint over grey wood, with red rough panels in cusped openings. Wear is heavy here and light on the new roof.
- Rough stone blocks have uneven faces and straight mortar joints. Their real relief must show at the silhouette in near views.
- Most south windows are pale leaded glass with blue borders. They are not saturated picture windows. The southeast section has irregular leading in dark, red, amber and green glass.
- The three sanctuary windows show coloured figure scenes. Redraw them from clear photographs. If no clear photograph is found, use faithful colour areas and leave the figures out of the released version.
- The apse has quarter-sawn oak panels, cusped tracery and a painted half dome with pink and cream fields, green leaves and round emblems between brown ribs.
- Pews are honey-brown oak with pierced ends, book racks and small cup holders. The platform and aisles have worn green carpet. Other floor areas are warm wood.
- Fellowship Hall is plain, bright and practical. It must not borrow Gothic trim.

The lawn sign reads "EMMANUEL UNITED CHURCH" with "The United Church of Canada" below. The denomination's crest needs permission. Without it, use a plain pointed oval in the same place. A rainbow flag hangs inside near the apse in several photographs and is part of the room.

The Commons photograph may guide the model. Do not copy its pixels into a texture unless the game's credits follow its attribution and share-alike licence. Do not copy the church's wedding photographs, or model the people in them.

## Milestones

```json
[
  {
    "title": "Place the church shell and open the world edge",
    "goal": "Extend the playable edge around the corner, hide block 159676355 safely and replace it with separate church, hall, wing and link shells at the measured sizes with matching collision. Add the test-mode capture adapter that the checks use."
  },
  {
    "title": "Finish the exterior, steps, ramp and grounds",
    "goal": "Build the brick, stone, windows, gables, cupola, doors, signs and grounds as breakable parts, with a walkable stair and ramp and three matching detail levels."
  },
  {
    "title": "Open the link and sanctuary",
    "goal": "Confirm the platform direction, then deliver the working entrance, lift, sanctuary, balcony, 340 seats, windows, organ and complete room loading."
  },
  {
    "title": "Add Sunday access, evening light and seat services",
    "goal": "Correct the register's entrance, hours and August closures, then connect service times, door access, room lights, seat and route calls, save restoration and safe behaviour across clock changes and closing time."
  },
  {
    "title": "Open Fellowship Hall and finish all coverage",
    "goal": "Deliver Fellowship Hall and its labyrinth, account for every closed room, complete all four sides and pass the final damage, detail and performance checks."
  }
]
```

## Acceptance checks

No check below has been run. Positions and expected numbers were worked out from map data, code and the photograph.

Use a 960 by 540 pixel view, pixel ratio 1, `Clear` sky, zero wind, no traffic and no residents unless a check says otherwise. The usual time is 2026-10-04 at 14:00, a Sunday. Its harness field is `when: "2026-10-04T14:00:00-04:00"`, with `seed: 17`. Positions are metres east and south. Positive pitch looks down. The harness rejects player poses outside `insideWorld`, so these poses work only after the edge change in Milestone 1. Fixed cameras may stand outside the edge. Their `at` value is x, game height, z.

The harness has no field for wind, traffic or residents, and `when` accepts whole minutes only. Milestone 1 therefore adds a capture adapter through `registerCapture('emmanuel-united-church', adapter)`, available only in test mode. Its fixture values set wind to zero, remove traffic and residents, and hold or fail the exterior load. Milestone 3 adds holding the interior file, stopping the lift and placing the player indoors. Milestone 4 adds a room-use switch and `clock.step` to an exact second. For an indoor pose the case starts the player at check 5's outdoor pose. The adapter then loads the room, enters it and moves the player to the stated indoor point. The harness replaces the browser timers, so anything measured in milliseconds must run outside it.

1. **Milestone 1, player view.** Stand at (1409, 290), yaw −0.224, pitch −0.18. This is the grass strip between the south kerb and sidewalk of Bridgeport Road. Compare with the 2025 photograph. The church corners must be at a = 0 and 17.43 within 0.10 m of the map. The front gable peak must be 13.4 m, the cupola tip 21.4 m and the main eave 10.1 m above the lawn, each within 0.10 m of these model values.
2. **Milestone 1, wide view.** Keep the player at check 1's pose. Use a fixed camera at (1417.06, 30.0, 303.26), which is local a = 6, b = −36 and 26.0 m above the lawn datum, yaw 0.25, pitch 0.33. The pale wing, recessed link and red church must appear from left to right, with the cupola above the church. The camera is raised because street trees at (1372, 286), (1380, 284) and (1400, 276) cover the building from the sidewalk to the southwest. The crown at (1400, 276) may cover the foot of the wing's southeast corner. No part of the old block, whose flat top was at 3.5 + 8.64 = 12.14 m, may show. At all 12 outside corners the wall must reach `plan.terrain.at` with a gap of at most 0.02 m.
3. **Milestone 1, edge case.** Walk along the north sidewalk from (1409, 276.6) to (1427, 273), then along the Dorset sidewalk to (1422.4, 232). The player must not meet an unseen edge. `insideWorld` must be true at those three points, at (1409, 290) and at all 12 block corners. The three points lie 32.5, 12.5 and 6.1 m inside the new edge. It must stay false at (1443.26, 251.45), which is still 10.4 m outside. Existing edge tests must pass.
4. **Milestone 1, rollback.** Force the church load to fail after hiding the old block. The old drawing, walls and rigid body must all return in the same update. Then load normally. All three must be gone and a body must collide with the new walls. Repeat ten times without a duplicate wall. Then move the player far enough for the block's map page to unload, return, and require that the old block stays hidden. The rest of the game must keep running after each forced failure.
5. **Milestone 2, player view.** Repeat the pose in check 1 at 19:30 on 2026-07-25. The view must show the timber gable, quatrefoil band, two stacked window pairs, southeast parapet, 1905 stone, yellow step edges, ochre door and blue sign. Text must be spelled correctly and readable from the nearby walk. A reviewer compares shape and colour with the photograph.
6. **Milestone 2, Dorset and wide views.** Stand at (1427, 273), yaw 0.371, pitch −0.15, then use a fixed camera at (1443.26, 20.0, 251.45), facing west with yaw 1.6 and pitch 0.42. The order from left to right must be corner bay, gable, paired windows, arched stone doorway and hall with chimney. The camera is raised to 20.0 m, about 17 m above the ground there, to look over the tree at (1422.37, 241.67). That tree may still cover the foot of the hall's north end. The fixed camera is outside the playable edge, which the harness allows.
7. **Milestone 2, routes and edge case.** Walk from the sidewalk to the ochre doors by the steps, then by the ramp. The walking body has a radius of 0.30 m, the value `physics.move` uses. Both routes must reach the 1.6 m landing, at 4.02 + 1.6 = 5.62 m in game height. The steps must use 5 + 6 = 11 rises. The ramp must be 3 × 8.89 = 26.67 m long, never steeper than 6 percent, and at least 1.10 m wide. The removed path must leave no painted strip that runs under the ramp. Then break one lower south window. Only that glass group may open and the brick around it must stay.
8. **Milestone 2, detail comparison.** Start at check 2's fixed camera and move it straight back along its view until `level-of-detail` first selects each reduced level. At that camera, capture the reduced exterior and then the full one, by setting the service's `full` flag. Coverage must be identical and each colour channel may differ by at most 1 of 255. Repeat from the fixed Dorset camera in check 6. If a level is never selected within 400 m, report that and check that the full level is still drawn. A failure moves the changeover farther out. It does not relax the limit.
9. **Milestone 3, player view.** Stand in the rear cross aisle at a = 15.0, b = 10.6, which is (1417.18, 255.80), yaw 1.759 and pitch −0.05. The floor is 2.7 m above the lawn datum, or 6.72 m in game height. The last pew row is at a = 13.43, so this point is clear of the pews. The balcony front at a = 12.0 is about 3 m ahead and 17 degrees above eye level. The apse must be a little left of centre, the organ to its right and three stained windows farther left. The room must show the balcony edge overhead, pew books and green carpet. If new evidence changed the direction, use the updated pose and record the reason.
10. **Milestone 3, wide view and seat count.** Use a fixed camera on the balcony at a = 14.5, b = 10.6, which is (1416.69, 11.42, 255.90), 1.6 m above the balcony floor, yaw 1.759 and pitch 0.20. Count seats from the room's seat list, not from the picture. Require 250 main-floor seats, 90 balcony seats and 340 different seat IDs. No pew may overlap another pew, a wall, a stair or a 1.524 m aisle.
11. **Milestone 3, route and edge case.** Enter through the link, use the stair, sit in row 1, climb the north balcony stair and return. Repeat to the main floor by lift. Then put the lift out of service with the adapter while the player stands at its door. No lift action may be offered, the player must stay on the same level without dropping or clipping, and the stair must still work. Return it to service and ride it. The `building-elevators` item owns a check of a car stopped between levels, because no moving car exists here. Closed rooms must show solid locked doors with no visible void.
12. **Milestone 3, late interior.** Approach from outside 74 m while the test holds the interior file. The exterior must stay complete and the ochre doors locked. Release the file. The doors may unlock only after floors, collision, light and seats belong to the same revision. Then repeat outside the harness with real timers and record the longest preparation step. It should not exceed the interior standard's 4 ms a frame, which is a chosen limit that nobody has timed. In Milestone 3 the test adapter supplies the permission to unlock, because Sunday access arrives in Milestone 4.
13. **Milestone 4, opening and closing.** Start the case at 09:29 on Sunday 2026-10-04 with the player on the door landing, then use the adapter's `clock.step` to reach each second below. The outside handle must fail at 09:29:59 and work at 09:30:00. The service state must be `gathering` at 09:30:00, `service` at 10:00:00 and `after` at 11:00:00. At 11:45:00 the state must be `closed` and, once the door has shut, the outside handle must fail again while the inside handle works. In a second case, on Sunday 2027-08-01 at 10:00, the door must be locked and the state `closed`, because that date is in the register's `exceptions`.
14. **Milestone 4, evening views.** Use check 1's pose and check 2's fixed camera at 21:00 on 2026-10-04. Sunday access is closed then, so the adapter's room-use switch supplies the use. With it on, warm light must show through clear south glass and fall on nearby surfaces. With it off, those windows must be dark. No outside wall may glow. Pews cannot be seen from the street, because the eye there is at about 5.56 m and the large window's sill is at 4.02 + 3.7 = 7.72 m. From check 1's pose, a clear pane must therefore show the real ceiling or balcony underside with depth behind the glass. From check 2's camera, clear panes of the large south window must show the tops of pews in the south bank. A sight line that passes the window 6.4 m above the lawn falls 0.544 m for each metre and meets pew tops at 3.6 m about 2.8 / 0.544 = 5.1 m inside, within the bank's b = 1.81 to 5.87 when the seat plan is centred in the room.
15. **Milestone 4, edge case.** Start at 09:20 on 2026-10-04 with the player at the door. Use `clock.step` to jump to 11:10, walk in, then jump to 11:50. The first jump must give `after` and an unlocked door, with `subscribe` reporting one change and not three. After the second, the player must be able to leave, and the outside handle must refuse a return. In a new run, break one pane, sit in one seat, save and reload. The same pane must be broken, because `damage-model` saves it. `claim` on the same seat must succeed, because claims are never saved.
16. **Milestone 5, player view.** On Sunday 2026-10-04 at 11:15, stand in Fellowship Hall at a = −10.8, b = 8.0, which is (1392.33, 263.18), yaw 0.1881 and pitch 0.08, using the adapter's indoor placement on the floor at 5.62 m. The labyrinth starts 4.0 m ahead, at b = 17.0 − 5.0 = 12.0. The laminated arches, wood ceiling, hatch, chairs and complete labyrinth must match the reference photograph in order and style. Walk its full path without crossing solid furniture.
17. **Milestone 5, wide view and coverage edge case.** With the player at check 16's pose, so that the room is loaded, use a fixed camera at a = −10.8, b = 27.0, 3.0 m above the hall floor, which is (1388.77, 8.62, 244.52), looking south with yaw −2.9535 and pitch 0.15. The arches must repeat at 4.4 m centres down the room with no gap at the walls or roof. Then print the plan report. Every floor must have at least 99.5 percent of its area assigned to built or unknown rooms. All nine closed named rooms must be listed as unplaced, with no guessed sign on a door.
18. **Milestone 5, damage.** Break one wall bay between the link and Fellowship Hall, one pew and one organ case panel. Only supported neighbours may stay up. Sight, sound, collision and routes must change together. Leave beyond 200 m, return and reload. The same three parts must remain broken.
19. **Milestone 5, performance.** Today `tools/things/performance-budget/run.mjs` runs only the fixed cases in its `cases.mjs`, `budget-quad` and `budget-shops`, and cannot take another pose. This milestone adds four cases there, at the poses in checks 1, 2, 9 and 16, and gives each its own expected start height, tick count and stills in `evidence`, which today holds fixed values for the two existing places. Run `check --build PATH --out DIR` on its calibrated Mac runner for a build without this item and then for one with it. The capture harness cannot supply frame times, because it replaces the timers. The item may add at most 96,000 + 160,000 = 256,000 triangles, 24 + 64 = 88 draws and 16.777296 MB of its own textures. The report must list this item's cost as registered. The whole game must stay inside the tool's installed frame limits for the desktop and the 844 by 390 phone profile. Those limits are provisional and the phone is emulated, so the report must say so. If the build without this item already exceeds a limit, report both figures and require that this item adds no more than the counts above. Repeat a walk from 200 m away into the sanctuary three times and require no missing room, visible change of detail or lasting memory growth above 1 MB.

## Out of scope

- The minister, choir, congregation, sermons, sacraments and wedding events. `worship-and-congregations` and event items own them.
- Playable organ music and the choice of hymns.
- Private offices, staff records, security equipment and real people shown in photographs.
- The interiors of rooms whose position is unknown.
- The parking lot, freestanding roof and houses around the church, apart from safe collision where the edge moves.
- Holding August joint services at other churches.
- Earlier church buildings on this site and old street names.
