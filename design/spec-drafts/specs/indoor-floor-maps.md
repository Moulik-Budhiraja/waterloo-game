# Indoor floor maps

## Summary

When the player is inside a building, the minimap and the full map show that building's floor plan. The full map has a floor selector. The plan shows rooms, corridors, stairs, lifts, washrooms and exits, and an active route continues from floor to floor.

The plan is not drawn by hand. A build step runs the same code that builds the walls the player walks into, on every floor of every enterable building, and records the result as a small vector file. At run time the game compares that file with the live walls when a room loads. If they differ, the live walls are drawn. The map therefore shows the walls that stop the player, and no others.

The world as built on 24 December 2026 (commit 89bf1f55) has 211 enterable venues with 346 floors: 88 buildings with 222 floors, and 123 shops with 124 floors. All 346 are covered. Every count marked "extracted" comes from building all 346 rooms in Node, which gave no error. No figure here was measured in a running game unless it is marked as measured by another spec, and no acceptance check below has been run.

The work has four milestones: the plan data, the minimap, the full map with its floor selector, and the route with full coverage.

## References

All links were opened on 24 December 2026, except the April 2016 Davis Centre sheet, which is cited from `campus-room-registry` and was not opened for this spec.

**Benchmark behaviour**

- GTA Wiki, "Radar", last edited 5 December 2026: https://gta.wiki/w/Radar . In Grand Theft Auto V "when the player goes inside any accessible building, the interior floor plan is displayed". A target on another level shows a small up or down arrow. The page gives no timings. No game footage was watched, so every duration below is chosen.

**How real indoor maps look and behave**

- City of Waterloo, RIM Park indoor map, undated PDF: https://www.waterloo.ca/media/lqwmsdts/rim-park_indoor_map.pdf . It shows main and upper levels, pale corridors, grey areas closed to the public, coloured named rooms, lettered entrances, washroom and lift symbols, and stairs labelled "DN". This is the approved local reference for the drawing style.
- Apple, "Explore airports or malls in Maps on iPhone": https://support.apple.com/guide/iphone/explore-airports-or-malls-iphd3705ff4e/ios . One button shows the current floor, such as L1, and leads to the others.
- Google Maps Help, "Use indoor maps", undated: https://support.google.com/maps/answer/2803784 . Floors are chosen from a column at the lower right of the map.
- Android Police, 18 October 2026: https://www.androidpolice.com/google-maps-indoor-maps-to-navigate-inside-buildings/ . Tapping a floor number switches the plan.
- University of Waterloo Library, clickable floor plans, 2026: https://clickable-floor-plans.lib.uwaterloo.ca/ . The visitor picks a building, then a floor. Dana Porter lists Lower, Main, 3 and 6 to 10.

**Data conventions**

- OGC Indoor Mapping Data Format 1.0.0, document 20-094, approved February 2021: https://docs.ogc.org/cs/20-094/Unit/index.html . Rooms, walkways, stairs, lifts and non-public space are separate unit types. An opening is a line as wide as the door. A lift car has one footprint repeated on each level it serves.
- OpenStreetMap, "Simple Indoor Tagging", revised 27 July 2026: https://wiki.openstreetmap.org/wiki/Simple_Indoor_Tagging . It separates rooms, corridors, areas and walls, and gives each a level.

**Floors and facilities on campus**

- University of Waterloo Facilities, floor plan index: https://uwaterloo.ca/facilities/floor-plans . It lists the real floor names, for example DC Basement, 1 to 3 and PH; MC Basement, 1 to 6 and PH; STC Basement, Midlevel Basement and 1 to 5. The drawings need a university login and are not used.
- University of Waterloo Accessibility, Davis Centre: https://uwaterloo.ca/accessibility/catalogs/building-accessibility/dc-wg-davis-computer-research-centre , copyright 2026. Floor 1 has washrooms in the north-east, south-west and north-west, and lifts in the north-west and east.
- Davis Centre first floor sheet, April 2016: https://www2.cms.math.ca/Events/winter17/DC-floor1.pdf . `campus-room-registry` already cites it for the lecture halls. It is the visual comparison for DC floor 1.

**In the repository**

- `design/specs/campus-building-registry.md` supplies building codes, levels, printed floor names and entrances.
- `design/specs/campus-room-registry.md` supplies room numbers, types, admission and polygons. Its production release is currently empty: `public/assets/things/campus-room-registry/release.json` holds a null revision and the reason "Room survey incomplete. No production release." This spec works without it and improves when it is released.
- `public/assets/campus.json` holds 127 surveyed room polygons under `rooms`, all in the Davis Centre. `src/davis.ts` builds DC rooms from them.
- `src/things/room-plates/maps.ts` already draws a printed Davis Centre plan for wall signs when the room registry has data. It draws from `room.marks` and is not a player map.
- `full-map-screen`, `city-map-data` and `landmark-interior-standard` have no spec yet. Their wishlist entries were used.

## Player experience

The player walks into the Davis Centre. The minimap has already changed from the campus map to a floor plan that turns with the camera: pale walls, dark green-grey corridors, stairs with treads and an up arrow, a lift symbol and a green EXIT tag. A small "1" at the bottom of the circle says which floor this is. On the stairs, the plan changes to floor 2 in the same frame that the game changes floors, and the "1" becomes "2".

The player presses M. The full map opens on the plan of the floor they are standing on, with north at the top and their arrow in place. The heading reads "Davis Centre · Floor 1". A column of buttons on the right reads 3, 2, 1, B from top to bottom. Button 1 is yellow because the player is on it. The player presses 2, sees the second floor at the same scale and position, and finds DC 2306. Their arrow is now hollow, because they are not on that floor. Selecting the room shows its number, its type if known, and its floor.

With a route active, a light blue line leaves the arrow, crosses the atrium and stops at the lift, where a tag reads "↑ 2". Button 2 in the column has a blue bar. Pressing it shows the rest of the line, from the lift to the destination. When the player rides up, the minimap shows that second part without being asked.

The **Campus map** button returns to the outdoor map. From there, a pin placed on any mapped building offers **Floor plan**, so floors can be studied before arriving. The building is the one whose footprint holds the selected point, because the pin itself moves to open ground. Looking at another floor or building never moves the player and never unlocks anything.

## Behaviour and numbers

### Where the plan comes from

`tools/things/indoor-floor-maps/pack.mjs` runs during the build. For every venue in `plan.layouts` with `visit` set, and every level returned by `storeys(layout)` in `src/levels.ts`, it creates the `Room` and calls `buildInterior`, as `tests/world.mjs` already does. It then reads that room, including its door plates. It reads no picture, no PDF and no separate drawing. The room registry adds names, types and admission only.

