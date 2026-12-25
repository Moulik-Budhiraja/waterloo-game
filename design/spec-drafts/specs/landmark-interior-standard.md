# Standard for evidence-backed public interiors

## Summary

This item gives every landmark builder in Waterloo and Kitchener one way to turn evidence into an interior. A builder writes a plan file in which every room, wall, door and fixture cites a dated source or is marked as inferred. A shared tool fits that plan to the surveyed building, checks it, and compiles floors, zones, signs, washrooms, stairs, lift stops, counters and separately breakable parts. The game hands those results to the systems that own access, routes, interaction, damage and detail. The Waterloo Memorial Recreation Complex, already in the game, is the pilot. The item does not build the other landmarks, but audits all of them and blocks those that fail.

## References

All web sources were opened on 23 December 2026 unless the entry says otherwise.

### Local evidence

- **RIM Park indoor map**, City of Waterloo, undated: https://www.waterloo.ca/media/lqwmsdts/rim-park_indoor_map.pdf. It has two pages at different scales, no scale bar and no north arrow. The main level shows Entrances A, B, C, C2, D, E and F, four ice pads, Gyms 1 to 4, Fields 1 to 3, RM 104, a clinic and a library. The upper level shows Forbes Hall with dashed dividers between four rooms, RM 202, 203 and 206 to 209, two lifts, washrooms and stairs marked DN. Main-level lifts and washrooms are missing, and large areas are plain grey.
- **Waterloo Park Amenities Map**, City of Waterloo, revision 6 April 2022: https://www.waterloo.ca/media/nknnyxzi/waterloo-park-map.pdf. It is to scale and shows footprints and the city's washroom symbols, but no interiors.
- **City of Waterloo Accessibility Standards**, 20 June 2016: https://www.waterloo.ca/media/2osdss5t/accessibility-standards-guide.pdf. Its stair section is written for exterior stairs.
- **City of Kitchener Accessibility Standards for the Built Environment**, approved May 2017: https://www.kitchener.ca/media/z2hn3vlr/dsd_plan_ud_50_accessibility_standards_for_the_built_environment.pdf. It agrees with Waterloo on stair rise and run, handrail height, 1.65 m rail spacing, 50 mm nosing strips and 610 mm tactile strips, so one set of defaults serves both cities.
- **Waterloo Memorial Recreation Complex page**, City of Waterloo, undated: https://www.waterloo.ca/en/things-to-do/resources/Documents/Parksandfacilities/Waterloo-Memorial-Recreation-Complex-map.pdf. The old map address now returns the facility page. It lists four community rooms for 25 to 40 people, an arena, a concession, a coffee shop, customer service from 8 a.m. and a virtual tour. The tour was not viewed.

### Building and sign rules

- **Ontario Building Code 2024 (O. Reg. 163/24)**, read through secondary reprints because the official site refused the request: stalls at https://buildaid.co/obc-article/3-8-3-8/, lavatories at https://buildaid.co/obc-article/3-8-3-11/ and universal washrooms at https://buildaid.co/obc-article/3-8-3-12/. The 1.10 m public corridor width came from a search summary only.
- **Accessible Signage Guidelines 2024**, Braille Literacy Canada: https://www.brailleliteracycanada.ca/storage/standards/BLC%20Accessible%20Signage%20Guidelines%202024.pdf. Not opened; quoted through [room-plates](room-plates.md).
- **CSA B651 tactile sign values** came from a search summary of a paid standard: characters 16 to 50 mm high and raised 0.8 to 1.5 mm, a sign edge 150 mm from the jamb on the latch side, a centre near 1.5 m and washroom pictograms at least 150 mm high. They are marked "secondary" below.

### Fire plans

- **Richards Building Fire Safety Plan**, University of Guelph, 17 August 2017: https://www.uoguelph.ca/engineering/system/files/Rich%20Fire%20Safety%20Plan.pdf. Its text covers floors, stairs, entrances and a lift; the diagrams are blank.

### Game code and data

- `src/city-gallery-plan.ts` digitises an architect's first-floor plan at 0.027708 m per pixel and registers it on dated aerial photos.
- `src/city-wmrc-plan.ts` registers a visitor tour on roof edges from a laser survey. `tools/city-wmrc-verify.mjs` checks the roof against that survey.
- `src/room.ts` merges a room into one solid mesh and one glass mesh. Its zones are named rectangles with no access kind. Only `Room.at` reads them, to choose a title.
- Also traced: `src/interiors.ts`, `src/things/navigation/rooms.ts`, `src/things/landmark-register/operations.ts`, `tools/things/landmark-register/city.mjs`, `src/things/damage-model/catalogue.ts` and `world.ts`, and `tests/city-wmrc.test.mjs`.
- Dependencies read: [asset-pipeline](asset-pipeline.md), [material-library](material-library.md), [interaction-arbitration](interaction-arbitration.md), [navigation](navigation.md), [damage-model](damage-model.md), [level-of-detail](level-of-detail.md) and [building-access-and-locks](building-access-and-locks.md). Neighbours read: [landmark-register](landmark-register.md), [interior-shell-kit](interior-shell-kit.md), [enterable-interior-runtime](enterable-interior-runtime.md), [room-plates](room-plates.md) and [sign-face-generator](sign-face-generator.md).

## Player experience

A player walks into a recreation centre, library or city hall and finds the entrance, desk, stairs and washrooms where the real building has them. A small plate beside the door names each room. Hanging signs appear only where a visitor needs a direction. A staff door is recognisable by its hardware and plate.

Residents use the same floors. They reach a program room by the stairs or the lift, wait at a counter without standing in it, and stay out from behind the desk.

## Behaviour and numbers

Values marked "chosen" have no direct source, and the reason follows. When real evidence for a building conflicts with a default below, the real building wins and the checker prints a note.

### The plan file

Each landmark has one file at `tools/things/ITEM/interior/plan.json`, where ITEM is the builder's wishlist ID. It holds:

| Record | Required fields |
|---|---|
| Source | ID, title, publisher, link or file digest, document date or "undated", date opened, class, floors covered |
| Fit | Source ID, floor, control points, transform, residuals |
| Floor | Game level, register level, printed floor name, height in metres, outer polygon, voids |
| Room | ID, floor, polygon, printed name and number, use, zone, source IDs, status |
| Wall | ID, floor, line, thickness, height, build-up, source IDs, status |
| Opening | ID, wall, position, clear width, head height, sill, kind, two room IDs, source IDs, status |
| Vertical link | ID, kind (stair, ramp or lift), floors, geometry, source IDs, status |
| Fixture | ID, room, kind, position, heading, customer and staff points, source IDs, status |
| Sign | ID, host, kind, exact words, position, source IDs, status |

