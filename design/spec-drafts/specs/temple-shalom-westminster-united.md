# Temple Shalom and Westminster United shared building

## Summary

The Cedars, at 543 Beechwood Drive, is one low red brick building with two peaked roofs. Temple Shalom and Westminster United Church own and use it together. A player walks under a rising canopy on blue columns and enters a bright block-walled worship room, where two congregations sit back to back on either side of an opening that never closes. A Community Room with a long window wall looks onto the lawn. This item owns the building, its canopy, its rooms and the public hours of both congregations. It lies outside the present playable area, so it is built and judged on a review stage until the world reaches it.

## References

All pages were opened on 24 December 2026. A photograph has no known capture date unless one is given.

### Building and use

- [The Cedars, About Us](https://www.thecedarswaterloo.ca/about-us). The building was designed by Charles Simon, cost $1.4 million and opened in September 1996. It has "two distinct peaked roofs, symbolizing the two unique faiths" and a combined "384-seat space". Retractable walls first separated the two sanctuaries. The doors "broke early on and refused to close" and "have remained open ever since". Its dusk photograph is the best view of the canopy, stone panel and entrance.
- [The Cedars, Our Spaces](https://www.thecedarswaterloo.ca/book-your-event/our-spaces). The sanctuary holds 384 people and has a grand piano. The Community Room holds 166 and has a kitchen and access to the lawn. Two photographs show these rooms. The sanctuary view includes an "Israel@75" banner, which suggests 2023 or later.
- [The Cedars, Contact](https://www.thecedarswaterloo.ca/contact-and-location). The office is open on Mondays from 10:00 to 14:00. Cars enter only from Beechwood Drive.
- [Westminster United home](https://www.westminsterunited.ca/). Sunday worship is at 10:30 and lasts about an hour, followed by refreshments. No stairs lead to the building, sanctuary, washrooms, Community Room or kitchen. The office is open Monday and Tuesday 10:00 to 15:00 and Wednesday 10:00 to 14:00. Its photograph shows the entrance side from ground level.
- [Westminster worship](https://www.westminsterunited.ca/worship.html) and [What's Happening](https://www.westminsterunited.ca/whats-happening.html). The church encourages members to worship elsewhere in July and joins other United churches in August. The choir usually rehearses on Thursdays at 19:15. The Christmas Eve service is on 24 December 2026 at 19:00.
- [Westminster faith story](https://www.westminsterunited.ca/our-faith-story.html). The congregations share the sanctuary, each with its own distinctive space. A children's area has stood at the front since 2019. A vegetable garden grows "next to the synagogue sanctuary".
- [The Interfaith Observer, February 2013](http://www.theinterfaithobserver.org/journal/tio-in-canada-february-2013.html). Temple Shalom uses an east-facing part and the church a west-facing part. It also describes a boat image behind the pulpit, which the newer photograph does not show.
- [The CJN, 23 December 2026](https://thecjn.ca/news/waterloo-police-investigating-possible-hate-motivation-in-vandalism-at-shared-synagogue-and-church/). The article carries an elevated autumn photograph by Charles Fraresso that shows the whole entrance side. It reports recent damage to windows. Build every window intact and do not recreate that event.

Temple Shalom's own site refused the request. Search summaries of 2024 and 2025 event listings give a Saturday service from 10:30 to 12:00. Treat that as listing evidence only. The Cedars history mentions Friday night services, but no source gives a time. A search summary offered 18:30 without a link to this congregation, so it is rejected.

Four pictures on the Cedars site carry an image-generator mark and contradict the photographs. Do not use the picture with a gridded window in place of the stone panel, the one with louvres on the cupola, the lawn sign picture or the other marked image on About Us.

### Map and project data

- [OpenStreetMap way 341004499](https://www.openstreetmap.org/way/341004499), version 3, gives the outline. [Way 27100375](https://www.openstreetmap.org/way/27100375) gives the nine-step stair to Erb Street West. Way 25966246 gives the drive under the canopy. Ways 157720576 and 157720585 give the two parking areas.
- `tools/things/landmark-register/city.json` holds two rows on that one outline. Westminster is `site-node-283267226`. Temple Shalom is `temple-shalom-westminster-united`. Neither has a mapped entrance.
- The [landmark register](landmark-register.md), [interior standard](landmark-interior-standard.md), [asset pipeline](asset-pipeline.md), [material library](material-library.md), [level of detail](level-of-detail.md) and [places of worship](places-of-worship.md) specs were read. The last one leaves this building to this item.

## Player experience

From the drive, the player sees a steep brick gable with a grey stone panel low on its face. A dark shingled hood leans off its peak. A second, broader roof rises behind it with a square glass cupola. To the right a long wing stays close to the ground. Beyond it a white wooden link joins an older stone house.

The canopy starts low at the doors and climbs outward across the drive. Its underside is dark boards between blue steel beams. Walking in, the player passes from open sky to boards overhead, then through a pair of glass doors.

Inside, the floor is polished concrete and footsteps ring. Grey block walls catch light from a thin strip of windows under the roof. On the west side the pews turn toward a white-draped niche. On the east side a smaller group faces the opposite way, toward the stone panel seen outside. A person can walk between the two without opening anything.

The Community Room has a dark tile floor and a wall of tall windows. Two metal doors open to the lawn and the spruces. On a Sunday the crowd moves here after the service, then drifts out under the canopy.

The building is quiet at other times. A locked door gives a short rattle and does not move. Nothing explains why in large text. The player may enter during public hours whatever their faith, walk through every public room, stand among the crowd and leave early. Sitting in a pew arrives with `furniture-interactions`, and consequences for staying after closing arrive with `building-access-and-locks`.

## Behaviour and numbers

### Evidence labels

Each measurement is one of three kinds. **Mapped** comes from the outline. **Derived** comes from the outline together with a photograph. **Chosen** has no source and gives its reason. Every height here is chosen from photograph proportions, since no survey was found. Record derived plan positions as evidence class C or D, with a limit of 1.00 m.

### Local frame

Use one frame for the whole building, in metres. The origin is the corner at longitude −80.5627977, latitude 43.4498903. Axis u runs along the long wall toward Erb Street, at a bearing of 154.8°. Axis v runs toward the lawn, at 244.8°.

- x = −1682.95 + 0.42548u − 0.90497v
- z = 2234.39 + 0.90497u + 0.42548v

These use the register's projection, x = (longitude + 80.542) × 80,920 and z = (43.47 − latitude) × 111,110. The low v side faces east-northeast, at 64.8°. That is the entrance side.

### Parts of the outline

The mapped outline has 28 corners, a perimeter of 228.12 m and an area of 1,099.30 m². It includes the open canopy.

| Part | u range, m | v range, m | Area, m² | Basis |
|---|---|---|---:|---|
| Stone house | −22.60 to −9.07 | −4.40 to 7.81, stepped | 137.50 | Derived |
| White link | −9.07 to 0.00 | −4.40 to 4.84, stepped | 69.71 | Derived |
| Long wing | 0.00 to 27.50 | −17.28 to 0.00, stepped | 418.72 | Derived |
| Lobby | 27.50 to 31.13 | −17.28 to −9.23 | 29.22 | Derived |
| East worship space | 31.13 to 41.60 | −17.28 to −9.23 | 84.28 | Derived |
| West worship space | 27.50 to 45.06 | −9.23 to 8.36 | 308.88 | Derived |
| Niche | 33.45 to 39.42 | 8.36 to 9.73 | 8.18 | Mapped |
| Canopy | 27.45 to 31.13 | −28.84 to −17.28 | 42.54 | Mapped |

The areas add to 1,099.03 m². The 0.27 m² difference comes from squaring slightly skewed corners. The final mesh follows the 28 mapped corners. The table only names the parts.

**Which side belongs to whom.** The 2013 article puts Temple Shalom on the east-facing side and the church on the west-facing side. The outline has a projecting niche on its west-southwest wall, 5.97 m wide and 1.37 m deep. The sanctuary photograph shows a niche in the wall behind the church furniture. The east gable has the stone panel. So the west space is Westminster's and the east space is Temple Shalom's. This is derived, not stated by a source.

### Exterior

| Feature | Value | Basis |
|---|---|---|
| East gable wall | 10.47 m wide | Mapped |
| East gable eaves and peak | 4.20 m and 9.44 m | Chosen. A 45° slope over half the width gives 4.20 + 5.235 = 9.435 m |
| Shingled hood, top | 11.00 m | Chosen from the Westminster photograph |
| Stone panel | 2.90 m wide, 4.50 m high, 0.45 m deep, centred at u = 36.40 | Chosen from the same photograph |
| West roof eaves and ridge | 3.20 m and 8.20 m | Chosen. A rise of 5.00 m over 8.78 m gives 29.7° |
| Glass cupola | 2.80 m square, top at 11.00 m, centred at u = 36.40, v = 0 | Chosen from two photographs |
| Long wing eaves and ridge | 2.90 m and 5.78 m | Chosen. A slope of 1 in 3 over 8.64 m gives 2.88 m |
| White link eaves | 2.50 m | Chosen to sit below the wing eaves |
| Stone house eaves and ridge | 2.70 m and 5.20 m | Chosen for one storey with a low roof |

The hood is asymmetric. Its front edge leans over the brick peak and its open side faces the west roof. The cupola has three panes across and four up on its east face. Give it blue-grey metal framing and a small sloped cap.

The wing's east wall is red brick on all of its 21.94 m length. Reading along u, the openings below were found by fitting the CJN photograph to that wall. The four office windows came out 3.35 to 3.46 m apart, so 3.40 m is used.

- Four office windows are centred at u = 25.60, 22.20, 18.80 and 15.40. Each is 1.30 m wide and 1.65 m high with its sill at 0.80 m. Sizes are chosen from the photographs.
- The first window holds a small pointed-arch leaded piece. Draw an original dove and leaf design. Do not copy the photographed panel.
- A recess runs from u = 10.95 to 12.70 and holds a white door with a glass light. Its stoop has three 0.15 m risers and a black rail.
- One wide window spans u = 7.20 to 9.35, with its sill at 1.10 m and head at 2.20 m.

The gable end above the brick is white vertical board. The link is white board and batten with a strip of small windows and one louvred vent. The stone house has grey-buff stone walls and one chimney. Its use is unknown.

### Canopy

The canopy is 11.56 m long and 3.68 m wide. Its underside rises from 2.70 m at the doors to 3.90 m at the outer edge. Both heights are chosen from the dusk photograph. The slope is 1.20 / 11.56 = 0.1038, or 5.9°.

Four round blue columns stand on concrete bases 0.45 m square and 0.40 m high. The columns are 0.27 m across. They stand at u = 28.10 and 30.50, on lines v = −19.00 and v = −27.40. These positions are chosen to leave the mapped drive clear. The space between the lines is 27.40 − 19.00 = 8.40 m.

The drive's kerbs are at v = −20.40 and −26.80, giving 6.40 m. The mapped drive centre is near v = −24. At the building-side kerb the underside is 2.70 + 3.12 × 0.1038 = 3.02 m high. A vehicle 2.90 m high passes anywhere between the kerbs. The underside reaches 3.20 m at v = −17.28 − 0.50 / 0.1038 = −22.10. So a 3.20 m vehicle hits the beam only when part of it is closer to the doors than that line, and it clears on the outer side. It stops there. Breaking the beam waits for the vehicle damage rules.

Two steel beams run the full length with dark timber boards between them. Timber slats 0.60 m long project from each side at 0.55 m centres, a chosen spacing. A bike rack with six loops stands between the outer columns, on the grass side.

### Rooms

The ground floor is one level. Keep every step at a public threshold at or below 0.013 m, chosen for smooth wheelchair movement. Use these clear room bounds. Wall thickness is 0.20 m inside and 0.30 m outside, both chosen for block and brick walls.

| Room | u range, m | v range, m | Access | Basis |
|---|---|---|---|---|
| Lobby | 27.60 to 31.03 | −16.98 to −9.33 | Public in open hours | Derived |
| East worship space | 31.23 to 41.30 | −16.98 to −9.23 | Public in open hours | Derived |
| West worship space | 27.80 to 44.76 | −9.23 to 8.06 | Public in open hours | Derived |
| Community Room | 8.10 to 27.30 | −9.10 to −0.30 | Public in open hours | Chosen within the wing |
| Kitchen | 3.65 to 7.90 | −9.10 to −0.30 | Staff, opened by a host | Chosen within the wing |
| Hall | 5.80 to 27.40 | −11.10 to −9.30 | Public in open hours | Chosen |
| Offices | 14.40 to 27.20 | −16.98 to −11.30 | Office hours | Derived from the windows |
| Washrooms and side entry | 5.80 to 14.20 | −16.98 to −11.30 | Public in open hours | Chosen |
| Link and stone house | below 3.35 | all | Closed | Unknown inside |

The Community Room is 19.20 × 8.80 = 168.96 m². At 166 people that is 1.02 m² each, which suits a standing group or rows of chairs. Its position on the lawn side is derived from the photograph of the windows, lawn and spruces.

The hall is 1.80 m wide. Its lobby end shares 11.10 − 9.33 = 1.77 m of wall with the lobby, enough for a 0.90 m clear doorway. The white side door leads to the hall through a 1.75 m wide passage from the recess. Fill the remaining floor inside the outline with closed service space. The washrooms use the interior standard's accessible layout. No photograph shows the kitchen, washrooms, offices or lobby, so mark their contents inferred.

### Worship room

The opening between the two spaces runs from u = 31.70 to 41.00 along v = −9.23. It is 9.30 m wide and 3.00 m high, chosen from the photographed beam. It has no door, curtain or movable wall. Its header is a deep grey beam. Do not add a control that closes it.

**West side.** A platform 0.18 m high and 6.00 m wide runs from v = 5.66 to 8.06 and u = 33.28 to 39.28. It has blue carpet and a 1 in 17 side ramp, or 5.9%. The ramp is 0.18 × 17 = 3.06 m long and 1.10 m wide, and runs from u = 39.28 to 42.34. The platform holds a wood lectern, two tables with green cloths and four chairs. The niche behind it has a flat head at 3.60 m and white cloth draped across it.

Pews face the niche in three blocks of ten rows. Each pew is 3.658 m long and seats seven, since 3.658 / 0.508 = 7.2. The middle block uses a 0.914 m row pitch. Outer pews each turn 15° toward the platform about their own centres. Their centres are 0.914 / cos 15° = 0.946 m apart along v, so the clear pitch stays at 0.914 m. Two aisles are 1.524 m wide where the pews are closest. The first row starts 1.80 m from the platform.

The total width is about 3.658 + 2 × 1.524 + 2 × 3.67 = 14.05 m. The room is 16.96 m wide, so 2.91 m remains for the two side aisles.

Keep the children's corner beside the platform, with a low table and floor mats. Place the grand piano opposite. The sound desk stands near the south pier of the opening. Use 24 loose wooden chairs with blue patterned seats.

**East side.** Two blocks of five straight rows face the stone panel wall. Each pew seats seven. The centre aisle is 1.524 m. The blocks need 2 × 3.658 + 1.524 = 8.84 m, leaving (10.07 − 8.84) / 2 = 0.615 m at each side. This just passes the game's walker, whose collision radius of 0.30 m needs 0.60 m. The rows use a 0.914 m pitch and start 1.50 m from the platform, both chosen. With pews 0.60 m deep they end at v = −15.48 + 1.50 + 4 × 0.914 + 0.60 = −9.72, which is 0.49 m short of the shared opening.

The raised reading area is 0.18 m high and 1.50 m deep, from v = −16.98 to −15.48 and u = 35.49 to 41.30. Its ramp follows the same rule and runs along the wall from u = 32.43 to 35.49, with a 1.20 m level landing at its foot. The cabinet is centred at u = 36.40. A closed oak ark cabinet, 1.60 m wide and 2.40 m high, stands against the stone panel wall. A small lamp hangs above it and a reading table stands in front. These furnishings are inferred from the congregation's use because no photograph was found. Keep the cabinet plain and closed. Do not invent lettering, scrolls or a named donor plaque.

The fixed seats are 3 × 10 × 7 = 210 on the west and 2 × 5 × 7 = 70 on the east. With 24 chairs the room seats 304. A full event may add 384 − 304 = 80 stacked chairs through its event owner. Never place more than 384 people in the combined room.

A strip of windows 0.70 m high runs below the eaves on the Erb Street wall, with its sill at 2.45 m. A tall glazed corner stands at u = 41.60 to 45.06, v = −9.23, with one glass exit door. Both match the photograph.

### Community Room

The window wall has nine bays along 19.20 m. Two door bays are 1.20 m wide. Seven window bays are (19.20 − 2.40) / 7 = 2.40 m wide. The doors are second and ninth from the kitchen end, a chosen order that places one near each end. Each door is grey metal with a glass light and a push bar. Tan curtains hang beside each window.

Place four oak pews along the windows and 48 stacked maroon chairs near the hall door. Forty-eight is chosen as six stacks of eight. Add a low children's table and white cupboards. The ceiling is 2.75 m high, with raised square acoustic panels and rectangular lights.

### Hours

Reuse the places-of-worship rule. Doors unlock 30 minutes before a service and lock 45 minutes after it ends. An event without a stated length lasts 60 minutes. Windows include their first minute and exclude their last.

| Place | Service | Public window, minutes from midnight | Evidence |
|---|---|---|---|
| Westminster | Sunday 10:30 | 600 to 735, or 10:00 to 12:15 | Church page |
| Westminster | 24 December 2026, 19:00 | 1,110 to 1,245, or 18:30 to 20:45 | Church page |
| Temple Shalom | Saturday 10:30 to 12:00 | 600 to 765, or 10:00 to 12:45 | 2024 and 2025 listings |
| Temple Shalom | Friday | Unknown | No time found |
| Westminster office | Monday and Tuesday | 600 to 900 | Church page |
| Westminster office | Wednesday | 600 to 840 | Church page |
| Cedars office | Monday | 600 to 840 | Venue page |

The regular Sunday window is 630 − 30 = 600 to 630 + 60 + 45 = 735. The register has no yearly rule, only dated exceptions. Write one exception with an empty list for every July and August Sunday from 2026 to 2035, a chosen ten-year span. That is 89 dates. The checker reports an error when the last covered year is less than one year ahead of the build date. The church worships elsewhere in July. Its August services are shared, but no source says they happen here. In 2027 that closes nine Sundays, from 4 July to 29 August. Christmas Eve is the exception `2026-12-24: [[1110, 1245]]`. The register does not subtract statutory holidays, so an office stays open on a holiday Monday unless a sourced exception closes it.

The Friday state is `unknown`. Do not spawn a Friday crowd or tell the player a time. The Thursday choir is a private rehearsal and does not open the building.

A window for either congregation opens the lobby, hall, washrooms, Community Room and the whole worship room, because no door divides them. Report the service only for the congregation that holds it. An office window opens the lobby, hall, washrooms and offices, and leaves the worship room door closed. The lobby therefore has a pair of doors to the west worship space at v = −9.23.

### People and events

This item supplies places, not a schedule of residents. Until `worship-and-congregations` is installed, use a review crowd of 60 on Sunday and 24 on Saturday. Both are chosen to fill about a third of the relevant pews, since 60 / 210 = 29% and 24 / 70 = 34%. Seats fill in a seeded order from the middle rows.

The review crowd is made of this item's own bodies, and it exists only on the review stage. They have no numeric city IDs and are not in `crowd.selected`, which holds at most 43 people on desktop and 26 on a phone. So the player cannot talk to them, they do not perceive the player or remember anything, and no gossip starts from them. Gossip carries only the station shove story today. They vanish when the stage is released. Real congregants, with talk and memory, belong to `worship-and-congregations`.

After a Sunday service, people go to the Community Room. At the lock minute two review staff bodies walk to those remaining, who then leave on foot. No one is teleported. A person inside can always push out through any exit.

### Budgets

These limits are chosen to match the other places of worship. Count the canopy in the exterior.

| Level | Exterior triangles | Exterior draws | Interior triangles | Interior draws |
|---|---:|---:|---:|---:|
| 0 | 96,000 | 24 | 160,000 | 64 |
| 1 | 24,000 | 12 | 40,000 | 24 |
| 2 | 6,000 | 6 | 10,000 | 8 |

Full detail inside and out is 96,000 + 160,000 = 256,000 triangles and 24 + 64 = 88 draws. Split exports into bays of at most 32,000 triangles. Use at most two 2,048 px art sets. In BC7 or ASTC 4×4 that is 2 × 16.777296 = 33.554592 MB. The present loader has no compressed texture path. Until it does, use two 1,024 px sets at 2 × 16.777212 = 33.554424 MB uncompressed. `loadLevel` gives every file its own copy of the textures inside it, so a set placed in eight bay files costs eight times as much. Embed each art set in one file only. Every other bay uses `material-library` bindings.

The split is three exterior and five interior bays of recipe class `section`, whose limits are 32,000, 8,000 and 2,000 triangles and 16, 8 and 4 draws. All limits here are chosen. None has been measured.

## States and edge cases

- **Loading.** The exterior appears as one group with its collision. The interior is requested at 74 m from an opening and is ready by 60 m. If it fails, keep the outer doors shut and the glass showing a dim closed lobby. Retry after the player leaves and returns, or after 10 s.
- **Two records, one building.** Key the mesh, collision and damage by `way/341004499`. Selecting either congregation highlights the same building. Loading both rows must never create two copies.
- **Closing with people inside.** The lock blocks entry from outside only. Every exit still opens from inside. No trespass service exists today, so a player who stays meets no consequence until `building-access-and-locks` is built. `hoursAt` gives that item the lock minute.
- **Overlapping windows.** The building stays open until the last window ends. The Monday office windows overlap from 600 to 840, and the Westminster office continues to 900.
- **Daylight saving and late events.** Use the game clock's local calendar. No current window crosses midnight.
- **Opening closed.** A phase change, power cut or damage never drops a wall into the shared opening.
- **Power cut.** No building power service exists, so the item keeps one `powered` value that its review adapter can switch, and passes it to `power(key, value)` for each door. Lamps, microphones and livestream equipment stop. Doors still work by hand and daylight still enters.
- **Damage.** A broken pane clears its own opening and leaves its frame. A broken pew frees its seats. A broken column loses its drawing and collision, and the canopy stays up until `building-destruction-layers` supplies a support result. When a fire or collapse owner exists, no service continues in the affected room.
- **Weather.** Snow lies on the canopy and roofs. The ground beneath the canopy stays dry except for blown and tracked snow. Water runs off the low end into a gutter above the doors. With the sky set to `Snow`, the game's own estimate never exceeds 0.05 m of snow. Deeper cover belongs to `snow-cover-accumulation`. The game finds shelter by drawing certain scene groups from above, in `Shelter` in `src/shelter.ts`. Add this building's group to that set, `atmosphere.roof.groups`, and remove it on release.
- **Save and restart.** Broken parts return through `damage-model` and door states through `exterior-door-family`, under the same stable keys. Moved chairs and taken objects return through their owners once those cover this building. This item saves nothing about hours, detail or crowd layout. Hours bindings are not saved, so attach them again on every start. The review stage vanishes on a page reload. It must never write to the player's own save, so it uses a separate `DamageModel` and a door lease with `fixture: true`, as the door review code does.
- **Link and house.** Their doors are solid and locked, and their windows show closed blinds. If proof of the rooms appears, replace the closed plan with a sourced one.
- **World boundary.** The entrance is about 2,759 m from the world centre, outside the 1,300 m playable radius. Do not register a live visit before terrain and roads cover it.

## Interfaces

Put runtime code in `src/things/temple-shalom-westminster-united/`. Put evidence, the Blender recipe and checks in `tools/things/temple-shalom-westminster-united/`. Put exports in `public/assets/things/temple-shalom-westminster-united/`.

Register through one `thing.ts`. An ID in `requires` that is not installed stops every feature, so list only installed services. An error thrown from `setup` also stops every feature and the map. Catch asset, data and binding failures inside this item, report them, and leave the building absent. In ordinary play, before the world reaches the site, `setup` attaches only the hours bindings and loads no model. Release every listener, mesh, material lease and binding through `ctx.onCleanup`.

### Data

- `building.json` stores the 28 corners, local frame, parts, heights, evidence labels and sources.
- `interior/plan.json` uses the interior standard's records and is the only room plan.
- `services.json` stores the hours above with a source URL and date for each.
- `node tools/things/temple-shalom-westminster-united/cedars.mjs check` validates all three without a browser. `build` calls the asset pipeline.

### Services used

- **`landmark-register`.** Its generator gives every worship row an inferred Sunday window of 9:00 to 11:00. Call `attach('temple-shalom-westminster-united', version, bindings)` once with all eight bindings. A second call by the same provider replaces the first, so never call it once per congregation. For each place give service `worship` two bindings with the same `hours`: one without a `route`, which replaces the posted hours, and one with route `cedars-main`. Do the same for the offices with route `cedars-office-door`: service `church-office` on Westminster, and `cedars-office` on the Temple Shalom row, which only hosts the shared venue. The office needs its own route name because `access` uses the first binding whose route matches. The zone portal `entry` always follows `worship`, so office hours open only through the office route. Each `hours` value needs seven day lists starting on Sunday, a `url` and `exceptions`. The version must rise on every call. Never call `attach` from inside a register listener, because it throws there. Release the bindings on cleanup.
- **Entrances.** Both rows have no mapped entrance, so approaches fall back to the first outline point. Milestone 1 adds the canopy door at u = 29.30, v = −17.28, or (−1654.85, 2253.55), to the register's sourced data. Put it in the Westminster row's `entrances` as `[null, [longitude, latitude], 'yes']`. The two rows share one building part, which `expand` in `city.mjs` makes from the first row, and that is Westminster. Kind `'yes'` with no map node marks the door as inferred. Kind `'main'` with no node would make the register reject its own data at load, which stops every feature. Rebuild with `publish` in `import.mjs`, which writes a new revision, manifest and cell files under `public/assets/things/landmark-register`. `city.test.mjs` compares a fresh build with those files, so change them together. Until then, this item's own data supplies the point.
- **Zones.** The register has whole-floor zones, and it splits this footprint between the two tenants by x, which is wrong here. Do not use `zoneAt` inside this building. Use this item's plan for access inside. Convert the register's ground level 0 to the game's level 1 in one adapter.
- **`landmark-interior-standard`.** It has no code yet. Validate the same plan in this item's checker and draw it on the review stage. Move to `prepare`, `portals`, `fixtures` and `subscribe` when they exist.
- **`asset-pipeline`.** Import `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor` and `costFor` as module functions. Repeated pews and chairs stay as instances.
- **`material-library`.** Call `bind(part, descriptor, materials)`. Register split-face block, grey ashlar and shingles with `registerFinish` under concrete, and use the brick, wood, glass, metals and fabric families for the rest. A finish only changes values such as tint and roughness, and registering the same ID twice throws. Model the rough block face, stone joints and shingle edges in the mesh.
- **`level-of-detail`.** Register each part with `registerPart`. Register the entrance glass, strip windows, cupola, corner glazing and Community Room windows with `registerOpening`. Give each a unique `host`, since a duplicate throws. The game calls an opening's `prepare` on every frame within 74 m, so make it start one load only. Two limits exist today. `Court.present` in `court.ts` returns before it looks at openings when the Arts court furniture has no meshes, and it selects detail only for the main camera. If either stops this building's openings or parts on the stage, the review adapter calls `visibleRooms` and `select` itself, and the report says so.
- **`exterior-door-family`.** Call `bind(owner, revision, cuts, options)` once with every cut and a rising revision, then await `ready`. Use lobby stock 2.00 × 2.284 m for the canopy pair and the pair from the lobby to the worship room. Use lobby stock 0.90 × 2.284 m for the glazed corner exit. Use service stock, which is always 1.00 × 2.144 m, with `glazed: true` for the two lawn doors, side door, office door and kitchen door. Add `exitOnly: true` to the lawn doors, which leaves no outside handle.
  - These stocks have an operator, so `schedule(key, locked)` works on them. When a locked door is opened from inside, they lock again as it closes. Do not use steel, wood, French or patio house stock here: `schedule` does nothing to them, and one exit from inside leaves them unlocked to the street. Shop stock has an operator too, but it starts unlocked unless `locked: true` is passed, so it is not used.
  - Call `schedule` for each door after `ready`, and again whenever the hours change its state. A door that is open at that moment locks when it closes. Lawn and corner doors stay locked from outside at all times.
  - `authorize(actor, side)` only decides who may turn a lock, and `credential(actor, side)` who may use the card reader. Neither decides entry. Return false from both for the player on the outside. The inside handle always works without them.
  - Doors see only the player and `crowd.selected`. Pass the review crowd through the `occupants` option, or a leaf will close on them.
- **`damage-model`.** Register each pane, pew, slat, column and frame with `registerPart` under a stable key. The model saves part damage. It has no support or collapse result today; `building-destruction-layers` owns that. Until it is built, a broken column loses its own drawing and collision and the canopy stays up.
- **`capture-harness`.** Call `registerCapture('temple-shalom-westminster-united', adapter)` only on localhost with `?qa` and when `'__take' in window`.

### Services offered

Expose `hoursAt(instant)`, `serviceAt(place, instant)`, `rooms()`, `seats(room)` and `doors()`. `serviceAt` returns `scheduled`, `none` or `unknown` with its source. Each seat has a stable ID, position, facing and side. An unknown place or room throws a `RangeError` and never returns an empty answer. `worship-and-congregations` reads these for services and for people talking under the canopy afterwards. `furniture-interactions` reads `seats` to let the player sit in a pew. Until it is built, the player can stand and walk but not sit here.

Other owners take over by stable mount ID. `church-and-school-letter-boards` may use a reserved ground sign mount. `surface-parking-lots` owns the gravel parking. `commercial-washrooms` may replace the inferred washrooms. `indoor-floor-maps` reads the plan. `landmark-acoustic-profiles` reads room sizes and surfaces.

No present game code draws this building, so nothing is replaced or removed. The register rows, their IDs and saved premises history stay unchanged.

## Coverage

This item covers one building, two congregation records and one address. The complete set is these eight parts: stone house, link, wing, lobby, east space, west space, niche and canopy. All 28 outline corners must be used once.

Include the following site pieces because they touch the building: the sidewalk along the wing, blockwork planter, side stoop, bike rack, yellow grit bin, entrance paving under the canopy and nine-step stair. The stair runs from u = 46 to 54 at v = −23. With a chosen 0.165 m riser it climbs 9 × 0.165 = 1.485 m to the Erb Street sidewalk. Fit that rise to city terrain when it exists.

Room coverage must reach 99.5% of the enclosed outline. The enclosed area is 1,099.30 − 42.54 = 1,056.76 m², so at most 5.28 m² may lack a room or wall. Closed space counts only when it is labelled closed.

When the playable area reaches the site, place the building at its true coordinates, join its paths to Beechwood Drive and Erb Street West, and repeat the outside checks there. Search `city.json` for the outline ID and require exactly two rows and one drawn building.

## Art direction

The building should feel modest, warm and slightly odd. Its strongest shape is the pair of unequal peaks, one shingled and one glass. Keep the wing low so that they stand out.

- **Brick.** Deep red, with even colour and thin grey joints. Use the 200 × 67 mm module. The gable has few openings, so its bond must stay level across the whole wall.
- **Stone panel.** Squared grey blocks of mixed size with a pale metal cap. It reads as a heavy slab set against the brick, and it never becomes a window.
- **Steel.** The outdoor columns are a chalky sky blue. The beams are a darker blue-grey. Show faded paint and rust at the column feet.
- **Roofs.** Dark shingles on the gable and hood, and browner shingles on the wing and west roof.
- **Inside.** Split-face block with a rough edge under the strip windows. Pale boards between blue-grey beams. The concrete floor has saw joints and soft reflections. Oak pews show worn seat edges.
- **Community Room.** Brown stone-look tiles, tan curtains and green light from the lawn. Put bright tennis balls on the chair feet.

By day, light falls from the cupola onto the middle pews and moves with the sun. At night the lobby and cupola glow at 3,000 K, a chosen warm lamp colour, and the canopy has one outer floodlight. The stone panel stays mostly dark.

Text belongs to objects. The canopy doors have a small plate with the address. Do not add a large name to a wall. Do not copy the real logos. Personal notices, private phone numbers and names of members stay out of the scene.

Treat both congregations with equal care. Religious objects are ordinary breakable property under the normal rules, with no special reward, joke or damage prompt.

Compare the exterior beside the CJN, Westminster and dusk photographs. Compare the two main rooms beside the Our Spaces photographs. Compare brick, wood, glass and concrete beside approved entries in `art-reference-set`.

## Milestones

```json
[
  {"title":"Site data, shared hours and review stage","goal":"Record the outline, sources and both congregations, publish correct opening windows through the register and show the massing on a clean review stage."},
  {"title":"Brick gable, twin roofs, wing and old house","goal":"Build the complete exterior shell with the stone panel, shingled hood, glass cupola, windows, white link and stone house as separate breakable parts."},
  {"title":"Rising canopy, entrance doors and arrival path","goal":"Build the canopy over the drive with its columns, slats and rack, then fit working doors, the side stoop and the stair to Erb Street."},
  {"title":"Two worship spaces joined by the open wall","goal":"Build the east and west worship spaces with their roof structure, niche, ark cabinet, pews and permanent opening, all reachable by a walking player."},
  {"title":"Community Room, hall, offices and washrooms","goal":"Finish the shared hall and support rooms with the window wall, lawn doors, furniture and correct public, staff and closed access."},
  {"title":"Service days, gatherings, damage and weather","goal":"Make the building fill, empty, lock, break, light up and collect snow correctly on service days, office days and quiet days."},
  {"title":"Matched detail levels, cost and full site coverage","goal":"Finish every part of the building at all detail levels within budget with no visible difference, and prove complete room and outline coverage."}
]
```

## Acceptance checks

I worked out these checks from map data, code and arithmetic. None has been run.

**Review stage.** The capture harness rejects positions outside the playable area. Milestone 1 delivers an adapter that draws the building at open grass near (−780, −400), as places-of-worship plans to do. It moves the canopy door from (−1654.85, 2253.55) to (−780, −400), an offset of (874.85, −2653.55). The private `mask()` in `src/things/exterior-door-family/qa.ts` is only an example: it serves a small floor and hides no trees. The adapter makes its own.

- It replaces ground height, terrain and walls within 60 m with one level height S. The farthest building corner is 57.6 m from the stage origin.
- It hides the grass and the five mapped trees within 70 m, which stand 39.9, 45.4, 45.8, 46.7 and 54.4 m away. The nearest road centreline is 63.9 m away and stays.
- It builds a raised landing at S + 1.485 m at the top of the stair, in place of Erb Street West.
- It adds the building's group to `atmosphere.roof.groups`.
- `prepare` lifts the player to the stage floor. The harness rejects a pose that is blocked or more than 0.1 m from its request. Leave `level` out of every case.
- Release restores all of this.

The player is not in a mapped room on the stage, so interior light comes only from daylight and this item's own lamps.

**Shared settings.** Use Chrome at 960 × 540, pixel ratio 1, sky `Clear` and seed 17. Unless stated, the time is `2026-10-04T10:00:00-04:00`, a Sunday. Wait for `game`, `fonts`, `terrain`, `pose` and `temple-shalom-westminster-united/site`. Fixed cameras have a 56° vertical field. Their `angles` are [yaw, pitch] in radians, and positive pitch looks down. The harness takes numbers only, so measure S once and write each height as a number.

The harness pins the clock at `when`, whose seconds must be 00, and ticks do not move it. When a check needs time to pass, `prepare` calls `ctx.city.waitUntil(dayKey * 1440 + minute, 'review')`, which must return true. The target minute must be later than `when`, because the clock never goes back. The clock then advances 1/60 s per tick. One case runs at most 216,000 ticks, or 60 minutes. The harness also replaces the browser timer, so frame time is measured in a separate `?qa` review mode. That mode does not exist yet, and Milestone 1 delivers it.

**Named views, in stage coordinates.**

- Front: player at (−765.50, −406.81), yaw 2.0099, seen by the normal following camera. This is 16.02 m from the doors.
- Wide: camera at (−752.37, S + 14, −429.89), angles [2.1399, 0.2123].
- Rear: camera at (−836.64, S + 10, −385.85), angles [−1.2802, 0.1714].
- West room: player at (−788.58, −394.08), yaw 2.3231.
- East room: player at (−783.11, −390.69), yaw −1.1322.
- Community Room: player at (−790.92, −399.06), yaw 0.7177.
- Shared opening: camera at (−797.16, S + 2.8, −384.14), angles [−1.1313, 0.0911]. This is below the 3.00 m header.
- Community Room corner: camera at (−788.69, S + 2.4, −398.56), angles [0.8504, 0.0716].
- Lawn: camera at (−807.81, S + 1.7, −399.74), angles [−1.1313, 0.0482].
- Under the canopy: camera at (−774.28, S + 1.6, −402.69), angles [2.0103, −1.5], looking up.
- Gable corner: player at (−773.82, −388.50), yaw 1.2249.
- Canopy doors: player at (−779.36, −400.30), yaw 2.0099, 0.70 m outside.
- Stair foot: player at (−768.05, −388.04), yaw −2.7021.

1. Milestone 1 runs the data check. Expect 28 corners, a 1,099.30 m² outline and named parts that add to 1,099.03 m², all within 0.05 m². Expect two register rows and one building key.
2. Milestone 1 shows plain massing in the front, wide and rear views. The canopy must point toward the front camera and the stone house must be at the right end of the wide view. For the edge case, request both congregations together and require one mesh and one collision set.
3. Milestone 1 calls the register's `status(id, 'worship', t)` with each instant `t` given in full, because without `t` it reads the unpinned service clock. Westminster on Sunday 4 October is closed at 09:59, open at 10:00 and 12:14, and closed at 12:15. Temple Shalom on Saturday 3 October is open from 10:00 through 12:44 and closed at 12:45. Westminster on 24 December 2026 is closed at 18:29, open at 18:30 and closed at 20:45. On Sunday 4 July 2027 it is closed at 10:30. This item's own `serviceAt` returns `unknown` for Temple Shalom on Friday 2 October. Remove the bindings and require the register's old results to return.
4. Milestone 2 compares the front, wide and rear views with the CJN and Westminster photographs. Require one stone panel, one shingled hood, one glass cupola with three panes across, four matching office windows, one recessed white door and one wide window. For the edge case, use the gable corner pose, 1 m from the wall, and require level brick courses that turn the corner with no stretched bond.
5. Milestone 3 uses the front, wide and under-canopy views. Boards, two beams and both rows of slats must be visible. No car can be driven onto the stage, so the adapter sweeps a box 2.50 m wide along u from 20 to 38, centred on v = −21.65. Its edges are at v = −20.40 and −22.90, where the underside is 3.02 m and 3.28 m. A box 2.90 m high must touch nothing. A box 3.20 m high must touch the canopy, since 3.20 is more than 3.02. A walking player, whose collision radius is 0.30 m, must pass every column on both sides.
6. Milestone 3 tests the canopy doors from the canopy doors pose. Case one sets `when` to Sunday 09:58 and waits until minute 599, so tick 0 is 09:59:00 and tick 3,600 is 10:00:00. Use the door at tick 3,300 and require the locked rattle and no movement. Use it again at tick 3,720 and require it to open. Case two sets `when` to 12:13 and waits until minute 734, so tick 3,600 is 12:15:00. From outside, the closed door opens at tick 1,200, closes again, and is refused at tick 3,720. Case three starts inside the lobby at `when` 12:20, and the inside bar opens the door. From the stair foot pose, walk the stair in both directions and count nine risers with no jump in body height above 0.18 m.
7. Milestone 4 shows the west room, the east room and the shared opening camera. Compare the first with the sanctuary photograph. Require the niche, strip windows, tall corner glass, blue-grey beams and pale boards. Require 210 west and 70 east pew seats with opposite facings.
8. Milestone 4 walks a player from the west platform through the opening to the east reading area with no interaction. The game has no wheelchair body, so the adapter samples `physics.blocked(x, floor + 0.14, z, 0.40, 1.56)`, the height the walker itself uses, every 0.05 m along the main aisles and both ramps, which stands for a body 0.80 m wide. Every sample must be clear. For the edge case, the player walks the 0.615 m side gap in the east room. The walker is 0.60 m wide, so it passes with 0.0075 m on each side.
9. Milestone 5 shows the Community Room from the player view, the corner camera and the lawn camera. Compare it with the venue photograph. Require seven window bays, two exit doors, four pews and 48 stacked chairs. For the edge case, set `when` to Tuesday 6 October at 14:30, which is minute 870 and inside 600 to 900. The office opens, the worship room door refuses entry, and the kitchen, link and stone house stay closed.
10. Milestone 6 plays the Sunday review crowd in three cases, because one case cannot exceed 60 minutes. They run 09:55 to 10:05, 11:25 to 11:45 and 12:10 to 12:25, which is 36,000, 72,000 and 54,000 ticks. Each sets `when` one minute before its start and uses `waitUntil`. A `phase` fixture places the crowd where the earlier phase would have left it. Record the front, wide, west room and Community Room views. In the first case the doors open at 10:00 and people enter. In the second, 60 people are seated or standing in valid places, and all move to the Community Room after 11:30. In the third, everyone leaves on foot after 12:15 with no teleport. For the edge case, set `when` to Friday 2 October at 19:00 and require no congregation crowd.
11. Milestone 6 breaks one strip window, one pew and one canopy slat, seen from the shared opening, wide and under-canopy cameras. In review mode, archive the stage's separate `DamageModel`, release the stage, then build it again from that archive. Only those parts change, and they stay changed. The player's own save must be identical before and after. In a second case set the sky to `Snow`, which gives at most 0.05 m, and record the depth used. The roofs and canopy top show snow and the ground beneath the canopy centre stays clear. At 22:00 the cupola glows and the stone panel stays darker than the lobby.
12. Milestone 7 compares automatic and full detail in the front, wide, rear, west room, east room and Community Room views, by day and at 22:00, at rest and through each detail switch. Every pixel must have the same coverage and differ by at most 1 of 255 in each colour channel. Inspect the canopy slats, cupola bars and brick joints at native size for flicker.
13. Milestone 7 measures cost in the front view with doors open. This item may use at most 256,000 triangles, 88 draws and 33.554592 MB of textures. The complete view must stay under 5,000,000 triangles and 1,500 draws with harness `device` set to `desktop`, and 4,000,000 and 1,200 with it set to `phone`. No real phone is needed. Record the same view with the stage empty first, so this item's share is the difference. Preparing the interior may take at most 4 ms in any frame, measured in review mode. The 4 ms is chosen and not timed.
14. Milestone 7 audits coverage. Require at least 99.5% of 1,056.76 m² assigned, no room overlap above 0.01 m², every public room reachable from the canopy door and every closed room unreachable. The normal player view walks the full public route, and the edge case unloads and reloads the building ten times with no extra meshes, listeners or colliders. For the wide view, one case uses eight fixed cameras 45 m from the building's middle, all at height S + 14 and pitch 0.2397. Their x, z and yaw are (−775.57, −372.30, 0.4395), (−809.97, −370.69, −0.3459), (−835.44, −393.87, −1.1313), (−837.05, −428.28, −1.9167), (−813.86, −453.74, −2.7021), (−779.46, −455.36, 2.7957), (−753.99, −432.17, 2.0103) and (−752.38, −397.76, 1.2249). Every side must be complete, with no hole or missing part.

## Out of scope

- Service scripts, prayers, sermons, music and the daily lives of members belong to `worship-and-congregations` and the resident items.
- The recent window damage, any investigation and any real security measures are not shown.
- Parking surfaces, parked cars, Beechwood Drive, Erb Street West and the nearby park belong to their own items.
- The planned housing on adjacent land is not shown until a dated source confirms construction.
- The changing letter board and its messages belong to `church-and-school-letter-boards`.
- Extending the playable area, terrain and roads to this site belongs to the city terrain and streaming items.
- Real member names, private contact details, exact logos and copied artwork are excluded.