Coordinates are stored in the room's own frame as whole centimetres, with the room's origin, yaw and floor height. Rounding moves a point by at most 0.5 cm on each axis, or 0.71 cm in total. At the largest map scale of 14 CSS pixels per metre that is 0.10 pixel.

A collision barrier is stored as a **wall** when all of these hold:

- its two ends are different points;
- its top is at least 2.0 m above the floor. This is chosen because it is above the 1.74 m body height that `navigation` uses;
- its base is at most 1.2 m above the floor. This is chosen so a header over a doorway is not drawn as a wall;
- if it came from `block()` rather than `wall()`, its top is also within 0.3 m of the storey height. A `block()` barrier can be recognised because `Bounds.box` gives its four lines a shared `partition` value. The limit is chosen to keep tall shelving out of the wall layer.

A round barrier, whose two ends are the same point, is stored as a **post** with its radius if it meets the two height rules. Every other barrier with a top at least 0.4 m above the floor is stored as **furniture**. The 0.4 m limit is chosen to be just below seat height. A barrier is listed in every grid cell that it touches, so the pack counts each object once. Extracted totals are 82,793 wall segments, 1,440 posts and 80,227 furniture lines. Of the furniture, 6,056 lines are sides of boxes taller than 2.0 m that stop short of the ceiling.

Collision barriers are the source, not `room.marks`, which today's radar draws. The two agree for most walls: 1,546 m of 178,872 m of wall (0.9 %) is more than 0.9 m from any mark. The clear omissions are few. On OPT floor 3, four walls, 7.3 m and 11.1 m long, stand around an eight-sided floor opening. The nearest mark is 3.5 m to 5.8 m away. The current radar draws neither them nor the opening, because it ignores `floorVoids`.

Two kinds of line are not in the room's own barriers and need their own rule:

- **Outer walls.** On an entrance floor `shell()` leaves them out, because `phys.walls` already holds them. The plan draws the outline as the outer wall on every floor, and cuts a gap as wide as the door at each entrance, outlet, passage and joint. `openings(layout, level)` in `src/joints.ts` already returns all of these with position, direction and width.
- **Door leaves.** They are in `phys.movingDoors` and `homeDoors`, not in the room. The plan does not draw them. Every doorway is therefore a gap, even when its door is locked.

Each floor also stores:

| Layer | Source in the room | Extracted count |
|---|---|---|
| Outline | `outer`, `annexes` | 346 floors, 5 annexes |
| Openings in the floor | `holes`, `floorVoids`, with repeats removed | 156 and 405 before removal |
| Stairs | `stairs`, with direction, width, landing and curve | 2,492 entries, of which 539 have no `level` |
| Lifts | `elevators`, with name, stops and peer building | 255 entries on 181 floors |
| Exits | `layout.doors` on `entranceLevel(layout)`, and `layout.outlets` on the level each one records | 377 and 28 |
| Links to other buildings | `plan.paths` and `layout.joints` | 13 passages, 76 joint records |
| Room names | room registry, then door plates, then zones | about 1,380 distinct building, level and number sets |
| Washrooms | room registry type, then sign text | 90 signs on 30 floors of 15 buildings |

A `stairs` entry without a `level` joins `lower` to `upper`, or to `lower` + 1 when `upper` is empty, and is drawn on both floors. The other 1,953 entries name one level. They are the half flights of a stair that turns, raked aisles and stage steps. The pack joins entries whose ends meet in plan and height. A chain that reaches the height of another storey is a stair between floors, and all its parts are drawn on both. The lower floor shows an up arrow and the upper floor a down arrow. Dana Porter's stairs are built this way, with a half landing at 8.975 m between floors at 6.79 m and 11.16 m. Any other entry is drawn as treads without an arrow or badge.

The entrance level is floor 3 in RCH, floor 2 in LIB, PAC, E5, CGR and UTD, and floor 1 elsewhere. The 28 outlets are doors on other levels that also lead outside, for example on E3 floor 2, NH floor 0, SLC floor 0 and MC floor 2. The player can leave through them, so they are exits too. Today's radar tags only the ground floor's entrances. A fire door that the game does not build is not drawn.

Washroom sign text must match `washroom`, `restroom` or the whole word `toilet`, with or without a plural. The word `toiletries` on a shop sign must not match. Several signs at one washroom make one symbol when they lie in the same region. The Davis Centre page lists three floor 1 washrooms, and `room-plates` lists DC 1934 and DC 1935 as washrooms, but the built interior has no washroom sign without the room registry. The map shows no symbol there. The report lists the building under "washroom known, not signed" for the owner of that interior. The map never adds a symbol for a room that the player cannot find.

### Finding the rooms

A room polygon from a released `campus-room-registry` revision is used first. In the Davis Centre the 127 polygons of `campus.json` come next, on floor 1 only, and give the room number and name. Everywhere else the pack derives regions:

1. Paint the outline minus floor openings on a 0.10 m grid, then paint the walls. This is chosen because it is a third of the 0.30 m body radius.
2. Close each doorway recorded by `room-plates` in its `thresholds` data. That data is recorded only for rooms whose `gfx` object was added to the exported `fieldwork` set, so the pack adds it before it creates the room. Also close each outline opening.
3. Extend every remaining free wall end along its own direction. If it meets another wall between 0.6 m and 2.6 m away, close the gap. The limits are chosen to span a single door and a wide double door.
4. Collect connected regions of at least 1.2 m². The minimum is chosen to be smaller than a one-person washroom.
5. Name a region from the zone centre inside it, and from any numbered plate whose point 0.6 m behind the plate face lies inside it.
6. Mark an unnamed region as circulation if it touches a stair end, lift, exit or passage end, or is larger than 60 m². The area is chosen because a common two-bay office is smaller.
7. Remove each closing from step 3 that has circulation on both sides, and join those regions. This removes false cuts across corridors.

A headless prototype of steps 1 to 5 by the author of this spec produced 7,622 regions, 1,005 of them named in non-shop buildings. It drew recognisable plans for DC 1, MC 4 and PSE 1, but some MC 4 rooms still leaked into the corridor. Leaks must therefore be handled:

- A region that receives two different room numbers is **unresolved**. It is filled as circulation, and each number is printed at its own door.
- A small unnamed region is filled as closed space and has no text.
- A region never crosses a wall, so an unresolved region is a missing colour, never a false wall.
- `tools/things/indoor-floor-maps/overrides.json` may give a region the correct number, or add one closing line, with a source and a date. It cannot add, move or delete a wall.