Status is `observed`, `derived` or `inferred`. Observed means a source shows the thing itself. Derived means it was measured or worked out from sources. Inferred means a rule in this spec supplied it. The record names the rule and may never claim a source that does not show it. IDs stay fixed after release because damage, access and saved changes refer to them.

### Evidence classes

| Class | Evidence | What it can prove | Position limit |
|---|---|---|---|
| A | Scaled architect's or survey plan | Walls, sizes, openings | 0.10 m |
| B | Dated photo set or tour with visible landmarks | Existence, fixtures, finishes, signs, sizes after fitting | 0.25 m |
| C | Published schematic visitor map | Names, floors, order of rooms, entrances | 1.00 m |
| D | Posted or published fire-exit plan | Exits, stairs, corridors, order of rooms | 1.00 m |
| E | No direct evidence | Nothing. A rule supplies the value | None |

The limits are chosen. At the gallery's scale, 0.10 m is 0.10 / 0.027708 = 3.6 pixels, enough for careful tracing. The 0.25 m limit is less than half of the 0.60 m body width. The 1.00 m limit keeps rooms in order but proves no exact size.

Conflicts resolve in this order:

1. For what exists and what it is called, use the newest dated local source. An undated source ranks below any source dated within the last ten years. Ten years is chosen because the 2016 city standard is still in force.
2. For size and position, use class A, then B, then a surveyed exterior opening, then C or D.
3. If two sources of the same class differ by more than the position limit, keep the newer and record the older as rejected with the measured difference.
4. A renovation date newer than a plan lowers that plan to class C for the changed rooms.

Use only documents the owner published, or photos taken in public areas. Do not use leaked security drawings, and do not infer alarm, camera or safe positions from a fire plan.

### From drawing to walkable floor

1. **Save the source.** Record its digest and date. Keep the drawing itself outside the public asset folder unless its licence allows release.
2. **Pick control points.** Use building corners, columns, exterior doors or roof edges that also appear in the survey. Class A and B fits need at least four points. Class C and D fits need at least three. No fit may use points on one line. The widest pair must span at least 60 percent of the longest side of the footprint. The 60 percent is chosen.
3. **Fit the page.** Use one uniform scale, one rotation and one shift for A and B.  A schematic may use separate horizontal and vertical scales, but every page is fitted on its own.
4. **Check the fit.** The root-mean-square residual must not exceed the class position limit, and no single point may exceed twice that limit. A page that fails is used for names and order only.
5. **Trace centre lines and openings.** Snap wall ends closer than 0.02 m. This is chosen to be below navigation's 0.06 m floor match.
6. **Stack the floors.** Stairs, lift shafts and columns must line up between floors within 0.10 m for class A, 0.25 m for B and 1.00 m for C or D. When they do not, move the lower-ranked page.
7. **Cover the footprint.** Room polygons, wall solids and voids must cover at least 99.5 percent of each floor. Rooms may not overlap by more than 0.01 square metres. Both are chosen as drafting tolerances. A remaining area becomes a room with the use `unknown`.
8. **Compile.** Write floors, walls, openings, zones, links, signs and parts into one versioned file.

Fire-exit plans need special care. Fit them by the exits and the "You are here" mark, never by assuming north is up. Ignore their room sizes.

When a landmark has no interior source at all, build only what can be seen from outside: the entrance vestibule, the space visible through its glass, and closed doors. Mark all of it inferred. Do not copy another landmark's floor plan.

### Unknown areas

The compiler gives unknown areas a closed zone, solid walls and no route. A door known from a photo stays visible and locked. The plan report lists the area in square metres so that a later builder can replace it. On the RIM Park map this applies to every plain grey area.

### Levels

The game counts the ground floor as level 1. The register counts it as 0. The plan stores both, and the compiler rejects a file without both. For a building with no mezzanine, register level = game level − 1. The game has no level 0 or below in this rule, so a basement stores an explicit pair such as game level `B1` and register level −1. Mezzanines are listed explicitly. Printed names such as "Main" come from the building.

### Public and staff space

Every room has one zone kind from the register: public, conditional, staff or closed.

| Zone | Use | Default examples |
|---|---|---|
| Public | Open to anyone while the building is open | Lobby, corridor, washroom, library floor, viewing area |
| Conditional | Needs a booking, ticket, membership or an event | Program room, pool deck, seating bowl, change room |
| Staff | Needs a staff role | Behind a counter, office, kitchen, workroom, plant room |
| Closed | No permitted route now | Unknown space, abandoned area, sealed shaft |

The boundary is a line at a door, gate or counter, not a distance. Each boundary is a directed portal with separate rules for going in and coming out. Going out from the inside always works, as building-access-and-locks requires. The register's `access` already allows `out` through any portal it knows.

At an open-ended desk, the staff polygon begins at the centre line of the counter and extends to the wall or shelf behind it. It includes both open ends. Customers and residents without the role get no route across that line.

Navigation has no zone rule today. It is limited by gates, by `access` with a request's grants, and by `prohibit(actor, id)` on one edge. Milestone 3 adds a per-actor zone test to the room search in `src/things/navigation/rooms.ts`, covering floor crossings as well as doors.

The landmark register splits a floor 80 percent public and 20 percent staff when it has a staff zone, no polygon and inferred partitions. Some records, including the pilot's, have no staff zone at all, so their whole floor is public. A compiled plan replaces either case with its polygons, which `zoneAt` already prefers. A room without evidence for its use takes the more restrictive of its possible zones.

### Clearances

These defaults apply only to inferred geometry. Observed geometry keeps its real size.

| Feature | Default | Source |
|---|---|---|
| Public corridor | At least 1.10 m clear | Building Code, search summary |
| Public door | At least 0.85 m clear | Building Code reprint |
| Double door | One leaf at least 0.86 m clear | Waterloo 2016 |
| Door threshold | At most 13 mm | Waterloo 2016 |
| Vestibule | 1.50 m between open doors | Waterloo 2016 |
| Overhead clearance | At least 2.30 m | Waterloo 2016 |
| Glass marking | 100 mm strip between 1.35 and 1.50 m | Waterloo 2016 |
| Door controls | 0.90 to 1.10 m high | Both cities |
| Ramp slope | At most 6 percent | Both cities |

Navigation is the hard limit. Its default body has a radius of 0.30 m, so a gap of 0.600 m fails and 0.601 m passes. An observed public door narrower than 0.601 m is almost certainly a tracing error, so the compiler rejects it. An observed door between 0.601 m and 0.85 m is built as found, with a note.

Every public room must have a route from at least one public entrance. Every public room must also have a step-free route unless a source shows that the real building has none. The missing route is then recorded as an observed barrier.

### Room plates

UW buildings keep the plates from [room-plates](room-plates.md). Other landmarks copy the real plate when a photo shows it. Otherwise they use this regional default:

