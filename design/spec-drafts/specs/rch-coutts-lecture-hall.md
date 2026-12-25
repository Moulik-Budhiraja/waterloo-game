# J.R. Coutts Engineering Lecture Hall

## Summary

RCH is where first-year engineering students spend most of their lecture hours. From the court it looks like a low brick building. Most of it is underground, with a 352-seat theatre that drops through two storeys, twenty-one more teaching rooms, a lounge beside the Helix lab and two indoor links to the rest of Engineering.

The game already has a careful reconstruction: the surveyed outline, three storeys, all 22 rooms, 2,024 seats, the stairs, the main elevator and the outdoor steps. This item keeps that geometry. It replaces the simple chairs, desks, boards and lecterns in the twelve stepped halls with the lecture hall kit, swaps the room labels above the doors for real room plates, builds the lounge, makes the small lift to E2 behave like the keyed lift it is, connects both links to the timetable, and makes the parts breakable.

Much of what it connects to is unfinished. The lecture hall kit, corridor kit and building elevators are specs only. The timetable and room registry hold no released data, and no resident attends a class today.

## References

Web pages were read on 24 December 2026.

- [University accessibility page for RCH](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/jr-coutts-engineering-lecture-hall-rch), undated. Take the ramped entrance nearest DWE, the pay phones near Helix and on the second floor, four vending machines beside the elevator, the washroom positions, and the links to DWE through 1501 and to E2 by the small elevator.
- [Accessibility page for Engineering 2](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/engineering-2-e2), undated. It places the "small lift (elevator two)" at the west end of E2's main floor and says its key is signed out from AccessAbility Services for a term.
- [Accessibility page for Douglas Wright Engineering](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/douglas-wright-engineering-dwe), undated. Take one rule: "you can only pass through this room when the lecture room is unoccupied". It is about 1501, on the way to RCH.
- [A guide to the UW engineering tunnels](https://iwarrior.uwaterloo.ca/2024/02/02/51154/a-guide-to-the-uw-engineering-tunnels/), The Iron Warrior, 2 February 2024. The second floor of RCH meets the first floor of both DWE and E2.
- [Helix lab](https://uwaterloo.ca/engineering-computing/computer-labs/rooms/helix-rod-coutts-hall-108) and the [Engineering lab list](https://uwaterloo.ca/engineering-computing/computer-labs), undated. RCH 108 has 7 workstations, 7 laptop places, 11 desktop outlets and a printer.
- [Fifty years of friendship and memories](https://uwaterloo.ca/news/impact-stories/fifty-years-friendship-and-memories), University of Waterloo. The hall opened in 1967 ([archive record](https://archives.uwaterloo.ca/index.php/j-r-coutts-engineering-lecture-hall)), was renamed in 2000, and gained floors above ground a few years later.
- [Daily Bulletin, 24 August 2011](https://bulletin.uwaterloo.ca/2011/aug/24we.html). The page did not open. A search summary gives RCH 101 about 350 seats after its renovation. The game has 352.
- [Facilities floor plans](https://uwaterloo.ca/facilities/floor-plans) lists sheets for the three floors, which were not opened. The [game survey notes](../../REFERENCES.md) place 125 straight desk rows across 19 rooms.
- Existing game code and data, read but not run: `src/coutts*.ts`, `src/eng-two-tunnel.ts`, `src/eng-south-interior.ts`, `src/eng-east-joins.ts`, `tools/survey/inventory.json`, `public/assets/assembly.json` and `tests/coutts.test.mjs`.
- Dependency specs: [campus building registry](campus-building-registry.md), [room plates](room-plates.md), [academic corridor kit](academic-corridor-kit.md), [level of detail](level-of-detail.md), [damage model](damage-model.md) and [lecture hall kit](lecture-hall-kit.md).

No game footage was timed. Every time below is chosen or calculated.

## Player experience

It is 9:20 on a Monday in October. You come in from the court past the brick curve at the back, and the floor you are on is the top one. Through an eight-sided opening in the floor you can see people crossing the concourse below. A lecture has just finished, and the curved stairs are full.

Follow the crowd down two floors to the bottom of RCH 101. The seats climb away from you over two storeys. Hundreds of tablets fold with small knocks. Soon the room is nearly empty, and you can write on the board before the next class arrives.

The lounge outside Helix is quieter. Someone is asleep on a bench. The pay phone still has a dial tone.

It is raining, so you take the tunnel. The sign for Engineering 2 leads to a sloping passage, a short flight of stairs and a small lift with a keyhole where you expect a button. Without a key you take the stairs, or step in beside somebody who has one. The other link goes to DWE through a classroom. During a class the residents go around outside. You can walk through anyway, in front of everyone.

## Behaviour and numbers

All positions are in the building's own frame unless stated: x and z in metres from its origin, with `couttsWorld(x,z)` in `src/coutts-plan.ts` converting to world east and south. The axis of symmetry is z = −0.756.

### Floors

| Level | Stop height | World floor height | What is there |
|---|---|---|---|
| 1 | −7.064 m | 5.011 − 7.064 + 0.025 = −2.028 m | Foot of RCH 101, Helix, lounge, vending, six more rooms |
| 2 | −3.556 m | 5.011 − 3.556 + 0.025 = 1.480 m | Rear doors of RCH 101, concourse, both links, eight rooms |
| 3 | 0 m | 5.011 + 0 + 0.025 = 5.036 m | Court entrances, RCH 301 and 302, five more rooms |

The 0.025 m comes from `Room` in `src/room.ts`. The entrance level stays 3. The university's page calls these the first, second and third floors, and so do the room numbers.

### Which halls are stepped

Twelve rooms have a stepped floor. Ten are flat.

| Rooms | Seats | Total rise | Raised rows | Steps in each side aisle | Height of one step |
|---|---|---|---|---|---|
| 101 | 352 | 3.508 m | 12 in the centre bank | 24, in four aisles | 3.508 / 24 = 0.146 m |
| 301, 302 | 159 each | 1.417 m | curved fan rows | 10, in two aisles | 1.417 / 10 = 0.142 m |
| 103, 105 | 120, 110 | 0.563 m | 7 of 10 | 7 | 0.563 / 7 = 0.080 m |
| 110 | 105 | 0.563 m | 6 of 10 | 6 | 0.563 / 6 = 0.094 m |
| 112 | 115 | 0.563 m | 7 of 11 | 7 | 0.563 / 7 = 0.080 m |
| 204 | 68 | 0.648 m | 5 of 6 | 5 | 0.648 / 5 = 0.130 m |
| 211 | 108 | 0.811 m | 5 of 9 | 5 | 0.811 / 5 = 0.162 m |
| 305, 309 | 84 each | 0.584 m | 6 of 7 | 6 | 0.584 / 6 = 0.097 m |
| 307 | 112 | 0.758 m | 4 of 9, behind the cross-aisle | 5 | 0.758 / 5 = 0.152 m |

The stepped rooms hold 352 + 2 × 159 + 120 + 110 + 105 + 115 + 68 + 108 + 2 × 84 + 112 = 1,576 seats. The flat rooms are 106, 109, 205, 206, 207, 208, 209, 212, 306 and 308, with 32 + 32 + 40 + 40 + 72 + 30 + 30 + 32 + 70 + 70 = 448. Together they hold 2,024. Every step is above the kit's 0.060 m minimum for a lit step.

### Fitting the lecture hall kit

- Write one layout for each stepped room, in the kit's version 1 format. Take rows, contours, elevations, seat positions and aisles from the current `Bank` and `Aisle` data and from `couttsRows`. Do not measure or guess them again.
- A seat moves by at most 0.010 m and 0.5 degrees from its present position. These limits are chosen so the sightline and route results stay valid.
- RCH 101 gets padded folding seats with tablets, replacing its present `al-tablet` chairs. Tablets are right-handed except for 32 left-handed ones at row ends on an aisle to the sitter's left, filled from the front row back. That is 32 / 352 = 9 percent, chosen to match the usual share of left-handed people.
- The other eleven rooms get the kit's pivot chairs behind continuous desks. Keep the current colours: warm wood tops on level 1, pale tops on level 2, grey tops with black chairs on level 3.
- Every stepped aisle keeps two lights in each step, one near each end. That is what `src/raked.ts` draws today and what the kit supplies for a full-height step. RCH 101 has 4 × 24 = 96 treads and gets 2 × 96 = 192 lights.
- RCH 101 gets one lectern at (14.246, −0.756), a green board wall 8.42 m wide divided into three 2.807 m bays, one screen and one projector. The three bays are inferred from the width, since no photograph shows the joints.
- The other rooms keep the board widths, lectern positions, screen sizes and projector positions in `teachingWall`. Rooms 204 and 211 keep chalkboards. RCH 301 and 302 keep their 4.173 × 2.226 m retracting screens.
- A player presses E at a seat to sit, at a tablet to fold it, at a board to slide it and at a lectern to use it. The kit's spec leaves input to the room, so this item offers each of these points through `r.activity.interact` and sends the kit's `command`. Sitting keeps using the room's present seat records.

Today no single room can be switched. Its desks, boards and lectern are merged into one mesh for the whole floor, its chairs sit in `r.items`, and its barriers, seats and background people are registered while the floor is built. Milestone 1 must record, for each room, the ranges it adds to the mesh and to `r.items`, `r.barriers`, `r.sight`, the seats and the patrons, and be able to hide or remove them together. `src/things/room-plates/index.ts` already replaces recorded label ranges this way and is the model to follow. `tools/survey/sight.mjs` counts the seats, so it must still count kit chairs.

The ten flat rooms keep their present desks and chairs until the classroom kit's owner takes them over. They still get plates, damage parts and timetable hooks from this item.

### Room plates and signs

- Remove the label above each room door, the two `108   HELIX` labels, the two `201` labels, and the orange 110 and 112 signs drawn by `src/coutts-landing.ts`. `Room.label` already draws a room number as a small plate, 0.233 × 0.122 m for "RCH 305", whatever size it is asked for, so the fault today is its place, about 2.46 m up over the door. Only the Helix labels are large, at 0.947 × 0.231 m. RCH 101, 301 and 302 have no label. Give every room a 240 × 122 mm plate beside the door, on the latch side, centred 1.530 m above that door's own floor.
- A door with a raised rear landing uses the landing's height. For 110 and 105 the plate centre is 0.563 + 0.016 + 1.530 = 2.109 m above the level 1 floor.
- Rooms with several doors get a plate at each usable door. Two doors less than 1.382 m apart share one plate, which is the rule the current labels follow.
- Keep the two hanging signs on level 2, "Engineering 2" and "Douglas Wright". They are real sign boards in a corridor, not room labels. Their board shrinks from 2.637 m wide to 1.600 × 0.300 m, which is chosen.
- Put one arrow sheet on the wall within 2 m of each hanging sign, using the room plates item's sheets. A sheet holds one destination and one arrow, in at most two lines of 30 mm capitals 255 mm wide. The two read "E2" and "DWE", each with its arrow. The words about the key belong on the sign beside LIFT 2. The room plates item already places exit faces for DWE and E2 on level 2, so keep those if they meet the 2 m rule and add no second sheet.
- Keep the cream-on-green EXIT signs, the exterior "RCH" sign and the two exterior markers.

The room plates item is built, but until the campus room registry has a complete release, its survey list `sites.json` is read only with `?qa` on loopback, and players keep the old labels. That list has 30 faces for RCH and covers 7 of the 22 rooms: 106, 109, 206, 208, 209, 211 and 307. Milestone 3 adds the other 15 rooms and Helix.

### The lounge near Helix

The university's page puts a lounge beside Helix on the first floor. The surveyed bays 123A and 123B, between Helix and RCH 101, are the only open space there, so this item reads them as the lounge. The furniture positions are chosen.

- **123B**, centred (−4.857, −0.756), keeps its five study carrels.
- **123A**, centred (0.270, −0.756), loses its five carrels. Its 2.475 × 9.470 m is the size of a name zone, not clear floor. The wall on the RCH 101 side is the back of the theatre stage and curves out into the bay. In the plan data its face is at x = 1.04 on the axis, 1.14 at z = −1.756 and 2.01 at z = −3.700, close to a circle of radius 5.15 m centred at (6.190, −0.756). Two columns, 0.191 m in radius, stand at x = −1.087, z = −2.701 and 1.193.
- Along that curve go two 1.800 m benches and three lounge chairs, in the order bench, chair, chair, chair, bench, with 0.150 m between them. Turn each piece to face straight out from the curve. Their length is 2 × 1.800 + 3 × 0.684 + 4 × 0.150 = 6.252 m, which takes 6.252 / 5.15 = 1.214 rad and reaches from z = −3.69 to 2.18. A straight bench leaves 0.900² / (2 × 5.15) = 0.079 m behind each end, and 0.650² / (2 × 5.15) = 0.041 m behind each wall bracket, which this item fills with a steel packer so the kit finds its wall support.
- The clear route does not run along the furniture. The columns leave only 7.533 − 0.191 − (5.150 + 0.684) = 1.508 m, too close to the corridor kit's 1.500 m to rely on. It runs on the other side of the columns, between them and the 123B carrels, where about 3 m is open.
- The lounge therefore seats 2 × 3 + 3 = 9, plus the five carrels.
- A pay phone stands at the north end of the bay, at (0.300, −5.395) against the end wall whose face is at z = −5.640, facing local +z, with 1.500 m of clear floor in front. It uses the existing `payphone` part, 0.482 m deep, which already lifts its receiver, gives a dial tone and takes key presses through `src/eng-bell.ts`. Coins and calls wait for a payphones item, which has no spec yet.
- A second phone stands on level 2 beside the elevator, at (10.450, 4.585) against the wall whose face is at z = 4.340, facing local +z. It is dead: the receiver lifts and there is no tone. The page lists both phones. Making one dead is chosen. The present part has no dead form, so this item adds an optional argument to it.
- The four vending machines stay at x = 10.564, 11.447, 12.330 and 13.213, z = 4.849, just east of the elevator at (7.320, 4.292). They already alternate snacks and drinks, and already sell. `src/things/food-and-drink-items/directory.ts` finds each one by its exact world position, so moving a machine even slightly breaks its sales. They do not use the corridor kit's 1.400 m niche, because they are 0.883 m apart.
- One cork board goes on the outside of each long wall of Helix, replacing the two printed notice panels at (−12.287, 4.356) and (−12.287, −5.884). They face the corridors north and south of Helix, not the lounge. The panel inside Helix and the two on level 3 stay. Notices belong to the campus bulletin board item.
- The lounge uses the corridor kit's 2000s palette, to match the last large renovation.

Helix already matches the published numbers: two rows of workstations with 4 + 3 = 7 places, two laptop rows with 4 + 3 = 7 places, and 2 + 2 + 4 + 3 = 11 outlets. Its equipment belongs to the computer lab kit. This item must leave the counts alone.

### The small lift to E2

The passage leaves RCH level 2 at (−0.500, −19.622), runs under the ground, and ends beside a short flight and LIFT 2 in E2. The flight is one straight run of 10 risers with no landing, so each riser is 1.497 / 10 = 0.150 m. The lift does the same 1.497 m climb from E2's level 0 to level 1. It never goes down to RCH level 1 and never serves another floor.

Today `accessLift` draws shut doors, a sign and walls, and fills the shaft with one solid block. Pressing E within 1.82 m opens a floor picker, and `Interiors.choose` moves the player at once. A guided resident who takes a lift is hidden until arrival. Milestone 5 builds the car, moving doors, visible riders, key test and power state.

The [building elevators spec](building-elevators.md) already fixes a car for this shaft, so this spec uses its figures. The landings face opposite ways: level 0 at E2 local (10.719, 222.004) and level 1 at (10.719, 218.295). A rider goes in at one end and out at the other.

| Property | Value | Why |
|---|---|---|
| Car | 1.40 × 1.835 m, a door 1.067 m wide at each end, both leaves stacking to one side | Building elevators |
| Ride | 1.497 m in 4.929 s, at most 0.607 m/s | Building elevators |
| Doors | open in 1.75 s, close in 2.50 s, 0.30 s to lock and 0.30 s to unlock | Building elevators |
| One trip | 2.50 + 0.30 + 4.929 + 0.30 + 1.75 = 9.779 s, from doors starting to close to doors fully open | Calculated |
| Doors stay open | 8.0 s after the last person crosses | Chosen so a wheelchair user is not rushed. Longer than that item's 5.0 s, so it must be a setting of this bank |
| Capacity | 567 kg and 6 standing places. A wheelchair takes 3, so one wheelchair user and 3 others | Building elevators |
| Who may call it | anyone holding the LIFT 2 key | From the university's page |

- With the key, E at the landing turns the key switch and calls the lift. Inside, E chooses the other floor.
- Without the key, E presses the switch. It clicks and nothing moves. The sign beside it is the explanation: "LIFT 2. Key required. Sign out from AccessAbility Services." No message box appears.
- Anyone may ride once the doors are open. The lock is on the call, not on the person.
- The player gets the key at a student service counter in Needles Hall, free for the term, one per person. `src/needles.ts` has no such counter or clerk today, so milestone 5 adds a counter with a use point there. The player presses E at the counter and does not talk to a clerk.
- The key is an ordinary inventory item with the `key` profile (20 g) and one credential for the lock `rch/lift-2`, so it can be lost, lent or stolen. A credential has no end date. The university stays the owner and the player gets a loan whose `end` is the last minute of the term. The lift test requires the credential and, for a loan, that the loan has not ended. The counter makes a new loan for the next term.
- Which residents hold a key is a rule of this item, not an inventory record: those whose trip needs a step-free route and who have a class in RCH or E2, and about 1 other in 200 on a given day, picked from the city ID and date. The 1 in 200 is chosen to represent staff and people with a temporary injury. No resident holds one today.
- A resident with a key holds the doors for one extra 8.0 s period if somebody stands at the landing within 2.0 m of the doors when they would close. This is a position test in the lift code, not resident perception.

### The two links

| Link | RCH side | Other side | Shape |
|---|---|---|---|
| To E2 | Level 2, door at (−0.500, −19.622), 3.180 m wide | E2 level 0, then stairs or LIFT 2 to level 1 | Rises 0.910 m over 15.793 m |
| To DWE | Level 2, door at (−7.760, 20.804), 2.922 m wide | DWE level 1, then room 1501 | Changes 0.236 m over 24.798 m |

The DWE link depends on whether 1501 is in use.

- **Free:** residents walk both ways.
- **Booked:** from the start of a class until its dismissal, residents without a seat in that class do not plan routes through 1501. Anyone already in the passage finishes the walk. New trips use another route, usually up to level 3 and across to DWE outside.
- **The player** is never blocked. Walking through a class is allowed. From milestone 6, seated people within 6 m turn their heads to the player for 2 s (both chosen). Any further reaction belongs to the residents' own behaviour.
- If the timetable's answer for 1501 is `unknown` or it has no release, treat it as free. That is the live answer today, because `uw-course-timetable/release.ts` is not ready.

Residents cannot walk either link today. `src/eng-east-joins.ts` joins the floors with `joinFloors`, which the player's doorways use, but `src/things/navigation/rooms.ts` builds routes only from outside doors, elevators, stairs and `plan.paths`, and these links are none of those. Milestone 5 adds one navigation edge for each joint, with the gate IDs `joint:<RCH block>:2:<peer block>`. Then `registerGate` can close the DWE edge during a class. `registerGate` accepts an ID that matches no edge without complaint, so the milestone's test must prove that a route uses each one. LIFT 2 already has an edge, `lift:<E2 block>:Coutts passage`, which is instant until milestone 5. Routes exist only while the buildings involved are loaded.

The E2 stairs stay open to everyone. When the E2 end is locked at night, both links stop at the same door state that the access hours item reports. That item is not built, so until then both links are open at all hours.

### Class change

RCH fills and empties on the university timetable: 50-minute classes on the hour's half from 8:30 on Monday, Wednesday and Friday, and 80-minute classes on Tuesday and Thursday.

None of this happens today. No other feature reads the timetable service, and its `?qa` simulation is separate from the live city. The people now in RCH are fixed figures placed by `Room.patron` when a floor is built, in about 13.5 percent of the stepped-hall seats. They never arrive or leave. Moving residents come from `src/crowd.ts`, which draws at most 43 bodies near the player on a computer and 26 on a phone, for the whole view. Milestone 6 must therefore deliver three things:

- **A booking reader** inside this item. It reads the live service, and on loopback with `?qa` a capture case can replace it with fixed test bookings. The test bookings reach only this item.
- **A seat list** for each class: one city ID for each seat, with an arrival and a leaving time. This list is what the counts below are measured on.
- **Bodies for the list.** Seated people use the present fixed-figure path. People walking in or out use crowd bodies while there is room, and beyond that a simple walking figure owned by this item. They are not in `crowd.selected`, so the player cannot talk to them. The cost of 352 seated figures and of the walking ones has not been measured. Measure both first, because check 16 depends on it.

- The timetable decides which class is where. City residents fill the seat list.
- Arrivals start 10 minutes before the class, at the timetable's `approach` signal. Its `dismiss` signal starts the exit.
- At dismissal, rows empty from the aisle inward. In each aisle people keep 0.900 m apart and walk at 1.200 m/s, so one aisle passes 1.200 / 0.900 = 1.333 people a second. A full RCH 101 needs at least 352 / (4 × 1.333) = 66 s to clear its aisles. Require the room to be clear of its audience within 180 s. The spacing, speed and limit are chosen.
- People leaving RCH 101 split between its level 1 and level 2 doors by which is nearer along the aisle. Rows in the upper half go up.
- The main elevator is never the default way out for someone who can use the stairs. The four flights between levels 2 and 3 carry the crowd.
- An empty room shows its last class: chalk or marker left on the boards, a few tablets left down (1 in 20, chosen), and the lights still on for 15 minutes.

### Damage and detail

- Give each kit chair, desk run, tablet, board, screen, lectern, projector and step light the damage parts the kit defines. Give each plate, bench, chair, cork board, vending machine and pay phone the parts its own item defines.
- Much of RCH already has damage parts. For every loaded floor `src/things/damage-model/world.ts` registers wall segments as `room:43250607/<level>/bay/<n>` or `/fixture/<n>`, seats as `/seat/<n>` and panes as `/pane/<n>`, and the shell as `shell:43250607/0/walls/<n>`. Anything lower than 1.55 m, including the eight octagon guards, is there as wood. At 0 points each already stops blocking the way, but nothing changes in the picture.
- Registering a second part under the same key throws. This item adopts those keys and supplies the missing pictures. It registers only what has no part yet: door leaves where the door item has none, and ceiling panel bays.
- The number in a key is the order of building. Removing old furniture shifts the later numbers, so a saved break could move to another wall or seat. Milestone 1 must keep each old number reserved, and prove it with a save made before the switch.
- All parts start at 100 condition points. Use the shared material divisors: thin glass 0.2, laminated 0.4, plasterboard 0.5, wood 1, sheet metal 2, brick and concrete 4. A blow of 20 damage points on thin glass costs 20 / 0.2 = 100 points and breaks it. The same blow on brick costs 20 / 4 = 5.
- Concrete floors, columns, stair flights and outer brick walls record damage and show marks, but do not open holes. That needs the building destruction item. Shell walls are registered with `removable: true` today, so one at 0 points stops blocking while its bricks are still drawn. Milestone 7 changes that for the RCH shell only.
- A broken guard panel no longer stops anyone. A player or resident can then fall 3.556 m from level 3 to the concourse, and the fall follows the ordinary fall rules. Today the player would stand on air, because `Physics.height` answers with the level 3 floor even over the opening. Milestone 7 adds the octagon as a place with no floor there and in the player's support test, `src/things/player-controller/support.ts`. Loose objects already collide with the drawn floors.
- Prepare a room before it can be seen. On a computer, request a glazed interior when the player is 74 m away and have it ready by 60 m. A phone starts loading at 60 m today, so there require it ready by 50 m, which is chosen.

## States and edge cases

- **Two owners.** A room never shows old and kit furniture together, or two sets of seat points. The switch happens in one step after `hallReady`. If the kit fails to open one hall, that is a `hallFailed` answer: the room keeps its old furniture and logs one failure naming the room. An error thrown in any feature's `setup` is different. It stops every feature and the map, so this item's `setup` must catch its own loading errors.
- **Rooms with someone in them.** Do not switch furniture while the player or anyone on a seat list is seated in the room. The fixed background figures do not count and go with their seats. Wait until it is empty, or until it is next loaded.
- **RCH 101 on two floors.** Levels 1 and 2 are one hall with one layout and one set of 352 seats. All three RCH floors load together, and `rooms.load` for another floor returns the one already loaded. The kit must therefore be opened once for the pair, not once for each floor.
- **RCH 307.** Its rows are split by a cross-aisle at the corridor doors. Rows 1 to 5 are flat and rows 6 to 9 rise. The bank behind row 5 ends 10.552 m from the front of the room and the row 6 desk front at 11.671, so the aisle is about 11.671 − 10.552 = 1.12 m wide today. Keep at least that. It cannot be widened to 1.500 m without moving seats by more than the 0.010 m allowed above.
- **Mirrored fans.** RCH 301 is the mirror of 302. Mirror positions and seat angles, never the lettering, the tablet side or the lectern panel.
- **Low headroom.** The passage to E2 has 2.551 m and the DWE passage 2.496 m. Neither may gain a hanging sign lower than 2.100 m, chosen to clear a tall jumping resident's head at a walk.
- **Someone in the way of the lift doors.** The doors reopen and wait 3.0 s. After three tries they stay open until the doorway is clear.
- **Power cut while the lift is moving.** It slows at 2.0 m/s² and stops, its light goes to the emergency level, and it lowers on its battery to E2 level 0 at 0.075 m/s, which is chosen. The longest descent is 1.497 / 0.075 = 19.96 s. The doors then unlock, open and stay open. The general rule in the elevators spec would leave this car between floors, because every point of its travel is within 1.484 m of a landing, so battery lowering must be a setting of this bank. No power signal exists today, so milestone 5 supplies a test control for it.
- **Broken lift.** At 0 condition points on a door or the key switch, LIFT 2 is out of service. Residents who need it use the outdoor route by the ramped entrance nearest DWE, chosen by navigation's `stepFree` profile.
- **Lost key.** The counter issues another after one day. The old key keeps working for whoever has it until its loan ends. This item never revokes a key or changes the lock.
- **Class running late or cancelled.** Read the timetable's changed record. A cancelled class in 1501 opens the DWE route at once.
- **Player asleep or skipping time.** Settle rooms to the state at the new time. Do not replay the class changes in between.
- **Summer and holidays.** Rooms with no class are open and empty. The lounge keeps a few people in exam season.
- **Player seated when a class starts.** The seat stays theirs. The resident assigned to it takes another free seat, or stands if there is none.
- **Falling into the opening.** An object dropped through the octagonal opening lands on level 2. If the detail system ever unloads one floor alone, level 2 must be ready before the opening is visible.
- **Broken board, screen or lectern.** It stays broken until the building's repair crew replaces it. A lecturer without a screen teaches from the board.
- **Saving.** Store only what differs: broken parts through the damage model, the key through inventory, and board writing through its own item. Reloading during a class rebuilds the same class, because the seat list comes from the booking and the city IDs and not from a save.
- **Missing data.** This is the state today. Without a registry release, players keep the old labels. Without a timetable release, `roomAt` answers `unknown`, so keep today's sparse background people.
- **Counts at class time.** Take background people out of a room before its seat list is used, so no seat is shared.

## Interfaces

Code goes in `src/things/rch-coutts-lecture-hall/`, tools and Blender sources in `tools/things/rch-coutts-lecture-hall/` and assets in `public/assets/things/rch-coutts-lecture-hall/`. The feature uses `setup(ctx)`, `ctx.get`, `ctx.signal` and `ctx.onCleanup`.

### Provided

- `layouts()` returns the twelve kit layouts by room, with their revision.
- `rooms()` returns all 22 rooms with level, doors, seats, aisles, teaching position and approach.
- `link(id)` returns `rch-dwe` or `rch-e2` with both ends, width, slope, and `open` or `closed` with a reason of `class`, `locked`, `broken` or nothing.
- `lift()` returns the small lift's level, phase, doors, occupants and service state. `call(actor, level)` returns `accepted`, `already here`, `key needed`, `full`, `out of service` or `no such stop`. An unknown actor or link name returns `unknown`, never silence.
- `issueKey(actor)` returns the inventory record, `already issued`, or `refused` with the inventory's reason. It sends one inventory request with this item as `producer`, a rising `serial` and the current revision of each unit in `expected`. If a revision is old, it reads again and tries once more. The counter that milestone 5 adds in Needles Hall calls it.
- `subscribe(listener)` reports `hallSwitched`, `hallKept`, `linkChanged`, `liftCalled`, `liftArrived`, `liftRefused`, `liftStopped` and `keyIssued`, each once, after the state has changed. Events go out at the end of the update, and a listener that throws is logged and does not stop the others.

### Used

The last column says what happens when an item is not built, or is built and answers "unknown" or refuses. A built item in `requires` is always there: if one fails in `setup`, the whole game stops, so no fallback can cover that.

| Item | What this item asks of it | If it is not built, or gives no answer |
|---|---|---|
| campus-building-registry | `byFootprint('campus', 43250607)`, `levels`, `entrances` and `display`. The name is already in `fixed.ts` | Block ID from the plan |
| room-plates | New RCH rows in its survey list. It attaches each floor itself, and `attachFloor` throws for any list but its own | Keep the old labels on that floor |
| academic-corridor-kit, not built | `fit` and `mount` for 2 benches, 3 chairs and 2 cork boards | Keep the five carrels and notice panels |
| lecture-hall-kit, not built | `describeHall` and `openHall` for each stepped room | Keep the present furniture |
| level-of-detail | `registerPart`, `changePart`, `registerOpening`, `prepareViews`. Each part needs a full-detail form, and a repeated key throws | Full detail everywhere |
| damage-model | The parts it already registers for RCH, `bindOwner`, `readPart`, `subscribe`, and `registerPart` for new parts only | Parts stay sound |
| uw-course-timetable, no data released | `roomAt`, `next`, `flow` and `subscribe`, with registry venue IDs | DWE route open, background people only |
| navigation | New edges for the two joints, and `registerGate` for them and LIFT 2 | Links always open |
| inventory-and-ownership | `issue` then `loan` for one key item, and its credential test | Lift refuses the call |
| building-access-hours, not built | `state(portal, instant)` for the four court doors and both links | Open |
| building-elevators, not built | `registerBank` for the main elevator and LIFT 2 | The main elevator keeps its floor picker. Milestone 5 builds the LIFT 2 car here, and until then it keeps the picker without a key test |
| computer-lab-kit, not built | All equipment in RCH 108 | Present workstations |
| campus-vending-microwaves and vending-and-self-checkout-screens, not built | `place` for four machines | Present machines and counters |
| campus-indoor-route-network, not built | It reads `link` for both links and owns route choice | Navigation gates only |

Do not list an item that is not built in `requires`. `ctx.get` throws for an unknown name, and that stops the game from starting.

### Who owns the shared places

- The E2 passage, its stairs and its walls stay in `src/eng-two-tunnel.ts`. The tunnels and bridges item owns their finishes later. This item owns only the behaviour of LIFT 2 and the sign beside it. If building-elevators is built first, this item registers its key test, 8.0 s hold and battery lowering with that bank and builds no car. If it comes later, it takes over the car's motion, which already uses its figures, and must accept those three settings.
- Room 1501 and the passage from it belong to Douglas Wright Engineering. This item reads its booking.
- Seats, desks and boards have one furnishing owner for each room. Floors and steps have one support owner for each level: `raked` and the current decks stay in charge of walking heights, and the kit supplies only what is drawn on them.

### Existing code touched

- `src/coutts-classes.ts`, `coutts-halls.ts`, `coutts-cove.ts`, `coutts-fan.ts` and `coutts-seat.ts`: add a switch that skips drawing the old chairs, desks, boards, screens and lecterns for a room the kit has taken. Keep the zones, seat records, floor heights and barriers.
- `src/coutts.ts`: remove the carrels in 123A, the notice panels and the labels replaced by plates. Keep slabs, stairs, elevator, concourse and Helix.
- `src/coutts-plan.ts`, `coutts-landing.ts`, `coutts-skin.ts` and `coutts-steps.ts`: no change to geometry, except that the orange 110 and 112 signs in `coutts-landing.ts` go. Damage parts and openings are read from them.
- `src/eng-two-tunnel.ts`: `accessLift` drops its solid block, drawn doors and end walls once the working car is ready, and reports its record to this item. Its position, stops and call points do not change.
- `src/interiors.ts` and `src/lift.ts`: from milestone 5, do not offer the picker for the lift named "Coutts passage". Keep the name, because `tests/eng-two.test.mjs` and the phone signal tool look it up.
- `src/eng-physics-study.ts` and `src/eng-bell.ts`: an optional argument for a dead phone. The phones in E2 and E3 do not change.
- `src/physics.ts` and `src/things/player-controller/support.ts`: the place with no floor inside the octagon.
- `src/things/navigation/rooms.ts`: edges for the two joints.
- `src/needles.ts`: the key counter.
- `src/things/room-plates/` survey list and `src/things/damage-model/world.ts`: the RCH plates and the numbers kept for removed parts.

These callers read RCH and must keep working: `campus.ts`, `buildings.ts`, `layout.ts`, `levels.ts`, `physics.ts`, `site.ts`, `grass.ts`, `rack-sites.ts`, `rack-pads.ts`, `field-guides.ts`, `eng-east-joins.ts`, `eng-east-plan.ts`, `eng-south-interior.ts`, `eng-south-plan.ts`, `eng-south-signs.ts`, `eng-two.ts`, `eng-two-plan.ts` and `eng-wright-teach.ts`. So must the survey tools `sight`, `walk`, `clearance`, `desk-rows`, `door-steps`, `deck-steps`, `teaching`, `curves` and `academic`, and the tests `coutts`, `coutts-steps`, `coutts-wall`, `eng-two`, `eng-south`, `lecture-rows`, `arts`, `davis-contact`, `porter`, `racks` and `reconstruction`. Update an expected value only where this spec changes it: the five carrels in 123A and the room labels.

## Coverage

One building, block 43250607, three storeys, on the University of Waterloo main campus. Counts come from `tools/survey/inventory.json` and `public/assets/assembly.json`.

| Level | Rooms and seats | Total |
|---|---|---|
| 1 | 101: 352, 103: 120, 105: 110, 106: 32, 109: 32, 110: 105, 112: 115 | 866 |
| 2 | 204: 68, 205: 40, 206: 40, 207: 72, 208: 30, 209: 30, 211: 108, 212: 32 | 420 |
| 3 | 301: 159, 302: 159, 305: 84, 306: 70, 307: 112, 308: 70, 309: 84 | 738 |

That is 7 + 8 + 7 = 22 rooms and 866 + 420 + 738 = 2,024 seats, all placed by hand from the plan data. RCH 108, 123A, 123B, the concourse and the two links are also covered.

There are also 4 court doors, a main elevator with 3 stops, 2 diagonal flights between levels 1 and 2, 2 curved and 2 return stairs between levels 2 and 3, and 4 short flights to raised rear doors.

Service rooms that the present plan keeps closed stay closed and locked. Washroom doors get plates in the places the university's page gives. Their interiors are out of scope.

## Art direction

RCH has two ages. The two lower floors are the 1967 building: painted block, warm plaster, exposed pipes, brown carpet and brick. Level 3 is the later addition: pale walls, grey desks, black chairs and coved light.

- Outside brick stays brown, #684134 and #754939, over a concrete base. Keep the curved nose and conical rooflight clear of new signs.
- Lower-floor walls are #EBE3D5 with #554B44 trim. The pipes and beams over 103, 105, 110 and 112 stay ochre, #D6BD83.
- RCH 101 has a dark grey floor, #645E5A, wood stage panels, pale acoustic leaves on the side walls and five bridges of light overhead.- The two hanging signs keep their green face, #275C4D, with cream letters.
- LIFT 2 is brushed steel, scratched to wheelchair-footrest height at 0.200 m. Its key switch is a 60 mm round plate with a red ring, 1.100 m above the floor, chosen to be reachable from a wheelchair.
- Use the approved reference assets for benches, furniture and wall bays, and shared library materials. Add no private texture.

A room with a class is fully lit. During slides the front third dims to 30 percent and the step lights stay on. At night the court doors and the rooflight glow, and the lower floors show nothing outside.

Sounds are small and local. RCH 101 echoes longest. Tablets knock, the lift hums and clicks, and vending machines buzz. Concourse voices reach level 3 through the octagon.

### Rendering allowance

For RCH 101 at full detail, the largest hall, use the kit's limits:

| Part | Count | Triangles each | Total |
|---|---|---|---|
| Chairs with tablets | 352 | 1,200 | 422,400 |
| Step lights | 192 | 192 | 36,864 |
| Row and aisle strips | at most 64 | 640 | 40,960 |
| Lectern, three board bays, screen, projector | 1 set | 5,600 + 3 × 1,200 + 1,400 + 2,600 | 13,200 |

The total is 513,424 triangles, or 1,026,848 with one shadow pass. At the middle level it is 352 × 480 + 192 × 96 + 64 × 320 + (1,800 + 3 × 480 + 600 + 840) = 212,552. At the lowest it is 352 × 160 + 192 × 48 + 64 × 160 + (480 + 3 × 192 + 240 + 320) = 77,392. After batching, one hall uses at most 96, 64 and 40 colour draws at the three levels, with the same limits for shadows.

At most two halls may be at full detail in one view, as from a doorway facing another open door. Halls hidden by walls draw nothing. The seven lounge and corridor fittings use at most 7 × 8,000 = 56,000 triangles and 7 × 8 = 56 draws. The whole view must stay inside the game's own limits of 1,500 draws and 5,000,000 triangles on the laptop, and 1,200 and 4,000,000 on the phone.

All of these are chosen ceilings. Nothing in RCH has been measured. `tools/things/performance-budget/ledger.mjs` also holds a view to 1.2 times its recorded baseline where that is lower, so milestone 1 must first record the present draws, triangles and frame times at poses A to E on both devices.

## Milestones

```json
[
  {
    "title": "Furnish RCH 101 with the lecture hall kit",
    "goal": "Build the layout for the two-storey theatre from its present rows, make its old furniture removable as one set, switch 352 seats, 192 step lights, the board wall, lectern, screen and projector to the kit, and keep every seat, sightline and aisle result."
  },
  {
    "title": "Furnish the other eleven stepped halls",
    "goal": "Fit the kit to 103, 105, 110, 112, 204, 211, 301, 302, 305, 307 and 309, with their own colours, rises, cross-aisle and mirrored fan rows, for 1,224 more seats."
  },
  {
    "title": "Put up room plates and direction signs",
    "goal": "Add the 15 missing rooms and Helix to the plate survey, replace every room label with a plate beside its door on all three levels in test mode, including the raised rear doors, and finish the two hanging signs and arrow sheets."
  },
  {
    "title": "Build the lounge near the Helix lab",
    "goal": "Furnish bays 123A and 123B with benches, lounge chairs, carrels, cork boards and the working pay phone, place the second phone and the four vending machines, and keep Helix at its published counts."
  },
  {
    "title": "Run the small lift and both links",
    "goal": "Replace the LIFT 2 picker with a keyed car that travels, issue its key at a new Needles Hall counter, give residents routes through both links, and close the DWE route while a test booking or the live timetable has a class in 1501."
  },
  {
    "title": "Fill and empty the building at class change",
    "goal": "Build the seat list and the bodies for it, and connect all 22 rooms to test bookings and the live timetable so residents arrive, sit, leave by the nearest doors and leave traces, with RCH 101 clear within 180 seconds of dismissal."
  },
  {
    "title": "Make the building breakable and fast to draw",
    "goal": "Show breakage on the walls, glass and guards that already have damage parts, add doors and ceilings, let people fall through the octagon, connect every opening and part to the detail system, and hold the draw, triangle and frame limits in the busiest views."
  }
]
```

## Acceptance checks

None of these checks was run while writing this spec. The expected numbers come from the code and data named above.

### Setup for every check

Use capture-harness cases on loopback with `?qa`, with `viewport` 1,440 × 900 at scale 1, `when: "2026-10-06T13:00:00-04:00"`, `sky: "Clear"`, `seed: 37`, the `pose` and `level` below, and waits for `game`, `fonts`, `terrain` and `pose`. Do not replace `Date.now` alone: the harness sets the game's date, clock and random numbers together from these fields. Load RCH with `rooms.load`, enter it and wait for `room.ready`.

Each milestone registers its own adapter with `registerCapture` for the controls its checks need: forcing a kit or plate failure, switching a room, setting test bookings, giving a key, cutting power, and stepping the clock. None of these exists now. A check can be set up only when its milestone and the kits it uses are built. 6 October 2026 is a Tuesday, when real classes last 80 minutes, so the 13:30 to 14:20 classes below are test bookings, not a timetable claim. The chase camera is 2.70 m behind. Yaw is in radians, and the view direction is (−sin yaw, −cos yaw) in east and south.

| Pose | Level | Local x, z | World east, south | Yaw | What it shows |
|---|---|---|---|---|---|
| A | 1 | 16.400, −0.756 | 117.548, −38.249 | −1.1117 | RCH 101 from the stage, facing the seats |
| B | 1 | −3.000, −4.600 | 98.453, −33.098 | −2.6825 | The lounge, along the passage |
| C | 2 | −0.600, −9.500 | 98.433, −38.554 | 0.4591 | The corridor to the E2 link and its sign |
| D | 3 | 21.000, −0.093 | 121.965, −39.694 | −1.1117 | The foot of an upper hall aisle, facing up |
| E | 3 | −7.500, 16.680 | 103.850, −12.027 | −1.1117 | The door of RCH 305 from the corridor |

The yaw for a view along local +x is 0.4591 − π/2 = −1.1117. The camera pitch is 0.18. No plan wall comes within 0.5 m of any pose in `assembly.json`, but furniture, stairs and the view itself were not checked in the game. First confirm that each pose is on clear floor. If one is not, move it along its view direction in steps of 0.25 m and record the new value.

For each milestone, capture the player's normal view at its pose, then a wide view from a recording camera 3 m higher and 4 m further back, moved forward to clear any wall, with a 70 degree vertical field. Look at every picture at full size.

**Detail comparison.** Capture the same frozen view twice, once with every part at full detail and once with the normal selection. Repeat 60 m from the building at its court side. The largest difference must be 1 of 255 in any channel at every one of the 1,440 × 900 = 1,296,000 pixels, with the same coverage. Assets on their own in the review tool may differ by 2 of 255.

### Checks

1. **Milestone 1, normal and wide view.** From pose A, switch RCH 101 to the kit. Require one `hallSwitched`, 352 chairs, 352 tablets of which 32 are left-handed, 192 step lights, one lectern, three board bays, one screen and one projector. No chair from the old set remains. Every seat is within 0.010 m and 0.5 degrees of its old position. The rows climb out of view without a gap at the level 2 floor. Run the detail comparison.
2. **Milestone 1, regression.** Run `node --test tests/coutts.test.mjs`. Require 4 doors, storeys 1, 2 and 3, 16 walkable flights at each of three offsets, and zero blocked sightlines on 2,024 × 9 = 18,216 rays. This passes or fails on the old furniture unless `sight.mjs` counts kit chairs, so run it with the kit's layouts too. Load a save made before the switch with one wall of RCH 101 at 0 points, and require the same wall at 0 points after it.
3. **Milestone 1, edge case.** Sit the player in the front row and request the switch. Nothing changes while the seat is taken. Stand up and require the switch within one update. The fixed background figures in the room do not block it: they are taken out with their old seats. All three floors are already loaded together, so count the hall's seats over levels 1 and 2 and require 352 in total, not 704. Repeat with a kit file forced to fail, and require the old room complete with one failure message naming RCH 101, and the rest of the game still running.
4. **Milestone 2, normal and wide view.** From pose D, inspect RCH 302, then its mirror at local z = 2 × −0.756 + 0.093 = −1.419 in RCH 301. Require 159 seats, two 10-step aisles and a 1.417 m rise in each, with readable lettering in both. Visit each of the other nine rooms from the front of its side aisle. Require 1,576 − 352 = 1,224 kit seats across the eleven rooms. Run the detail comparison in 302 and 211.
5. **Milestone 2, edge case.** In RCH 307, before the switch, slide a 1.800 m tall probe along the cross-aisle between rows 5 and 6 and record the widest one that passes. The plan data gives about 1.12 m. After the switch require the same width within 0.010 m, and walk the player through. The game has no wheelchair body today, so stand in for one with a 0.700 m wide, 1.200 m long probe, sizes chosen. Walk up from row 6 and require 5 steps of 0.152 m within 0.002 m. In 110 and 105, enter by the raised rear door and require a floor 0.579 m above the corridor.
6. **Milestone 3, normal and wide view.** In test mode with the milestone's survey rows added, from pose E, require a 240 × 122 mm plate reading 305 beside the door, centred at 1.530 m, and no label above it. From pose C, read "Engineering 2" on the hanging sign and find the arrow sheet within 2 m. List every door of the 22 rooms and require a plate or a shared plate for each one, with no plate behind an open door. Open the same view without `?qa` and require the old labels, since the registry has no release. Run the detail comparison at both poses.
7. **Milestone 3, edge case.** At the rear door of 110, require the plate centre at 0.563 + 0.016 + 1.530 = 2.109 m above the level 1 floor within 0.010 m. Give one level 2 row a replacement stamp that does not match its old label, which makes that floor fail. The old labels stay on all of level 2 and the plates stay on levels 1 and 3, because each floor publishes as a whole.
8. **Milestone 4, normal and wide view.** From pose B, require 2 benches, 3 lounge chairs and one pay phone in 123A, 5 carrels in 123B and none in 123A. Sit in all 9 lounge places in turn. Move a 1.500 m wide probe along x = −2.700, west of the columns, from z = −5.000 to 3.500 and require no contact. Turn to the end wall for the phone. Lift the receiver on level 1 and hear a tone. Lift the one on level 2 and hear none. Run the detail comparison.
9. **Milestone 4, edge case.** Count Helix: 7 workstations, 7 laptop places and 11 outlets. At the elevator, require 4 machines at the listed positions and buy one item from each kind, which already works today. Break one bench by a 100 point blow to its wood, and require 100 − 100 / 1 = 0 points, no seats on that bench and 9 − 3 = 6 lounge seats left.
10. **Milestone 5, normal and wide view.** Stand at the LIFT 2 landing on E2 level 0, at E2 local (10.719, 222.004), facing the doors. Without a key, press E. Require `key needed`, one click, no movement and no message box. Give the player a key through `issueKey` and press E with the car idle at level 0. The switch turns at 0.30 s, so require the doors fully open at 0.30 + 0.30 + 1.75 = 2.35 s. Choose level 1 and require open doors at the far end 9.779 s after the first doors begin to close, within 0.10 s, with the player never placed there by `Interiors.choose`. Move the clock past the end of the term and require `key needed`. Walk the flight beside it and require 10 risers of 0.150 m. Run the detail comparison at the landing.
11. **Milestone 5, edge case.** Use navigation's test control to send one resident, marked as a key holder, through the lift, and step in beside them without a key. Require both people carried and visible in the car. Cut the power halfway up, at 0.749 m and 0.607 m/s. The car takes 0.607 / 2.0 = 0.30 s and 0.607² / (2 × 2.0) = 0.092 m to stop, then lowers 0.841 m in 0.841 / 0.075 = 11.21 s. With 0.30 s to unlock and 1.75 s to open, require open doors at level 0 after 13.56 s, within 0.20 s. Hold a box in the doorway and require three reopenings, then doors that stay open.
12. **Milestone 5, the DWE route.** With RCH and DWE both loaded, use test bookings to put a class in DWE 1501 from 13:30 to 14:20, and navigation's test control to send one resident at a time from RCH 212 to DWE level 1. At 13:25 require the passage, with the new joint edge in the route. At 13:35 require a route outside. At 14:20, after dismissal, require the passage again. Before milestone 5 no such route exists at any time. Walk the player through at 13:40 and require no barrier. In a second run, cancel the class at 13:50 and require `linkChanged` once more, with the link open.
13. **Milestone 6, normal and wide view.** With a test booking, put 352 people in RCH 101 from 13:30 to 14:20. From pose A, capture 13:19, 13:28, 14:00, 14:20 and 14:23. Require nobody from the list in the room before 13:20. At 14:00 require 352 list entries seated with no shared seat, and 352 figures drawn, however many crowd bodies there are. At 14:23, which is 180 s after dismissal, require no audience left. Do it on the phone too, where the crowd has at most 26 bodies. Record how many left by each level. Run the detail comparison at 14:00.
14. **Milestone 6, edge case.** Sit the player in an assigned seat at 13:25. Require 351 residents in seats and one standing or placed elsewhere. In a new run, skip from 13:00 to 15:00 and require an empty room, about 352 / 20 = 18 tablets down within 6, and lights off, because 14:20 + 15 minutes = 14:35 has passed. Then clear the test bookings, so the live service answers `unknown`, and require the present background people and no error.
15. **Milestone 7, damage.** On level 3, strike one guard panel at the octagonal opening until it breaks. Its part is wood, so 100 points of damage break it. Require that panel alone gone from the picture and the collision, and a dropped ball landing on level 2, 3.556 m below within 0.050 m plus its radius. Walk the player through the gap and require a fall to level 2, not a walk on air. Give a court door's thin glass a 20 point blow and require 100 − 20 / 0.2 = 0 points and an open pane. Give the brick the same blow and require 100 − 20 / 4 = 95 points and no hole. Bring that brick to 0 and require that it still blocks the player. Save, reload and require the same parts broken. Clear the gap, repair the panel with `beginRepair`, `advanceRepair` and `finishRepair`, authorised by the part's owner, and require it solid again.
16. **Milestone 7, performance.** Use the busiest views: pose A with 352 people seated, the concourse at 14:21 during class change, and the court at 60 m by night. In pose A require the hall alone without people at or below 513,424 triangles and 96 draws in the colour pass, and 1,026,848 triangles with shadows. Require the whole frame at or below 1,500 draws, 5,000,000 triangles, 20 ms at the 95th percentile and 50 ms at worst on the laptop, and 1,200 draws, 4,000,000 triangles, 35 ms and 70 ms on the phone. Record the same views before the change, and compare in the same session. No baseline for them exists yet. Where 1.2 times a recorded baseline is lower than a limit, the lower number applies.
17. **Milestone 7, detail in motion.** Walk from 80 m away to the court doors, then down to RCH 101. Require interiors requested by 74 m and ready by 60 m on a computer, and requested by 60 m and ready by 50 m on a phone, no visible change of level, and no empty room seen through glass or the octagonal opening. Run the detail comparison at 60 m, at the doors and at each pose. Then leave and return ten times, and require the same count of parts, listeners and textures as after the first visit.

## Out of scope

- Room 1501, the DWE passage walls, the E2 passage walls and stairs, and all of E2 and DWE beyond their link doors.
- Which route a resident prefers across campus. The indoor route network owns it.
- Workstations, printers and card readers in Helix.
- What vending machines sell, coin calls, and what is printed on notices.
- Which courses use which room, enrolment, attendance and exams.
- New furniture for the ten flat rooms, and washroom interiors.
- Holes in structural walls, floor collapse and roof damage.
- The main elevator's motion, which belongs to the building elevators item.
- Changes to the outdoor steps, planters, racks and court.
- A quest, job or prank set here. Other items may use the rooms, key and links for them.