If the registry polygon and the wall region disagree by more than 0.5 m along any edge, the wall region is drawn. The report lists both by room ID. The limit is chosen to exceed the usual plate and wall thickness. The same rule applies to the Davis Centre polygons.

Room types come only from the registry. Until it is released, a region has the type "lecture hall" or "laboratory" only if its zone name or plate says so, and otherwise has no type and the corridor or closed colour.

### Keeping the plan true

Each floor stores its wall and post list. When `Interiors.rendered` reports a room, the runtime compares that list with the live barriers. Both counts must be equal, and every live wall must have its own stored wall with ends, base and top within 0.02 m, in either end order. The tolerance is chosen to be four times the rounding error on one axis. A hash of the rounded values must not be used: 131,158 of 672,824 extracted coordinates (19 %) lie exactly half way between two centimetres, so one different last bit in another browser would change the hash. The comparison ignores `breached`, so it does not matter whether damage has already been applied.

- If they match, the stored plan is used.
- If they differ, both maps draw that floor from the live room, using the wall rules above. Room names stay only where the stored region boundary still lies within 0.05 m of a live wall. The mismatch is written once to the console with building, level and counts.

`Interiors` calls each `rendered` listener without protection, so an error in this one would stop the room from loading. The listener must catch its own errors and fall back to today's drawing. At its start the module also visits every room already in `rooms.live` and its `layers`, as `room-plates` does. The comparison has not been timed. Milestone 2 must time it for PAS 1, the floor with the most walls, and split it over several frames if one frame would take more than 2 ms.

A wall whose live barrier has `breached` set is drawn as a gap, from the next map draw. It closes again when `breached` is cleared. `damage-model` sets this flag today only on the removable furniture and outer parts in its own catalogue. It does not register the walls inside a building, so no partition can be broken yet. The damage service cannot say which barrier is broken on a floor that is not loaded, so such a floor shows the intact plan.

### Files and size

The pack writes one content-hashed JSON file per building and one `manifest.json` to `assets/things/indoor-floor-maps/` in the build output, as the `navigation` pack does. They are not committed under `public/`. The manifest lists building ID, code, name, footprint, bounds, levels, wall counts and file names. It is needed because `plan.layouts` holds only the areas that are loaded at run time.

A trial pack with outline, openings, walls, posts, furniture, stairs, lifts and room signs was 2,686,513 bytes of JSON, or 830,088 bytes with gzip level 9 for each building. The largest building was 44,679 bytes compressed and the largest floor, PAS 1, was 17,511. Region polygons and names were not in it. The limits, chosen with room for those, are 1,600,000 bytes for all files compressed, 80,000 for any building, 32,000 for any floor and 40,000 for the manifest. If milestone 1 measures more, furniture lines are merged first. Walls are never left out.

The build always builds the 346 rooms, because the walls are the input. It then reuses the regions of a floor whose input and pack version are unchanged. The cache is in `node_modules/.cache/indoor-floor-maps`, which git already ignores. In Node on the authoring computer, building the rooms took between 6 and 10 seconds, and the author's full prototype took about 37 seconds. The chosen limits are 60 seconds with an empty cache and 15 seconds with a full one. The capture harness makes a new build for every capture and stops after 90 seconds without progress, so the cache must be shared by those builds.

### Minimap

- The plan follows the active room. It uses the existing scale of 3.16 radar units per metre in buildings and 6.4 in shops. The radar is 208 units wide, so it shows 65.8 m across in a building and 32.5 m in a shop. It still turns with the camera.
- It is drawn about every 1/30 second, as `src/main.ts` already does.
- The floor changes in the same draw as `rooms.active`. There is no fade, which would show two sets of walls at once.
- The nearest exit is chosen from the entrances and outlets of the floor.
- A floor pill sits on the vertical centre line with its middle 14 CSS pixels above the bottom edge of the circle. It is 18 pixels high, at least 22 wide, with 12 pixel bold text. On a circle smaller than 100 pixels it is 14 high with 10 pixel text. A shop with one floor has no pill. Linden Square is the only shop with two.
- The pill uses the marks of the lift panel in `src/lift.ts`: B for level 0, and in STC B for −1 and MB for 0. Otherwise it is the level number. The printed names from `campus-building-registry` are not used here. They are long, such as "Central Complex 1st Floor", and in STC they call level 0 "Basement", which disagrees with the lift.
- The nearest exit and nearest lift keep their existing tags and edge clamping. The nearest washroom within 32.9 m, the visible radius, gets a 16 pixel washroom icon. 32.9 m is 208 ÷ 2 ÷ 3.16. It is not clamped to the edge, because a third tag would cover a 76 pixel touch circle.
- Room names are not printed on the minimap. A 3 m office is 6 pixels wide on the 132 pixel circle: 3 × 3.16 × 132 ÷ 208 = 6.0. The location text below the circle already names the room.
- On a bridge the existing drawing with both end labels is kept. The bridge flag is tested first, because `rooms.active` can still hold the last room there.

### Full map

**Opening.** If a room is active, M opens the plan at the player's building and floor. If the player is on a bridge or outdoors, it opens the campus map as today. The bridge is tested first, with `phys.passage`. The game stays paused while the map is open, as today.

**Scale.** For a map of S by S CSS pixels, reserve 60 pixels on the right for the selector. The fitted scale is the smallest of:

- 0.96 × (S − 60) ÷ width;
- 0.92 × S ÷ height;
- 12 pixels per metre.

Width and height are the north-aligned bounds of all floors of the building together. All floors therefore share one scale and one centre, and stairs line up when the player changes floor. The plan is centred at ((S − 60) ÷ 2, S ÷ 2). North is up.

| Building | Bounds (m) | Scale at S = 388.8 | Scale at S = 213.2 |
|---|---|---|---|
| DC | 161.87 × 141.50 | 1.950 | 0.909 |
| SLC | 78.10 × 176.14 | 2.031 | 1.114 |
| LIB | 65.92 × 65.92 | 4.788 | 2.231 |
| MC | 84.84 × 101.07 | 3.539 | 1.733 |
| DWE | 163.95 × 102.29 | 1.925 | 0.897 |

S = 388.796875 at a 960 × 540 window and 213.1875 at a 480 × 320 touch window are sizes measured by sibling specs. The lowest fitted scale of any building is DWE's 0.897. A shop of 7 × 13.4 m turned 26.5° from north has bounds of about 12.2 × 15.1 m and would fit at 23.7, so the limit of 12 applies to it.