| Property | Value | Reason |
|---|---|---|
| Size | 200 mm wide, 150 mm high, 6 mm deep | Chosen to fit the lines below |
| Number | 25 mm capitals | Within 16 to 50 mm, secondary |
| Name | 16 mm letters, at most two lines | Lower limit, secondary |
| Relief | 1.0 mm | Within 0.8 to 1.5 mm, secondary |
| Braille | One row, dot pitch 2.5 mm, cell pitch 6.2 mm | Braille Literacy Canada |
| Centre height | 1.50 m above the finished floor | Secondary |
| Position | Near edge 150 mm from the jamb, latch side | Secondary |

The lines use 12 + 25 + 10 + 16 + 6 + 16 + 10 + 10 + 12 = 117 mm of the 150 mm height. With 12 mm side margins, 176 mm is available. At a chosen average letter width of 0.6 times the height, a 16 mm line holds 176 / 9.6 = 18 letters. "Program room" has 12 characters, including the space, and needs 115 mm. A longer name uses the second line. A name over 36 characters needs the building's own printed short form, and the compiler never shortens words itself.

If the latch side has less than 350 mm of wall, which is the 150 mm offset plus the 200 mm plate, use the nearest wall on the approach side. Do not put the plate on a moving door leaf unless a photo shows it there.

An open passage has no leaf and therefore no latch side. Use the right-hand jamb as a visitor approaches from the public side, then apply the same offset and wall rules. The side is chosen.

Large names above ordinary room doors are not allowed unless a source shows them. The checker flags any room name wider than 0.41 m within 1.0 m of that room's opening. The 0.41 m figure is borrowed from the test in `src/room.ts` that recognises short room codes, which does not catch longer names today. The 1.0 m distance is chosen to catch the header signs in today's code.

### Wayfinding signs

- A hanging sign has a real board, two edges, mounts and separate faces. Its lower edge is at least 2.30 m high.
- Letters on a hanging sign are 75 mm high by default. At 15 m this spans 0.075 / 15 = 0.005 radians, or 17.2 minutes of arc. That is 3.4 times the 5 minutes that standard vision needs. The 15 m is chosen.
- Place a sign only where a route splits, or at a stair, lift or entrance. Every arrow must agree with the first leg of the shortest public route to the named destination, within 45 degrees.
- Each face has its own words and arrow, because left and right swap on the other side. The pilot's `wayfinding` function prints the same drawing on both faces, so an arrow that is right on one face is wrong on the other.
- A sign does not name a staff or closed room unless a source shows that wording.
- Washroom and lift signs carry their pictogram. A washroom pictogram is 150 mm high on a plate 200 mm wide and 250 mm high. The plate size is chosen.
- Words, arrows and symbols are part of the sign face through [sign-face-generator](sign-face-generator.md).
- An unknown sign message is left out.

### Stairs

- Observed step counts win. When unknown, use the smallest whole number of steps that keeps each rise at or below 180 mm. The rise must also stay at or above 125 mm and the run between 280 and 355 mm.
- Steps = ceiling(height / 0.180). For the pilot's 4.45 m, this is ceiling(24.72) = 25 steps of 178 mm. The existing 26 steps of 171.2 mm are also valid and stay.
- Handrails are 865 to 965 mm high, extend 300 mm past each end and have at least 50 mm of wall clearance.
- Stairs wider than 2.20 m need middle rails no more than 1.65 m apart. Rails = ceiling(width / 1.65) − 1. At 2.20 m the rule asks for none. At 2.201 m it asks for ceiling(1.334) − 1 = 1, leaving 1.10 m on each side. At 3.30 m it asks for 1, leaving exactly 1.65 m. At 3.301 m it asks for 2. Spacing never falls below the 0.90 m minimum.
- Both city documents recommend a landing every 1.50 m of height for exterior stairs. Use it for inferred stairs. Do not add a landing to an observed interior stair.
- Each nosing has a contrasting strip up to 50 mm deep. A tactile strip 610 mm deep starts one tread back from the top of each flight.
- Every stair is one navigation link per flight, with a walkable landing at each end. A step-free route never uses it.
- Navigation follows the centre line of each `Flight`. A rail on that line blocks the link, so an odd number of middle rails needs one `Flight` record for each half. The pilot's one middle rail does this today, so for residents the lift alone joins the floors. The player can walk either half. With one observed rail, use two flights 6.632 / 2 = 3.316 m wide, centred 1.658 m each side of the rail. With four rails, at 0.663 and 1.989 m each side, one centre flight has 0.663 − 0.074 = 0.589 m on each side of its line, which clears the 0.30 m body.

### Lifts

This item supplies the shaft, landing, doors, floor names, call point and stops. The car, its motion, capacity and wait belong to `building-elevators`.

- Stops are listed only when both landings exist and are connected to a room.
- Shaft centres line up between floors within 0.02 m after compiling. This is chosen as one tenth of a normal wall thickness of about 0.2 m.
- Keep a clear landing 1.50 m by 1.50 m in front of the doors. This is chosen to match the turning circle in the stall rule.
- Inferred call buttons are centred at 1.00 m, the middle of the 0.90 to 1.10 m range.
- A plate on each landing gives the printed floor name. No car size is set here because no passenger lift source was found.
- A lift seen on one page but missing from another, as on the RIM Park map, is `derived` on the second floor and is noted for confirmation.

### Service counters

- Each counter has a customer point, a queue start, a staff point, a staff zone, a named service and a till or screen where evidence shows one.
- At least one counter for each service type has a section no higher than 865 mm. Its knee space is at least 750 mm wide, 680 mm high and 250 mm deep. The inferred section is 920 mm wide, chosen to match the Building Code knee width for lavatories.
- The customer point is 0.60 m in front of the counter edge. This is chosen as twice the body radius.
- The queue starts 0.90 m behind the customer point and grows away from the main route. It must leave 1.10 m of corridor clear. When it cannot, it turns once. When it still cannot, the service owner closes the queue to new people.
- An empty counter remains solid and visible. It does not offer service. Business hours decide whether someone is there.

### Washrooms

Build an enterable washroom when its door or map symbol is known. Its position comes from evidence. When the inside is unknown, use this inferred minimum and mark every fixture inferred:

- One accessible compartment 1.80 m wide and 2.25 m deep inside. The toilet centre is 0.48 m from the side wall. With a chosen half bowl of 0.23 m and a transfer space of 0.90 m, the width used is 1.61 m. With a 0.70 m bowl, 1.55 m remains in front, enough for the 1.50 m turning circle.
- Its door gives 0.85 m clear. Grab bars, the hook and the dispenser follow the stall reprint.
- Two standard compartments, each 0.90 m wide. The width is chosen.
- Lavatory rims no higher than 0.865 m, knee space 0.92 m wide and 0.735 m high, and mirrors starting no higher than 1.00 m.
- From a point 1.0 m outside the door centre, at 1.60 m height, there is no straight view into a compartment. The 1.0 m is chosen.
- Do not guess men's or women's use. Use the plain washroom pictogram until a source gives the real sign.

A universal washroom is at least 1.70 m between opposite walls and has a 1.70 m turning circle. Fixture models and partition parts belong to `commercial-washrooms`. A builder may use plain valid parts from [interior-shell-kit](interior-shell-kit.md) until those arrive.

### Separate walls and glass

The compiler never merges breakable items across a part boundary.

| Item | Part boundary |
|---|---|
| Wall | One bay up to 2.4384 m long, split at every opening, corner and material change |
| Wall layers | Each board face, stud set or masonry layer separately |
| Glazing | Every pane separately, with its frame as another part |
| Door | Each leaf, frame and closer separately |
| Counter | Front, top, lowered top and screen separately |
| Plate or sign | Its own part, attached to one wall bay |
| Guard | Each panel or rail length between posts |

The wall limit is six of the shell kit's 406.4 mm break cells: 6 × 0.4064 = 2.4384 m. The number of bays is ceiling(length / 2.4384). A wall of exactly 2.4384 m is one bay. A wall of 2.439 m is two. A wall that only meets the face of another wall does not split it. A corner is a change of direction in the wall itself. A bay is a position, and it holds several damage parts: a drywall bay has two board faces and one stud set.

Part keys come from the plan's stable IDs, never from order. Today the damage catalogue numbers each room's barriers and panes in the order they were made, as `room:BLOCK/LEVEL/bay/N`, `.../fixture/N` or `.../pane/N`. Boxes made with `Room.block` share one number and count as wooden furniture, even when they stand for a wall. One added washroom wall would shift the later numbers, and saved damage could land on another wall. Compiled parts must therefore:

- register under plan IDs and be left out of the numbered list, because two parts for one wall would double its collision and damage;
- keep the existing front panes, already registered as `shell:109829663/0/N`, with their present keys;
- move an old numbered record only when a stored table in the plan names the matching new part. Every other old record goes to the report.

A fresh tempered pane needs 20 damage points and a laminated pane needs 40. One drywall face needs 50. Damage beyond the first intact layer does not carry through, so opening both faces of a drywall bay takes at least two hits and 50 + 50 = 100 damage points. The studs remain. A person can pass only when the clear hole is at least 0.601 m wide and tall enough for the body.

When a bay breaks, the plate on it follows the damage owner's support result. A plate on another bay does not change. Collision, sight, sound and routes must change in the same applied revision. Collision already honours a barrier's `breached` holes, but navigation's room search does not read them, so a broken wall gives no route today. Milestone 7 adds that to `sweep` and `floorData` in `src/things/navigation/rooms.ts`. Structural collapse is outside this item.

### Finishes and shared character

Floors, walls and ceilings use one of the ten material-library families with a named finish. Use 0.25 m texture repeats in real units and the common wear shares of 20 percent clean, 65 percent used and 15 percent worn. A builder records a source colour for each finish. When no source exists, use plain painted drywall, sealed concrete or pale tile, marked inferred.

### Cost

The compiler reports each landmark at full, middle and distant detail. One visible interior may use at most the shell kit's 8 full, 16 middle and 32 distant structure bays. With the asset limits, the worst case is 8 × 32,000 + 16 × 8,000 + 32 × 2,000 = 448,000 triangles and 8 × 16 + 16 × 8 + 32 × 4 = 384 draws. That is the ceiling. The pilot target is at most 120 added draws and 150,000 added triangles over the current interior from the same view. These are chosen as about one third of the ceiling, leaving room for people and fixtures. At d59661e5 the pilot drew 218 calls and 1,997,431 triangles from check 3's first pose, and 360 calls and 2,021,511 triangles from check 23's pose with the player. Its two floors hold 740 and 1,054 barriers. Memory is not measured. The builder of milestone 2 records all of it again first, on the unchanged build.

Plan files compile before release. In the game, preparation work may take at most 4 ms in one frame. This is chosen and has not been timed. The present loader cannot meet it by design: `Interiors.load` is synchronous, and it builds both pilot floors in one call because the block has two public levels. `Interiors.scan` spends up to 3.6 ms, or 2.4 ms on mobile, deciding whether to start another room, but it cannot interrupt one. Compiled interiors therefore need a preparation path split into steps, finished before `load` takes the result.

Request interiors by 74 m and have them ready by 60 m on desktop, following [level-of-detail](level-of-detail.md). The list of glazed buildings inside `Interiors.scan` sets that reach and leaves the pilot out, so it uses 42 m, or 32 m on mobile, despite its glass front. Add the pilot there. The scan measures from the player's body, not from a separate camera.

## States and edge cases

| State | Result |
|---|---|
| Draft | The tool reads the plan and prints problems. The game ignores it. |
| Fitted | Every page passes its residual limit or is reduced to names and order. |
| Checked | Geometry, zones, routes, signs and parts pass. |
| Installed | The game uses one complete revision. |
| Changed | Damage or access has changed a part. The original plan stays intact. |
| Rejected | The previous valid revision stays. The report names the record and rule. |

- **Late load:** if the player leaves before preparation ends, cancel it. A late result with an old revision is released and never shown.
- **Failed load:** the pilot falls back to its present `wmrcRoom` interior. Any other landmark keeps its exterior and closed doors. This closure is new work: today a building marked `visit` loads as soon as the player crosses its footprint, and its doors open by themselves. A new landmark must not be marked `visit` until a complete revision is ready. Retry when the player leaves and returns, or after 10 s. The 10 s is chosen.
- **Failed startup:** an error thrown in a feature's `setup`, or a missing item in its `requires`, stops every feature and the map. The service catches its own download, digest and parse errors, reports them through `status`, and leaves the old interiors in place. It never lists an uninstalled item in `requires`.
- **Unknown kinds:** the checker and the game both reject a zone, fixture, sign or link kind they do not know, and name the record. Nothing is dropped silently.
- **Slow or failing listener:** `subscribe` delivers after the revision is complete. One listener that throws is reported and does not stop the others. Listeners only mark work to do later.
- **Player inside during an update:** keep the current revision until the player leaves, then change all owners together.
- **Partial registration:** if one service rejects its records, remove those already registered in reverse order.
- **Between milestones:** each milestone leaves the pilot usable. The old washroom doors stay closed until milestone 6, and the old counter works as scenery until then. Numbered damage keys stay in use until milestone 7, so in milestones 2 to 6 every surviving wall and fixture must keep its present number. Add new ones last, and leave the number of a removed one unused.
- **Restart:** restore permanent part changes by stable ID. Test fixtures are not saved, so a restart check must create its fixture again under the same ID. A saved ID missing from the new plan goes to the report and is never attached to the nearest part.
- **Movable partitions:** dashed walls, such as those in Forbes Hall, have open and closed layouts with separate room IDs. Changing the layout waits until no body crosses the partition line.
- **Lift out of service:** stairs remain available. Step-free routing returns no route instead of using the stairs.
- **Crowded washroom:** occupied fixtures are unavailable. The next person waits outside the compartment and not in the doorway.
- **Two buildings share a wall:** the wall has one owner and two sides. The compiler rejects two solid copies.
- **Real map changes:** a new source creates a new plan revision. Existing room IDs remain when the same room is still present.