**Zoom.** The plus and minus buttons and keys change the scale by a factor of 2. One wheel notch changes it by 1.2 around the pointer. A pinch follows the finger distance. The range is from the fitted scale to 14 pixels per metre. The maximum is chosen because a 3.5 m office is then 49 pixels wide, enough for "4018E" at about 34 pixels. If the fitted scale is 12, the range is 12 to 14. Dragging pans, and at least 25 % of the plan stays inside the map. The keyboard moves the existing `ui-cursor` ring over the plan with the arrow keys, and Enter selects the region under it. When `full-map-screen` provides its own zoom, it passes scale and centre here and these controls are removed.

**Text.** Room numbers use Inter 600 at 12 CSS pixels and leave out the building code, which is in the heading. A name is drawn only if its box plus 2 pixels on each side fits inside its region and overlaps no earlier name. The order is: selected room, route destination, lecture halls, food and services, then larger area first. At most 80 names are drawn, which is chosen to be above the 46 zones of MC 4.

**Symbols.** Exit, lift, washroom, stair direction and link badges are 16 CSS pixels at every scale. If two badges overlap, the earlier one in this order stays and the other is hidden until zoom separates them: route, exit, lift, link, washroom, stair. Stair treads are part of the plan and are never hidden.

**Player arrow.** On the player's own floor it is the existing yellow arrow. On another floor of the same building it is a hollow outline at the same place. In another building it is absent.

### Floor selector

The selector lists the levels the building has, highest first. LIB lists 10, 9, 8, 7, 6, 3, 2, 1: floors 4 and 5 do not exist in the game's list, so they are not shown disabled. Its eight floors are the most. Fifty buildings and one shop have more than one floor. A venue with one floor shows no selector. The cells use the lift-panel marks described for the pill, and the printed floor name is the accessible name when the registry has one.

- Each cell is 44 × 44 CSS pixels, the `ui-framework` target size. The column is 8 pixels from the right edge and centred vertically. Cells touch each other.
- The number of cells that fit is the whole part of (S − 16) ÷ 44. At 388.8 it is 8, so LIB fits. At 280.8, the map size at 844 × 390, it is 6. At 213.2 it is 4.
- If the floors do not fit, the first and last cells become up and down arrows and the cells between show consecutive floors around the viewed floor. At 213.2 that is two arrows and two floors. An arrow moves the viewed floor by one and is dimmed at the end.
- The viewed floor has a yellow fill with dark text. The player's floor has a 6 pixel yellow dot at its left. A floor with part of the route has a 4 pixel light blue bar on its right.

**Input timeline.** A pointer press darkens the cell in the next frame. Release inside the cell switches the floor in the same frame. Release outside, a second finger, or a cancelled pointer does nothing. Holding does not repeat. Page Up and Page Down view the next floor up or down; key repeat moves one floor per repeat and stops at the ends without wrapping. Home returns to the player's floor when focus is on the map. Tab reaches the selector as one group, arrow keys move inside it, and Enter or Space selects. Digits 0 to 9 keep their present meaning when the plan opened first: a digit starts fast travel to that destination at once. They do nothing in a plan opened with **Floor plan**, because the existing map code ignores digits in a sub-page.

**Leaving.** Escape or M closes the map if the plan opened first. If the player came from the campus map with **Floor plan**, Escape or M returns to the campus map, then closes on the next press. That uses `Ui.mapSubview`, which allows one sub-page at a time. The **Campus map** button in a plan that opened first just shows the campus map. Reopening always starts from the player's present position. The last viewed floor is not saved.

**Selecting.** A press and release with less than 6 pixels of movement selects the region under it. The existing `#pinTravel` area shows number or name, type and floor, with its **Travel** button hidden. The other values are:

- type is omitted if unknown;
- "Staff only" appears only if registry admission is `no`;
- unknown admission is shown as nothing, never as public;
- residential rooms are drawn closed, have no number and cannot be selected. Only the registry type `residential` marks one. Until it is released no room has a type, but an unnamed bedroom is already closed space without text.

Selecting on a plan does not place the outdoor travel pin, because the pin accepts outdoor points only. When `waypoints-and-gps-route` exists, it adds its own **Set route** command for the selected room.

**Links.** A passage or joint shows a badge with the other building's code and floor, such as "MC 3". Selecting it changes the plan to that building and floor. A lift with a peer building does the same.

### Route floor by floor

The map draws an itinerary from `navigation`. It does not search for one. Nothing in the game gives the player a route today: `waypoints-and-gps-route` is not built. Until it is, a route comes only from the `?qa` page, which calls `walk.navigation.service.plan(…)` and passes the handle to `setRoute`. Each section has a kind, two points, a support key and sometimes a destination support.

- A `floor`, `door` or `landing` section with support `room:<building>:<level>` is drawn on that floor.
- A `steps` section, and any section with a `flight:` or `landing:` support between two floors, is drawn on both the last floor before it and the first floor after it. It counts in neither floor's length.
- A `lift` section draws no line. It puts a badge at the lift on both floors.
- A `passage` section is drawn on the linked floor of both buildings.
- A `ground` section is drawn on the campus map, and on the plan of the entrance floor up to 10 m from the door.

The line is 4 CSS pixels wide on the full map and 3 on the minimap, light blue with a dark casing 1 pixel wider on each side. The part before `handle.metres` is removed. The owner of the route must call the service's `advance` as the player moves; `navigation` does this for residents only. The map never changes the handle. At the first point of the steps or lift that leaves a floor, a badge shows an arrow up or down and the target floor name, such as "↑ 2". At the last point of those steps, or at the lift on the new floor, the badge names the floor it came from, such as "from 1". The destination is the existing pin shape in light blue.

On the full map only sections of the viewed floor are drawn. Blue bars in the selector show which other floors have a part. Selecting a leaving badge switches to its target floor.

**Worked example.** The planner's own route functions were run headlessly, using the method in `tools/things/navigation/rooms.test.mjs`. The start is at the west edge of DC 1350, east −3.501784542, south −332.446846123. The goal is the Concourse lift on floor 2.

| Route | Total | Floor 1 | Between | Floor 2 |
|---|---|---|---|---|
| Shortest | 78.46 m | 78.46 m to the lift | lift | 0 m |
| Lift unavailable | 100.33 m | 82.87 m | 7.44 m of stairs | 10.03 m |
| Step-free | 78.56 m | 78.56 m to the lift | lift | 0 m |