## Interfaces

Shared code goes in `src/things/landmark-interior-standard/`, tools in `tools/things/landmark-interior-standard/` and compiled plans in `public/assets/things/landmark-interior-standard/`. None exists yet.

### Commands

- `node tools/things/landmark-interior-standard/interior.mjs new ITEM` writes an empty plan.
- `... fit ITEM` fits pages and prints residuals.
- `... check ITEM` checks one plan without writing game files.
- `... build ITEM --out DIR` writes a compiled plan with a digest.
- `... audit` checks every dependent and prints passing, failing and missing plans.

Messages give the record ID, rule, measured value and limit. The same input produces the same bytes. A failed build writes nothing to the public folder.

### Game service

None of this service exists today. After milestone 2, a feature that lists `landmark-interior-standard` in its `requires` can call `ctx.get('landmark-interior-standard')`, which provides:

- `prepare(place, signal)`, which returns a complete lease or a failure.
- `plan(place)`, `roomAt(place, level, x, z)`, `portals(place)`, `fixtures(place)`, `signs(place)` and `parts(place)`.
- `evidence(place, id)`, which returns status, rule and source IDs for tools. The normal game does not display it.
- `status(place)` and `subscribe(listener)` for revision, preparation, failure and release.

### Existing owners

Installed today:

| Owner | What this item sends |
|---|---|
| asset-pipeline | Normal recipes and node names. No second loader. |
| material-library | Named finish descriptors through `bind(part, descriptor, materials)`, where `part` is a mesh. No private textures. |
| interaction-arbitration | Providers for counters, lift calls, plates and fixtures, with world anchor, part ID, layer and live availability. Attempts may be refused. |
| navigation | A complete `Room`. Navigation builds its floors, doors, stairs and lift links from that. Do not also send them through `registerNetwork`, which would duplicate every link. `change` works only on registered links and throws on an unknown ID. |
| damage-model | Separate parts through `registerPart` or `registerManifest`, and hits through `contact` or `applyBatch`. `registerBody` is for people and animals only. |
| level-of-detail | Parts through `registerPart`, and windows, doors and holes through `registerOpening`. Only `src/street.ts` registers openings today, so the pilot must add its own calls. |
| landmark-register | Block ID, building part, levels, polygons, portals, roles and staff positions, through its build in `tools/things/landmark-register/` and a new generated catalogue. `attach(provider, version, bindings)` cannot carry these: it accepts places, services, routes, hours and positions, and throws when a role or zone is not already in the record. The register still owns identity, hours and permission. |
| sign-face-generator | One new family for regional room plates and one for hanging signs. Its present families are a closed list in `owners.ts` and contain neither. |
| interior-shell-kit | Break cells, bays and limits. `openShell` refuses a building that already has a visitable interior, including the pilot, so milestone 7 adds a named exception for compiled landmarks. |

Not installed. Each has a spec only, or neither spec nor code, so this item must work without it and must not list it in `requires`:

| Owner | What this item sends later, and what it does until then |
|---|---|
| building-access-and-locks (spec) | Directed portals and zone sides through its planned `bind`. Until then, the zone test in navigation and the register's `access` decide. |
| enterable-interior-runtime (spec) | One source through its planned `InteriorRuntime.register`. Until then, use an adapter around `Interiors.load` and `unload`. |
| building-elevators (neither) | Shaft, landings, call points and stop IDs. Until then, `Room.elevators` works as today, and a test closes a lift through navigation's `registerGate`. |
| commercial-washrooms and service items (neither) | Fixture anchors, room bounds, customer points and staff points. Until then, milestone 6 builds plain fixtures and a simple availability test. |

`room-plates` is installed but serves campus rooms only and depends on the campus room registry. The regional plate uses its measurements, not its service.

Interaction priorities stay with interaction-arbitration: lift calls use 180, service uses 150 and inspection uses 130. E interacts. A left click uses the held item or the fists.

### Existing callers

`buildInterior` in `src/interiors.ts` chooses interiors by building. A compiled landmark gets one branch before the old choices. Buildings without a compiled plan keep their present path. `Room` keeps its current methods because campus buildings use them. The adapter fills `r.stairs`, `r.elevators`, `r.floorVoids`, `r.barriers` and `r.zones` so that physics, titles and `src/things/navigation/rooms.ts` continue to work. It must not register the same floor twice. Support IDs stay `room:BLOCK:LEVEL`, which navigation already derives from the `Room`, so no saved position needs converting.

Files and tests that depend on the pilot's present shape:

- `src/city-wmrc-plan.ts`, `-room`, `-kit`, `-hall`, `-upper`, `-gym`, `-pool`, `-slide`, `-arena`, `-bowl`, `-curve`, `-puck`, `-stick`, `-shell`, `-forecourt`, `-vault` and `-pavilion`, with `src/interiors.ts`, `levels.ts`, `layout.ts`, `site.ts`, `buildings.ts` and `gestures.ts`.
- `src/things/localized-text-system/messages.ts`, which holds the four counter and puck prompts by file name.
- `tools/city-wmrc.mjs`, `city-wmrc-verify.mjs`, `city-access.mjs`, `city-map.mjs` and `surfaces.mjs`.
- `src/things/food-and-drink-items/directory.ts` and `catalogue.ts`. Their counter IDs contain rounded positions, such as `109829663/1/745661/640341/snack`, so the snack counters must not move.
- `src/things/events-calendar/places.ts`, which places arena events at (663.4, 568.25) under `way-1158581701`. That record ID must remain.
- `src/things/wind-field/cloth.ts`, for the flags outside, and `src/things/damage-model/catalogue.ts`, for the numbered keys.
- `tests/city-wmrc.test.mjs` names the pilot. These test the shared parts and must keep passing: `city-gallery.test.mjs`, `rooms.test.mjs`, `damage-model.test.mjs` and `interaction-arbitration.test.mjs` in `tests/`; the tests in `src/things/damage-model/`; and `city.test.mjs`, `register.test.mjs` and `operations.test.mjs` in `tools/things/landmark-register/`.

### Dependents