With a 388.8 pixel map at the fitted scale, the start is at (225.0, 120.3), the Concourse lift badge at (164.0, 170.3) and the foot of the chosen stair at (155.9, 172.3). The stair top on floor 2 is at (162.4, 185.3).

A route between buildings works the same way. From MC floor 4, lift North A, to the Marketplace lift on SLC floor 2, the planner gives 173.59 m: a lift to MC 3, 61.07 m on MC 3, 59.96 m through both doors and the bridge, and 52.55 m on SLC 2.

### Performance and memory

There are no scene draw calls and no triangles. Walls are grouped into one `Path2D` for each 16 m square and line weight. A square is drawn only if its stored bounds meet the visible circle or map.

| Measure | Laptop, 1280 × 720 | Phone, 844 × 390 |
|---|---|---|
| Indoor minimap draw, 95th percentile | 1.0 ms | 2.0 ms |
| Full map floor switch, 95th percentile | 12 ms | 20 ms |
| Memory, including the plan canvas | 14 MiB | 8 MiB |
| Added scene draw calls and triangles | 0 and 0 | 0 and 0 |

The first row equals the time cap that `performance-budget` gives a new item, 1 ms on laptop and 2 ms on phone. The rest are chosen. None is measured, because no plan drawing exists yet. The item registers its cost with `registerCost`, as `campus-room-registry` does. The plan canvas uses at most two device pixels per CSS pixel. At 1280 × 720 the map is min(0.86 × 720, 0.65 × 1280) = 619 pixels, so the canvas is 1,238² × 4 bytes = 5.85 MiB. It is released when the map closes. At most four buildings stay decoded; the oldest is removed first, but never the active or viewed one.

## States and edge cases

- **Manifest missing or invalid.** Setup must not wait for the manifest or fail with it. In `feature-modules` one failed setup stops every feature, and the game shows its loading error. The minimap uses today's `Hud.indoor` drawing. The full map shows today's campus map with no **Floor plan** button. The game starts normally. The manifest is requested again at the next room load, no more than once in 30 seconds.
- **Building file still loading.** The minimap uses today's drawing until it is ready. The full map draws the live room if it is loaded; otherwise it shows the building outline and "Loading floor plan". After 8 seconds it shows "Floor plan unavailable" and a retry button. Both texts need English and French entries in the module's own message rows, as `touch-hud-layout` has. The heading uses the existing `map.location.floor` text with the lift-panel mark, and the exit tag the existing `map.radar.exit`.
- **Late result.** Each request carries the building ID and a view number. A result for a building that is no longer viewed goes to the cache and does not change the screen.
- **Room unloads while the map is open.** The stored plan stays. The player arrow uses the last pose.
- **Player between floors.** The game's `rooms.active` decides the floor. The map does not guess from height. On curved or long stairs the plan changes when the walls change.
- **Map paused.** `Hud.map` draws again only when it opens or its size changes. While the map is open, this item draws the plan itself after a floor change, a route event or a loaded file.
- **Split floor or gallery.** `fullStack` buildings keep several layers visible in the world. The minimap still shows only the active layer, and floor openings are drawn dark.
- **Joined wings.** If `room.joined` is set, both rooms are drawn, as today. The full map shows the joined building's floor as an outline with a link badge.
- **Below ground.** STC has levels −1 and 0. Order comes from the level number and the text from the lift marks, so B is below MB.
- **Fast travel or reload indoors.** The first draw after `rooms.active` changes uses the new floor. No old plan is visible for a frame.
- **Lift ride.** The old floor stays until `Interiors.choose` enters the new room. The minimap then changes once.
- **Shop inside a building.** The shop is its own venue. Its plan shows at 6.4 scale, and the full map opens at the shop.
- **Route invalidated.** When a handle has no route, the line, badges and blue bars disappear in the next draw. The new line appears when a result with the current generation and revision arrives. An older result is ignored.
- **Route to a floor that is not loaded.** `navigation` searches loaded rooms only today. The map draws the sections it receives and does not invent the rest. `campus-indoor-route-network` removes that limit.
- **Route passes the same floor twice.** All its parts on that floor are drawn. Badges are placed at each change.
- **Cancelled route.** The line is removed on both maps in the next draw.
- **Doors.** An opening is a gap in the wall, as built. A locked door is also a gap, because door leaves are not part of the plan. The map does not claim that a room is open.
- **Residences and staff areas.** Walls are drawn, because the player can see them from outside or when breaking in. Names and numbers follow the selection rules above.
- **Destroyed wall while the map is open.** The game is paused, so a wall cannot break. A wall broken earlier is a gap when the map opens.
- **Glass.** A glass wall with a collision barrier is a wall. A glass door is a gap.
- **Weather, night and season.** These have no effect. Both maps are always fully lit.
- **Window resize or text size change.** The scale is computed again. The viewed floor, centre and selected room stay. Larger text may hide some names but never moves a wall.
- **Reduced motion.** There is no animation to remove.
- **Module stop.** `walk.things.stop` stops all features together, not this one alone. The item then removes its canvas, selector, button, listeners, requests and hooks. The next minimap draw is today's drawing. A restart rebuilds from `rooms.active` and the current route, and it holds one set of listeners.
- **Saved game.** Nothing is saved. A room that a mission hides is not shown until that mission's owner gives permission through `setHidden`.

## Interfaces

**New code.** Runtime code goes in `src/things/indoor-floor-maps/`, tools in `tools/things/indoor-floor-maps/`, and generated data in the build output. The module registers through `feature-modules` as `indoor-floor-maps`. Its `requires` list is `ui-framework`, `campus-building-registry`, `campus-room-registry`, `navigation`, `map-icon-set` and `localized-text-system`. All exist today. The list is needed because `ctx.get` throws for an ID that is not in it. An installed service may still have no data, which is the case each fallback below covers.

```ts
interface FloorPlans {
  status:'loading'|'ready'|'unavailable'|'stopped'
  building(id:number, signal:AbortSignal):Promise<BuildingPlan>
  at(id:number, level:number, east:number, south:number):Region|undefined
  show(id:number, level?:number):boolean
  view():{building:number, level:number, scale:number, centre:[number,number]}|undefined
  setRoute(owner:string, handle:Handle|undefined):()=>void
  setHidden(owner:string, regionIds:string[]):()=>void
  subscribe(fn:(event:{type:'view'|'select'|'mismatch', building:number, level:number, region?:string})=>void):()=>void
}
```

`setRoute` accepts one owner at a time and throws for a second. Its cleanup restores nothing older. `building` rejects an unknown ID. `setHidden` throws for a region ID that is not in the manifest's building. An error in one `subscribe` listener is logged and does not stop the others or the drawing. `show` returns false for an unknown building or level and changes nothing. The arrays returned are frozen.

**Changes to existing code**

- `src/hud.ts`, `drawRadar`: add `bindIndoor(draw)`. The bound function receives the context, player, yaw, room and bridge state, and returns true if it drew the plan. False runs today's `indoor`. The `label` function is now local to `indoor`; move it out so that EXIT and lift tags keep one implementation. `indoor` stays as the fallback and is not deleted.
- `src/hud.ts`, `map` and `dropPin`: add `mapSurface`, an optional object with `draw`, `pick` and `canvas`. While it is set, the campus canvas, pins and scale bar are hidden, and clicks go to `pick`.
- `src/hud.ts`, `pins` and `orientPin`: both read every `button` in `#chart` and expect exactly the ten travel buttons. An eleventh button there would throw an error when the map opens. Change both to `button[data-place]`.
- `index.html` and the map CSS: `#chart` gains one container with a canvas, a selector group and a **Campus map** button. The rules for `#chart button` become `#chart button[data-place]`, because they would move and shrink the new buttons. `#pinTravel` gains one **Floor plan** button.
- `src/things/ui-framework/map.ts`: pass arrow, Enter, Home, Page Up, Page Down, plus and minus keys to `mapSurface` while it is set and the weather page is closed. This must happen before the lines that return for a repeated key, an open sub-page, or Enter away from the campus canvas. Otherwise key repeat and every plan key after **Floor plan** would be lost. Enter on a button stays with the button. Escape, M, Tab and digits keep their present code.
- `tools/build.mjs`: call `pack(out)` after the navigation pack, only if the pack file exists, as that line does.
- `src/main.ts`: add `floorPlans` to the `?qa` object `walk`, as `navigation` is added.

**Callers to check.** `Hud.draw` is called from `src/main.ts`. `Hud.map` is called there and by the resize code. The only observer of `bindMapDraw` is `map-icon-set`; that connection does not change. `room.marks` is written by the room builders, including `raked.ts`, `davis-halls`, `eng-atrium`, `stairs` and `theatre`. They need no change and marks stay for the fallback. The map tests in `ui-framework`, `map-icon-set`, `tests/short-map-browser.mjs` and `tests/pin-clearance-browser.mjs` must pass unchanged with the campus map shown.

**Shared use**

- `campus-building-registry`: `localLabel` for the short name, and `levels` and `entrances` when the pack runs. At run time it answers only for areas that are loaded. If it has no answer, use `layout.b.ref`, `layout.b.name` and the lift names.
- `campus-room-registry`: names, type, admission and polygons at bake time by revision. Display names update at run time through `CampusRooms.open`, which throws while there is no release. Then use plates and zones.
- `map-icon-set`: `render('washroom',16,'standard',false)`, or `'contrast'` when that setting is on. Its catalogue has no stair, lift or exit symbol, so this item draws those three. Its campus adapter already hides indoors and stays unchanged.
- `navigation`: reads `Handle.route`, `metres`, `generation`, `revision` and events. It never calls `plan`, `advance` or `cancel`.
- `city-map-data` and `full-map-screen`: when built, they use `building`, `show` and `view`. Their owner may replace the zoom controls and the **Floor plan** entry point. The plan data remains owned here.
- `minimap-radar`, `phone-maps-app`, `room-and-building-finder` and `waypoints-and-gps-route` may use the same service, with no second copy of the data.
- `landmark-interior-standard`: a new interior needs no map work. Its walls, plates, stairs and lifts appear at the next build.
- `room-plates`: its printed wall plans may read these files later. That is not part of this item.

Under `?qa`, `walk.floorPlans` exposes `view`, `show`, `setRoute`, the last draw times, the comparison result for each live room, `rect(name)` for the CSS rectangle of a badge, cell or region, and `bypass(on)`. `bypass(true)` removes this item's drawing and hooks and shows today's radar and map; `bypass(false)` restores them. It is also the `control` function for `registerCost`.

## Coverage

Every one of the 211 venues and 346 floors has a stored plan. There is no sample set. This includes campus, the uptown and other city shops, and any Kitchener venue that is enterable at build time. A venue added later is included by the same loop and fails the build if its plan cannot be made.

| Part of the request | Where it is covered | Owner of the rest |
|---|---|---|
| Inside a mapped building, the minimap switches | Milestone 2, all venues | none |
| The full map switches, with a floor selector | Milestone 3, selector in 50 buildings | general map zoom: `full-map-screen` |
| Rooms and corridors | Milestones 1 and 3 | exact room survey: `campus-room-registry` |
| Stairs, lifts and exits | Milestones 1 to 3 | building them: each interior |
| Washrooms | 90 signs on 30 floors | unsigned washrooms: each interior |
| The route continues floor by floor | Milestone 4 | making routes: `navigation`, `campus-indoor-route-network` |
| Same sources, never disagrees with the walls | Milestone 1 and the run-time comparison | none |

The report `tools/things/indoor-floor-maps/report.json` lists, for each floor, the wall count, named, unresolved and closed regions, rooms with no region, washrooms known but not signed, floors in the Facilities index that the game does not have, and registry disagreements. Unresolved regions are accepted until the room registry is released. A missing floor, wall, stair, lift, exit or signed number is an error.

Bridges use the current drawing. Outdoor areas, parking structures without an interior and transit vehicles have no plan.

## Art direction

The plan follows the RIM Park sheet's order of emphasis: walls first, then public rooms, then symbols, with closed space quiet. It uses the game's dark map colours so that the campus map and the plan look like one map. Colours other than the existing ones are chosen. The contrast figures use the WCAG relative luminance formula.

| Element | Colour | Contrast with text #f3fcf6 | Contrast with route #7fd4ff |
|---|---|---|---|
| Outside the building, floor openings | #1c2928, existing | 14.36 | 9.14 |
| Corridors and open public floor | #465755, existing | 7.28 | 4.63 |
| Lecture halls, classrooms, labs, study | #38506b | 7.94 | 5.05 |
| Food, shops, services, recreation | #6b4f35 | 7.18 | 4.57 |
| Washrooms | #1f6470 | 6.44 | 4.10 |
| Closed, staff, residential, unnamed | #2b3638 | 11.89 | 7.56 |
| Stair body, treads #e4c77d | #806e47, existing | 4.73 | 3.01 |
| Exit tag | #207259, existing | 5.55 | 3.53 |