- Landmark builders use the plan file, commands and defaults.
- `indoor-floor-maps` reads the same rooms, walls, printed names and floor transforms, so that its map cannot disagree with the walls.
- `landmark-acoustic-profiles` reads room volume, surface area by finish, openings and revision changes.
- `integrated-health-building` uses the plan rules and the UW plate rules.

The last three are unbuilt.

### Test controls

None of these controls exists today. Milestone 1 delivers `walk.landmarkInteriors.state(place)`, `roomAt(place,level,x,z)` and `overlay(place,level,on)`. The overlay is only for tests and draws source outlines. Milestone 2 adds `route(from,to,options)`, which returns navigation's result and the levels used. Milestone 3 adds `route` options for an actor and role. Milestone 7 adds `parts(place)` and `breakPart(id,points)`, which calls the normal `applyBatch`. `src/main.ts` creates `walk` only with `?qa`, so each control is added there. Fixture rooms, walls and doors come from a capture adapter registered with `registerCapture`, and are removed by its `dispose`.

Game checks run on Ralph with Chrome, Metal, empty storage and a 1,280 × 720 view. Use the capture harness on localhost. Its case fields `when` and `seed` set the date, clock and random numbers, and `sky`, `pose` and `level` set the rest. Replacing `Date.now` or calling `walk.waterloo.set` does not set the date. Unless a check says otherwise, `when` is noon on a Wednesday and `sky` is `Clear`. The harness replaces `performance.now`, so timing checks run outside it.

Coordinates below are metres east and south. Yaw and pitch are radians, and a positive pitch looks down. A pose is the camera. Where a check says the player must stand somewhere, move the body too, because interiors load around the body.

## Coverage

The wishlist says 250 or so. On 23 December 2026 it had 184 dependents. Of these, 160 city landmarks, 21 city assets and 1 campus landmark are place builders, 182 in all. `indoor-floor-maps` and `landmark-acoustic-profiles` read the result. The audit takes its list from the wishlist each time and does not store 182 as a constant.

The installed register gave this output from its own data:

```
records 2185 parts 1457 zones 5702
public 2475 closed 1 staff 2604 conditional 622
polygon 0 wholeFloor 5690
partitions inferred 2182
Waterloo 923 Kitchener 1262
```

The 1,457 parts are unique part IDs. Records refer to them 2,186 times, because several records can share one building.

No zone has a surveyed polygon. This item supplies the format for all records, but only builders with evidence replace the inferred partitions.

The pilot is block 109829663, the Waterloo Memorial Recreation Complex. These facts come from the code:

| Present state | Required result |
|---|---|
| Washrooms at local (94.116, 84.604) and (96.886, 84.604) are painted closed doors | Two enterable inferred washrooms behind the same doors |
| Guest services has a 1.1025 m top along its full 5.672 m width | A 0.92 m section at 0.865 m, marked inferred unless the tour shows otherwise |
| Nobody stands behind Guest services, and it has no role or service. The hall's one `patron('counter')` figure serves the east café at local (117.956, 100.681) | Give Guest services a real receptionist position, and leave the café figure |
| Program room 101 has a header sign 2.266 m wide over an open passage 2.196 m wide, and a second 3.68 m title on its screen wall | A small plate, unless the tour shows either one |
| Upstairs, Program rooms 200 to 202, Fitness studios 1 and 2 and the Pool gallery have header names | The same rule as room 101 |
| Three hanging signs print the same arrow on both faces, and the game draws the left arrow, ←, as a missing-character box | Separate faces, each with a correct arrow that is drawn |
| The 6.632 m stair has one middle rail, on the line residents would follow, so they have no stair route | Match the tour with two flights, or use ceiling(6.632 / 1.65) − 1 = 4 rails with one flight |
| The lift button is at 1.141 m | Match the tour, or use 1.00 m |
| The room is one solid mesh and one glass mesh | Separate parts |
| The register's `waterloo-memorial-recreation-complex` record uses way 1158581701, a grounds part with no block or levels. Its entrance (663.4, 568.25) is outside the building | Add a building part for block 109829663 with register levels 0 and 1, the real entrances and the new polygons |
| Two other records, `site-node-10774536645` for the Swimplex and `site-node-10774536648` for the arena, already share block 109829663 with level 0 only | Keep both as sharers of the new part |
| All three records have a public zone, no roles, no staff zone, and hours inferred as always open | Add a receptionist role, position, staff zone and sourced hours |
| Interior reach is 42 m | Request at 74 m, ready by 60 m |

The washroom space is available in the code. The wall runs along v = 84.763 from u = 83.381 to 102.276, and the next wall is at v = 98.293. The pilot uses only the first 6.00 m of that depth. The west room spans u 91.08 to 95.42, or 4.34 m. Its compartments use 1.80 + 0.90 + 0.90 = 3.60 m, plus partitions. The compartments take 2.25 m of depth and leave 3.75 m for the entrance and lavatories. The east room mirrors it about u = 95.50. The rest of the space behind that wall remains unknown and closed.

## Art direction

Interiors keep the restrained look in `design/direction.md`, with real materials, small signs and useful light. Plates have a visible edge and a slight shadow from their 6 mm depth. Inferred rooms stay plain.

## Milestones

```json
[
  {"title":"Define the plan file and fit evidence to the surveyed building","goal":"Deliver the plan format, evidence classes, page fitting, checker commands and test overlay. Prove them with the recreation complex, the gallery plan and the RIM Park schematic."},
  {"title":"Compile walkable floors and connect them to navigation","goal":"Turn a checked plan into floors, walls, openings and links that the player and residents share. Prepare the recreation complex ahead of entry, fill its existing Room records, and keep the present interior as the fallback without changing other buildings."},
  {"title":"Separate public, conditional, staff and unknown space","goal":"Extend the register build with the recreation complex block, levels, polygons, portals, hours and receptionist role, and make navigation respect zones for each person. Give Guest services a staff area and close unknown areas."},
  {"title":"Install real-size room plates and wayfinding signs","goal":"Add regional plate and two-faced hanging sign families to the sign face generator and place them by rule. Remove unsupported oversized room names from the recreation complex."},
  {"title":"Standardise stairs, ramps and lift landings","goal":"Compile rises, runs, rails, landings and lift stops from evidence or defaults. Give residents their first stair route between both levels of the recreation complex, and keep the step-free lift route."},
  {"title":"Add enterable washrooms and usable service counters","goal":"Open two inferred washrooms behind the existing doors and rebuild Guest services with customer, queue, staff and accessible counter positions."},
  {"title":"Make walls, glass and fixtures separate at every detail level","goal":"Register bays, layers, panes, frames, counters and signs for damage and detail under stable IDs, and carry over old saved damage safely. Teach navigation to use broken openings so views, collision and routes agree."},
  {"title":"Audit every dependent landmark in both cities","goal":"Run the standard across the full dependent list, publish pass, failure and missing-evidence results, and block a new landmark interior from release until it passes."}
]
```