Walls are #c7cebf at 2 CSS pixels, square-ended, with at least 4.18:1 contrast on every room fill. The outline is #bdc8b9 at 2 pixels. Furniture is #697b73 at 1 pixel and never crosses a label. The lift is a dark up-and-down arrow on a yellow #ffcf36 square. Exits use the word EXIT or SORTIE. Stairs always show treads and an arrow, so colour is never the only sign of anything. The route has a dark casing where it crosses stairs, because its contrast there is only 3.01:1.

Text is Inter from `ui-framework`. Nothing glows, pulses or has a gradient, shadow or paper texture.

Review DC floor 1 beside the April 2016 sheet for room arrangement, and beside the RIM Park sheet for legibility. The dark palette and the missing penthouses are accepted differences.

There is one level of visual detail. The phone and laptop draw the same shapes at the same map size.

## Milestones

```json
[
  {
    "title": "Floor plans baked from the built interiors",
    "goal": "Every enterable floor has a stored plan made from its own collision walls, with rooms, stairs, lifts, washrooms, exits and links, and a report proving that it matches."
  },
  {
    "title": "Minimap floor plan with the current floor",
    "goal": "Indoors, the minimap draws the stored plan, follows the player between floors, names the floor, shows broken walls and falls back safely."
  },
  {
    "title": "Full map floor plan and floor selector",
    "goal": "The full map opens on the player's floor, switches among all floors by pointer, touch and keyboard, and shows and selects named rooms."
  },
  {
    "title": "Route across floors and complete coverage",
    "goal": "An active route is drawn floor by floor with stair, lift and bridge changes, and every venue passes the final map, performance and restart checks."
  }
]
```

## Acceptance checks

None of these checks has been run. Unless a check says otherwise, use a capture-harness case with `when` set to `2026-12-19T12:00:00-05:00`, `sky` Clear and `seed` 12345. Desktop is 960 × 540 and touch is 480 × 320, both at device scale 1. The minimap is then 132 and 76 pixels, and the map 388.8 and 213.2 pixels.

"DC pose" means `walk.go(-3.501784542, -332.446846123, -1.107774076, 0.12)`, which enters DC floor 1. It lies in the "DC 1350" zone. To start on another floor, call `walk.rooms.load(layout, level)` and `walk.rooms.enter(room)`, wait for `room.ready`, and set the position.

**Live page** marks a check that must run in Playwright on an ordinary `?qa` page. The harness stops the clock and `performance.now`, groups file requests, and accepts no Page Up, Page Down, Home, plus or minus key, so it cannot test timing, slow files or those keys. All checks run on the Apple silicon Mac mini with files in the repository. Checks 1 to 7 need only Node.

**Milestone 1**

1. The pack writes 211 venues and 346 floors with no error. If the world has changed since commit 89bf1f55, the expected numbers are the count of `visit` layouts and the sum of their `storeys`. A venue missing from the manifest fails the build. `node tools/build.mjs` also works in the bare view fixture, which has no pack file.
2. For every floor, build the room again and compare in both directions. Every live barrier that meets the wall rules has a stored wall with both ends within 0.01 m, and every stored wall has a live barrier. Missing 0, extra 0. At commit 89bf1f55 there are 82,793 walls and 1,440 posts. DC 1 has 483 walls, MC 4 has 643 and PAS 1 has 1,951.
3. Stored counts equal live counts: 2,492 stair entries, 255 lift entries on 181 floors, 377 entrances on entrance floors, 28 outlets on their own levels, 13 passages and 5 annexes. The outline has a gap at each entrance, outlet and link. LIB floor 2 has both up and down arrows, and LIB floor 3 only down arrows. LIB lists 1, 2, 3, 6, 7, 8, 9 and 10. The DC Concourse lift lists 1, 2 and 3, and the Library lift 0 and 1.
4. For each floor, the set of stored room numbers equals the set of numbers on that floor's live door plates. Each is a region name or door text. A number may be on more than one floor: CPH 1342 is signed on floors 1 to 4. A room with two plates prints one region name. No region holds two numbers. The report gives the unresolved count for each building.
5. Exactly 90 washroom signs on 30 floors in 15 buildings are found, and each lies in or at the door of one washroom symbol. No "toiletries" sign makes one. DC has none and is listed as known but not signed.
6. Every edge of every derived region lies within 0.15 m of a stored wall, the outline, a floor opening or a recorded closing. This allows for the 0.10 m grid. In a test copy of DC 1, move one wall by 0.05 m: the comparison fails. Change every coordinate by 0.000001 m: it still passes. Remove a wall and check 2 fails.
7. All files are at most 1,600,000 bytes with gzip level 9, no building is above 80,000, no floor above 32,000, and the manifest is at most 40,000. Two bakes give identical bytes. An empty-cache bake takes at most 60 seconds and a full-cache bake at most 15.

**Milestone 2**

8. Normal player view at the DC pose, desktop and touch: the minimap shows the walls of DC 1350, the pill "1", one EXIT tag and one lift tag. The nearest exit is 19.56 m away, so its tag is 19.56 × 3.16 × 132 ÷ 208 = 39.2 pixels from the centre on desktop, within 1 pixel. The Concourse lift, 40.45 m away, is clamped inside the circle.
9. Wide view on OPT floor 3: stand at (−295.594, −657.168), 4.00 m from the middle of the 11.13 m wall that runs from (−293.607, −650.609) to (−290.010, −661.140). The wall and the opening behind it are on the new minimap, and absent after `bypass(true)`. The wall is 4.00 × 3.16 × 132 ÷ 208 = 8.0 pixels from the centre, within 1 pixel, at the angle of the collision wall.
10. Walk from DC floor 1 up the stair whose foot is at (−38.92, −305.79) to its top at (−35.60, −299.14). The plan and pill change together in the first minimap draw after `rooms.active` becomes floor 2. On a live page at 60 frames per second that is at most 50 ms later: up to 33.3 ms between draws plus one frame. No draw mixes the floors. Repeat with the Concourse lift.
11. Edge case: in STC the pill reads B at level −1 and MB at level 0. A one-floor shop has no pill, and its scale is 6.4. On SLC floor 0 the "BIKE CENTRE" outlet has an exit tag.
12. No built partition can be broken today, so set `breached` to true on one live DC floor 1 wall barrier from the live page, then to false. A gap appears in the next minimap draw and closes in the next one after the reset. All other wall pixels are the same.
13. Live page. Move one live barrier by 0.05 m in a test `rendered` listener that runs before this item's. The floor is drawn from the live room, one mismatch is logged, and the moved wall is on the map. Block the manifest with a Playwright route: today's radar appears, all other features start, and the game has no uncaught error. Return a broken building file: the room still loads.
14. Live page. During a 120 second walk through DC and MC at 1280 × 720 and 844 × 390, the indoor draw is at most 1.0 and 2.0 ms at the 95th percentile. The comparison for PAS 1 adds no frame part above 2 ms. Freeze the DC pose and compare scene calls and triangles with `bypass(true)` and `bypass(false)`: the difference is 0.

**Milestone 3**

15. Press M at the DC pose. The plan opens on floor 1 with north up, heading "Davis Centre · Floor 1" and cells 3, 2, 1, B from the top. The ten travel pins cause no error and are hidden. The player arrow is at (225.0, 120.3) and the Concourse lift at (164.0, 170.3), each within 1 pixel, on desktop. On touch they are at (104.8, 72.1) and (76.4, 95.4).
16. Reference comparison: capture DC floor 1 at 1280 × 720 beside the April 2016 sheet and the RIM Park sheet. DC 1350, 1351, the three circular rooms, the library and the atrium have the same arrangement. A reviewer who has not seen the code names one corridor, stair, lift and exit correctly.
17. Live page. Select 2 by pointer, touch, Page Up and Tab with Enter. Each switches to floor 2 at the same scale and centre, with a hollow arrow, and the player pose does not change. Release outside a cell does nothing. Hold Page Up: it stops at floor 3. Home returns to floor 1. Repeat Page Up after opening the plan with **Floor plan**. Last, open with M and press Digit 1: fast travel to the first destination starts, as today.
18. Edge case: open LIB. On desktop all eight cells are visible, each 44 × 44, and 8 × 44 = 352 fits in 388.8. On touch there are two arrows and two floors, and every floor can be reached. No cell overlaps the resume button or the safe area.
19. Live page. On MC floor 4, zoom to the maximum of 14. Room 4018E's name does not cross its walls. No two names overlap, and at most 80 are drawn. Select MC 4020A: number and floor appear, with no pin and no **Travel** button. A room of unknown type shows no type. A test plan with one region of type `residential` shows no number there, and the region cannot be selected.
20. At the DC pose, press **Campus map**, place a pin on SLC and select **Floor plan**. Floors 3, 2, 1 and B appear although `walk.rooms.live` holds no SLC room. Escape returns to the campus map, and Escape again closes the map. The campus map, pins and scale bar then match a capture made with `bypass(true)`, with a maximum difference of 2 per colour channel.
21. Live page. Delay the SLC file by 9 seconds with a Playwright route, view it, then switch to LIB after 1 second. LIB stays on screen when SLC arrives. Without the switch, "Floor plan unavailable" appears at 8 seconds, and retry works. Repeat in French: the exit tag reads SORTIE and the new texts are French.
22. Detail comparison: draw DC 1, MC 4 and PAS 1 at a 388.8 pixel map with the phone and laptop presets. At least 99.5 % of pixels differ by no more than 2 per channel. No wall, stair, badge or name differs.
23. Live page. Switch floors 100 times in PAS and MC. The 95th percentile is at most 12 ms on the laptop preset and 20 ms on the phone preset. Peak added memory is at most 14 and 8 MiB. After closing the map, the plan canvas is released.

**Milestone 4**

24. From the DC pose, plan a walking route to the Concourse lift on floor 2 with `bank` set to `unavailable`, a name that no lift has, and pass the handle to `setRoute`. Floor 1 shows a line from (225.0, 120.3) to the stair foot at (155.9, 172.3), with the badge "↑ 2". Floor 2 shows "from 1" at the stair top, (162.4, 185.3), and the line from there. Both floors show the stair part. Cells 1 and 2 have blue bars and 3 does not. Drawn lengths are 82.87 m, 7.44 m and 10.03 m, within 0.1 m, and total 100.33 m within 0.02 m. The line crosses no wall.
25. With the lift available, floor 1 shows 78.46 m, and the badge "↑ 2" is on the lift. With `stepFree` true it shows 78.56 m and no stair section. For the route of check 24, move the player and call the service's `advance` with the same points in 0.5 m steps. The travelled part disappears, and the minimap shows floor 2's part when the floor changes.
26. Edge case between buildings: freeze the game, load MC floor 4 and SLC floor 2 with `walk.rooms.load`, and plan from lift North A to the Marketplace lift. MC 4 shows only "↓ 3". MC 3 and SLC 2 both show the bridge. Lengths are 61.07, 59.96 and 52.55 m, within 0.1 m. Selecting the "SLC 2" badge opens SLC floor 2.
27. Invalidate a route, then send a test event with the old revision after the new result. The line clears in the next draw, only the new revision appears, and cancelling leaves no line, badge or bar. Repeat with the map open. Set a second route owner: it is rejected and the first stays.
28. Full coverage: for each of the 346 floors, load the room in the game and confirm a matching comparison. Draw the minimap at the room centre and the full map at the fitted scale. There are 0 mismatches, 0 blank plans and 0 errors. This also shows that the browser and Node build the same walls. Tile the 346 plans in labelled sheets for review, including every Kitchener venue. Unresolved regions are listed and accepted.
29. Indoors, with the map open and a route set, switch `bypass` on and off 20 times. Each `bypass(true)` restores today's radar and map. Then call `walk.things.restart()` once, which restarts every feature. Afterwards there is one canvas, one selector and one set of listeners, and the route owner can set the route again. The existing map, icon, short-screen and pin-clearance tests pass.
30. Record 60 seconds at 1280 × 720: enter DC, open the map, view all four floors, set the route from the `?qa` page, close the map, climb and arrive. Play it back once at normal speed. No frame shows a wrong floor, an old line or a map without walls.

## Out of scope

- Making routes, turn-by-turn text and recalculation belong to `navigation`, `waypoints-and-gps-route` and `campus-indoor-route-network`.
- Finding a room by typing its number belongs to `room-and-building-finder`.
- The rotating outdoor minimap, health display and mission blips belong to `minimap-radar`.
- Smooth zoom from the city to a building belongs to `full-map-screen`, and the outdoor vector map to `city-map-data`.
- The phone's map application belongs to `phone-maps-app`.
- Printed plans, room signs and wayfinding signs in the world belong to `room-plates` and `campus-wayfinding-signs`.
- Adding missing washrooms, floors, penthouses or rooms to an interior belongs to that interior and `landmark-interior-standard`.
- Fast travel to an indoor point, fog of war, live positions of other people, and a 3D floor view are not included.