## Acceptance checks

None of these checks has been run, because the item is not built. Expected values come from code, data and the sources above. At d59661e5 every indoor camera position was opened in the game with a clear view, no standing point was blocked, and today's routes in checks 4, 7 and 15 were requested: 26.45 m, 27.36 m, and 54.82 m by the lift. The outside pose is clear and shows the glazed front. Feet height is −3.297 m on the recreation complex ground floor and 1.153 m on its upper floor. All game checks use the setup under Test controls.

### Evidence and fitting

1. **Milestone 1, fit arithmetic.** Run `fit` on a fixture with four points at (0, 0), (100, 0), (100, 60) and (0, 60) pixels, each mapped with a scale of 0.027708 m per pixel. The scale must be 0.027708 within 0.000001, and the root-mean-square residual at most 0.001 m. Then move one target point by 0.50 m. In a four-corner fit each point absorbs half of its own error, so that point keeps a residual of 0.50 × 0.5 = 0.25 m, and the root-mean-square residual is √(0.5 × 0.50² / 4) = 0.177 m. Both exceed the class A limits of 0.20 m and 0.10 m, so the fit must fail. With four points on one line, the command must fail before fitting.
2. **Milestone 1, schematic edge case.** Check the RIM Park fixture with separate fits for its two pages. Entrances A, B, C, C2, D, E and F must give seven entrances. Grey areas must compile as `unknown` and closed. Upper-level lifts must become `derived` on the main level. No room from this map may be marked class A.
3. **Milestone 1, player and wide views.** Load level 1. Stand at (761.477, 633.095), yaw −1.03786, pitch 0, and turn the overlay on. Wall outlines must follow the visible concourse walls within 0.25 m. Repeat from (827.900, 593.767), which is 45 m outside Door A, yaw 2.10374, pitch 0.05, with the level 1 interior held loaded by the capture adapter, since the player's present 42 m reach would not load it. The front outline must match the glazed front within 0.25 m. Turning the overlay off must restore the original pixels exactly.

### Floors and routes

4. **Milestone 2, player walk.** Start at (787.251, 617.741), just inside Door A. Request a route to the reception customer point at (763.891, 629.979), local (93.662, 80.743), which is 0.60 m from the counter. The straight distance is √(23.360² + 12.238²) = 26.37 m. The route must succeed on level 1 and measure 26.37 to 32.96 m, where the upper limit is 1.25 times the straight distance. The sculpture at local (106.37, 82.151) lies near the line, so the body must go around it without contact. At the player's 1.93 m/s walking speed, following the route takes 13.7 to 17.1 s. A resident at the default 1.33 m/s takes 19.8 to 24.8 s.
5. **Milestone 2, clearance edge.** Build two fixture doors, one 0.600 m clear and one 0.601 m clear. The first must have no route and the second must have one. Overlapping rooms by 0.02 square metres must fail the plan. Leaving 0.6 percent of the floor uncovered must also fail, because 99.4 is below 99.5.
6. **Milestone 2, wide view and compatibility.** From (747.696, 641.224), yaw −1.03786, pitch 0, the whole concourse must have a continuous floor with no visible holes. The Clay and Glass Gallery and one unchanged campus building must return the same floor IDs and barrier counts as the build before this milestone.

### Zones

7. **Milestone 3, reception boundary.** `roomAt` at (763.891, 629.979) must return public. At (762.871, 628.249), local (93.662, 78.735) behind the counter, it must return staff. The gap between shelf and counter is 0.888 m, and a body centre below v = 78.604 touches the shelf. The points are 80.743 − 78.735 = 2.008 m apart. Today both points are public and neither the staff role nor the zone test exists; this milestone delivers both. Request each route for an actor in `crowd.selected`, once without a role and once with the receptionist role. Without it, the first point must succeed and the second must be denied. With it, both must succeed. A person placed behind the counter must be able to leave.
8. **Milestone 3, player and wide views.** From (764.733, 631.406), local (93.662, 82.4), yaw 0.53294, pitch 0, Guest services must look like an ordinary counter, with no zone colour or floating text. Use an independent camera there, because the wall behind is too close for the follow camera. From (747.696, 641.224), yaw −1.03786, no resident without the receptionist role may stand behind the counter during ten seeded minutes. Set `when` inside the hours this milestone adds to the register record; today's inferred hours never close.
9. **Milestone 3, unknown edge case.** `roomAt` at (766.766, 645.997), local (88, 96), must return unknown and closed. No public route may cross it. Take the register's handle for the complex from `near`, then call `zoneAt(handle, id, level, x, z)`. It must follow the new polygons at the points in check 7. The Swimplex and arena records must still resolve, and event placement under `way-1158581701` must not change.

### Signs

10. **Milestone 4, plate view.** Stand at (740.161, 646.829), local (64.662, 83.2), yaw 3.67453, pitch 0, facing the wall beside Program room 101. The room has an open passage with no leaf, so its plate uses the right-hand jamb at u = 64.912. The near edge is 64.912 − 0.150 = 64.762 and the centre is 64.762 − 0.100 = 64.662. The wall runs back to u = 56.697, so there is room. The plate must measure 200 × 150 × 6 mm, with its centre 1.50 m above the floor. All values have a 2 mm tolerance. "101" and "Program room" must be on the plate. The 2.266 m header text must be gone unless the plan cites a source showing it. From the side, the plate edge must be visible.
11. **Milestone 4, wide view.** View the Swimplex sign at u = 89.831 from both sides: from (767.493, 629.516), local (97, 82.174), yaw 2.10374, pitch −0.1, and from (755.004, 636.883), local (82.5, 82.174), yaw −1.03786, pitch −0.1. Its lower edge must be at least 2.30 m high. The existing lower edge of 2.864 − 0.52 / 2 = 2.604 m passes. On each face, the arrow must point within 45 degrees of the first route leg to the named place. The pool lies toward lower v, so the arrow points left in the second view and right in the first. Today both faces carry ←, which shows as a box with a question mark, so both views fail. Repeat the data test for the Activity court and Arena signs.
12. **Milestone 4, text edge case.** A 36-character name made of two 18-character lines must fit. A 37-character name must fail with the measured length. A latch wall of 349 mm must use the approach wall, and a wall of 350 mm must hold the plate.

### Stairs and lifts

13. **Milestone 5, stair data.** The main stair must rise 4.450 m in 26 equal steps of 171.2 mm. Its run is (9.098 − 1.490) / 26 = 292.6 mm. Both values fall within the city ranges. It must have four middle rails, spaced 6.632 / 5 = 1.326 m apart, or cite an observed source for one rail and use two flights. An ordinary resident route between the floors must use the stair in either case; today it can only use the lift. Fixture stairs 2.20, 2.201, 3.30 and 3.301 m wide must request 0, 1, 1 and 2 rails.
14. **Milestone 5, player and wide views.** From (783.620, 621.427), local (115.0, 83.4), yaw 3.67453, pitch −0.12, the stair, rails and nosings must be visible. Its foot is near local (115.763, 88.639). Walk up and down once on each side of a middle rail. Feet must finish at 1.153 m and −3.297 m within 0.02 m. On level 2, from the landing at (783.585, 636.046), local (107.542, 95.975), yaw −1.03786, pitch 0.3, the landing floor must be continuous up to the stair head.
15. **Milestone 5, step-free edge case.** Request a step-free route from (787.251, 617.741) on level 1 to (756.827, 592.736) on level 2. It must use the lift at (771.735, 625.830) and no stair. Close the lift by registering a gate for `lift:109829663:Recreation complex` that reports `available: false`. The step-free request must return no route, and the ordinary request must use the stair. Until this milestone the ordinary request also fails, because of the centre rail. The two lift landings must line up within 0.02 m.

### Washrooms and counters

16. **Milestone 6, washroom walk.** Start at (765.734, 632.209), yaw 3.67453, pitch 0, outside the west washroom. Open the door and walk to (766.817, 635.750), local (93.25, 87.2). The body must arrive on level 1 without contact with a fixture. The door must be at least 0.85 m clear. The accessible compartment must be 1.80 × 2.25 m inside and contain a clear 1.50 m circle. All inferred fixtures must have the status `inferred`.
17. **Milestone 6, privacy and wide view.** From 1.0 m outside each washroom door at a height of 1.60 m, 21 rays spread evenly across the opening must reach no compartment interior. From (747.696, 641.224), yaw −1.03786, the corridor doors and Guest services must remain in their original positions.
18. **Milestone 6, counter edge case.** Guest services has no service action today, so this milestone delivers one with an availability test. From an independent camera at (764.733, 631.406), yaw 0.53294, pitch 0.15, Guest services must have a section 0.92 m wide with its top no higher than 0.865 m. The normal top stays at 1.1025 m and occupies 5.672 − 0.920 = 4.752 m. Put a receptionist at the staff point, then block the customer point (763.891, 629.979) with a fixture chair that has collision. Service must become unavailable, and no resident may overlap the chair. Remove the chair and it must return.

### Breakage, detail and performance

19. **Milestone 7, wall count.** The concourse wall from u = 83.381 to 102.276 has doors centred at 86.668, 94.116 and 96.886, each 1.138 m wide with its frame. The remaining lengths are 2.718, 6.310, 1.632 and 4.821 m. They need 2 + 3 + 1 + 2 = 8 bays. Three door heads make 11 bays. The new washroom walls only meet this wall, so they add no split. If the plan gives it a drywall build-up, each bay has two faces and one stud set, so it registers 11 × 3 = 33 damage parts. No part may also appear under a numbered `room:109829663/1/...` key. Load a save holding one mapped and one unmapped old key: the first must move to its named part, and the second must appear in the report and damage nothing.
20. **Milestone 7, player view and breakage.** Stand at (763.480, 633.538), yaw 3.67453, pitch 0. Apply 49 damage points to a fresh drywall face. It must remain present. Apply 1 more and only that face must break. The far face must still block sight and movement. Apply 50 to the far face. Neighbouring bays, plates and panes must keep the same condition. For a separate tempered pane, 19 points must leave it present and 20 must break it. Both changes must survive a restart that keeps the world save. If the pane is a fixture, create it again under the same ID after the restart.
21. **Milestone 7, route edge case.** In a fixture wall, a cleared hole 0.600 m wide must give no route, and 0.601 m must give one after the next navigation change. Both give no route today, because navigation ignores broken openings until this milestone. If the far side is staff space, an ordinary resident must still be denied.
22. **Milestone 7, detail pixels and wide view.** Stand the player outside at (827.900, 593.767) with no interior active, then view from there, yaw 2.10374, pitch 0.05, compare selected detail with forced full detail at noon and at 22:00. No colour channel may differ by more than 1 of 255, and object coverage must be identical. This milestone supplies the switch that forces full detail here, since the present one covers only the street. The interior must be ready because the player is 45 m from Door A, within the 60 m limit. Repeat after breaking one front pane.
23. **Milestone 7, performance.** Run this with `?qa` but outside the capture harness, whose replaced clock would report false times. First record the previous build, because no baseline exists yet. At (783.620, 621.427), yaw 3.67453, pitch 0.05, compare the previous build with this one. Render 120 warm frames in each and measure each with `performance.now()` around the render and a one-pixel read. The median must rise by no more than 1.0 ms and the 95th percentile must stay at or below 16.7 ms. The 1.0 ms is chosen as 6 percent of a frame. `walk.info()` read directly after a render must show at most 120 extra calls and 150,000 extra triangles. No preparation step may exceed 4 ms.

### Whole map

24. **Milestone 8, full audit.** Run `audit`. The number of place builders must equal the current wishlist query, which gave 160 + 21 + 1 = 182 for this draft. Every builder must appear once as passing, failing or missing a plan. The totals must add up. The two reader items must be listed separately. An installed landmark that fails must make the command return an error.
25. **Milestone 8, player and wide views.** For every installed passing landmark, the audit must save one eye-level view inside its main public entrance and one view 45 m outside it, or the farthest clear point below 45 m. Review one Waterloo and one Kitchener landmark together. Default plates must have equal size and height, and neither building may copy the other's unsupported floor plan.
26. **Milestone 8, failure edge case.** Remove one source, reuse one room ID and disconnect one public room in three fixture plans. The audit must name each exact record and rule. A failed build must leave the previous public file's digest unchanged. Give a fourth plan an unknown fixture kind; it must be rejected by name. Start the game with a missing plan file: every other feature must run and the pilot must show its old interior. Cancel a landmark load 10 times and leave the area, beyond the unload distance of the loading reach plus 13 m. Its registered parts, routes, access zones and interaction providers must return to the starting count.

## Out of scope

- Building or researching the finished interiors of individual landmarks other than the changes to the pilot.
- Lift car motion, door timing, capacity and waiting, which belong to `building-elevators`.
- Detailed washroom fixture models and water use, which belong to `commercial-washrooms` and its related items.
- Staff schedules, business hours, tickets, bookings and payment.
- Lock mechanisms, break-ins, alarms and private security layouts.
- Structural collapse, loose debris, fire spread and repair work.
- UW room plate artwork, which belongs to `room-plates`, and handheld or wall floor maps, which belong to `indoor-floor-maps`.
