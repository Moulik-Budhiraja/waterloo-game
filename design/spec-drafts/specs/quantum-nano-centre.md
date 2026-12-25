# Mike & Ophelia Lazaridis Quantum-Nano Centre

## Summary

The Quantum-Nano Centre becomes a research building that a passer-by can see working. Orange windows at ground level look into a cleanroom where people in white suits tend machines. Clear glass behind the honeycomb and along the Institute for Quantum Computing (IQC) wing shows offices, corridors, lights and researchers. The game already has a surveyed shell, six walkable levels, stairs, lifts, lecture halls, classrooms and both bridges, so this item keeps that geometry. It replaces the opaque painted glass, fills the empty laboratories and offices, closes the cleanroom to the public, and makes the glass breakable. Near and far forms must look the same.

## References

Pages were consulted on 24 December 2026 unless an entry says otherwise. "Inferred" means that the evidence suggests a value without stating it. "Chosen" means that no source gave it.

**The building**

- The [Halsall award submission](https://www.canadianconsultingengineer.com/awards/pdfs/2013/A7_LazaridisQuantumNanoCtre.pdf), 2013, describes three volumes joined by an atrium: the IQC bar to the north, the nanotechnology block with its steel honeycomb to the south, and a low cleanroom and metrology wing to the west. Take the massing and bamboo finishes.
- [Canadian Consulting Engineer](https://www.canadianconsultingengineer.com/features/award-of-excellence-buildings-the-mike-and-ophelia-lazaridis-quantum-nano-centre/), 1 October 2013, gives 26,476 m².
- [Building magazine](https://building.ca/feature/going-big-to-go-small-really-small/), undated, describes two steel bridges, sensitive laboratories below grade, a burnished block podium and back-painted glass writing walls. Take those materials.
- [Waterloo Heritage](https://waterlooheritage.com/2017/02/17/quantum-nano-centre/), 17 February 2017, has photographs. Take the slender dark mullions behind heavier pale tubes.
- [Wikipedia](https://en.wikipedia.org/wiki/Mike_%26_Ophelia_Lazaridis_Quantum-Nano_Centre), undated, says the IQC windows vary in reflectivity. Take a varying pattern.
- [HDR](https://www.hdrinc.com/portfolio/mike-ophelia-lazaridis-quantum-nano-centre), undated, lists cleanroom, teaching laboratories, and faculty and graduate offices. Take that mix.

**The cleanroom and laboratories**

- The [IQC snapshot of the fabrication facility](https://uwaterloo.ca/institute-for-quantum-computing/news/iqc-snapshot-qnfcf), 15 November 2024, says the orange atrium windows look into the cleanroom. Film and lighting that block ultraviolet light give the colour. 220 people used the room in a year. Take the amber light, the suits and the busy but uncrowded floor.
- The [facility page](https://uwaterloo.ca/quantum-nano-fabrication-and-characterization-facility/about), undated, gives 6,750 square feet under filter, which is 627 m². The matching zone in the game measures 26.68 × 22.7 = 606 m². The location is inferred from that match.
- The [metrology page](https://uwaterloo.ca/quantum-nano-fabrication-and-characterization-facility/qnc-lab-equipment-0/qnc-metrology-labs), undated, names B703, B709 with a JEOL JEM-F200 microscope and B711 with a Zeiss Auriga 40, directly below the cleanroom.
- The [IQC laboratory page](https://uwaterloo.ca/institute-for-quantum-computing/about/facilities-and-labs), undated, names superconducting qubit, atomic, optics, spin and communication laboratories. Take five different kinds of room.
- The [virtual tours](https://uwaterloo.ca/quantum-nano-fabrication-and-characterization-facility/virtual-tours), undated, could not be opened on the writing computer, so equipment sizes below are chosen.
- The [access policy](https://qnfcf.uwaterloo.ca/data/general/operating-policies/facility-access-control-fob), undated, requires a fob and PIN and forbids following someone through a door. This is taken from [building-access-hours](building-access-hours.md), which read the policy.

**Getting around**

- The [accessibility page](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/quantum-nano-centre-qnc), undated, lists automated entrances, both overpasses, washrooms by floor and a first-floor study area. Take the automatic doors.
- [IQC directions](https://uwaterloo.ca/institute-for-quantum-computing/join-the-quantum-journey/iqc-locations-directions-and-parking), undated, put reception in room 1212.
- The [building map used by GEESE-ON](https://uwaterloo.ca/astrophysics-centre/sites/default/files/uploads/documents/qnc_floor_plan_0.pdf), 1 September 2025, a schematic without scale, shows seven numbered rooms and "Orange labs" beside the atrium.
- The [classroom tour](https://my.matterport.com/show/?m=2LARFbjReAN), undated, and the [2018 room inventory](https://wolczuk.com/room-capacities.pdf) are the sources already used for the classrooms. Their measurements and capacities are taken from the existing survey and [classroom-kit](classroom-kit.md).

The [Facilities floor plan index](https://uwaterloo.ca/facilities/floor-plans) did not deliver the QNC drawings to the writing computer. The wall and door records `QNC-0` to `QNC-5` in `public/assets/assembly.json` are the plan authority instead.

**What exists.** The code was read and measured with Node scripts on 24 December 2026. No game was run. The exterior builds 48,346 opaque and 158 glass triangles near, and 13,271 opaque and 0 glass triangles far. The honeycomb glass has an opaque mirror face behind it. The IQC screens and the amber windows are opaque painted faces. The cleanroom zone is empty and the public can walk into it.

**Limits of today's code.** This item must solve these itself:

- `Interiors.load` builds all six floors in one synchronous step when the player is within 74 m of a door (60 m on a phone). It shows them within 71 m (57 m). A capture camera loads nothing.
- From outside, `crowd.ts` draws a room's people only within 23 m of the player and 6.24 m of their height. It selects at most 43 people, or 26 on a phone.
- Perception treats every solid pane as an opaque wall. A floor that is not the active room has light 0.
- No resident is assigned to QNC.
- No reader takes a PIN, no two doors interlock, and nobody answers a knock.
- Most doors on levels 3 to 5 are fixed closed leaves with a wall inside.

## Player experience

I come down the path west of the building at dusk. A strip of orange light runs along the wall above my head height. Behind it someone in a white hood carries a tray past a row of machines. They do not look up.

Inside, I stand at the long orange window. Two people work at a bench two metres behind the glass. The door around the corner has a card reader. I press E, it blinks red, and a person coming out waits until the door shuts behind them.

I take the lift to the third floor. Through a glass wall there is a laboratory with a fume hood and a screen full of curves. I knock at a lit office. Someone looks up and answers.

From the grass east of the honeycomb I can see a person at the window on each floor. At night most of the building is dark, but a few offices and the orange strip stay on.

I cross to MC over the bridge and watch people pass below. One day I get a fob and permission. I pull on a suit and the light turns everything orange. If I throw a chair through the window instead, an alarm sounds, the people inside leave, and the window is boarded the next morning.

## Behaviour and numbers

### Coordinates and levels

Use `qWorld(x, z)` and `qLocal` from `src/quantum-plan.ts`. Every local coordinate below is in metres in that frame. The building base is y 1.98 m.

| Level | Floor y | Ceiling height |
|---|---|---|
| 0, Concourse | −3.677 m | 5.408 m |
| 1, Atrium | 2.005 m | 4.631 m |
| 2 | 6.910 m | 4.185 m |
| 3 | 11.369 m | 4.529 m |
| 4 | 16.172 m | 4.384 m |
| 5 | 20.830 m | 4.519 m |

The honeycomb rises above level 5. `qHeights` holds two more slabs at 23.618 and 28.451 m, but there is no surveyed plan for them and neither lift stops there. Call them U1 and U2. Their floors are at 2.005 + 23.618 = 25.623 m and 2.005 + 28.451 = 30.456 m. Build each as a 6 m deep strip behind the honeycomb with slab, ceiling, lights, a closed back wall and furniture. The depth is chosen because the ground views cannot see farther in. Copy the level 5 south bay dividers. They are inferred, unreachable and have no room numbers.

### Glass

Replace the painted faces with real openings. Keep every mullion, tube, sash and slab edge where it is. The tubes stand on the west, south and east honeycomb faces only.

| Glass | Where | Transmission, linear RGB | Reflection facing it | Colour source |
|---|---|---|---|---|
| Honeycomb | Four faces, 5 rows of (33.623 − 9.789) / 5 = 4.767 m | 0.42, 0.45, 0.46 | 0.18 | Current tint |
| IQC light panel | Every third panel of a screen | 0.55, 0.58, 0.58 | 0.12 | Varying reflectivity |
| IQC dark panel | The other panels | 0.30, 0.33, 0.35 | 0.28 | Varying reflectivity |
| Amber | Atrium window and west window | 0.62, 0.22, 0.01 | 0.06 | Film described by IQC |
| Interior partition | Laboratory fronts | 0.85, 0.88, 0.87 | 0.05 | Clear glass |

The numbers are chosen because no source gives a glass specification. Reflection grows toward 1 at grazing angles by the Schlick curve. Draw the sky and neighbouring buildings with the reflection the game already uses for `campusGlass`. Do not tint the interior a second time.

The honeycomb has round(45.3 / 1.46) = 31 columns on each long side and round(27.825 / 1.46) = 19 on each short side. Five rows give (31 + 19) × 2 × 5 = 500 panels before the two existing cuts at the atrium junction and the south stair. A panel is one breakable part.

The amber atrium window is centred at (−6.059, −6.354), is 20.25 m wide and 2.218 m high, and has 14 bays. The amber west window is centred at (−21.96, 1.98), is 14.05 m wide and 2.299 m high. Cut the block wall drawn behind each to the same opening. Keep the wall below and above it, and keep its collision until the glass and film are both gone. The two other orange windows, on the edge at z −13.3, face the lecture rooms at the west end. Give them the same film over the existing rooms. This is inferred from position.

### Cleanroom

The zone runs from x −21.48 to 5.2 and z −5.5 to 17.2 on level 1. Keep all 118 surveyed wall records that touch it. They already form bays on either side of a central aisle near x −7.7 and a service aisle west of x −18.7.

Close its seven openings:

| Opening | Position | Treatment |
|---|---|---|
| D1 | (−19.87, 17.27), 0.93 m | Steel emergency exit |
| D2 | (−8.14, 17.27) and (−7.13, 17.27), 1.02 m each | Main entry with reader and PIN pad |
| D3 | (−3.59, 17.27), 0.93 m | Steel emergency exit |
| D4 | x 5.2, z 0.8, no door record | Fixed wall panel |
| D5 | x 5.2, z 3.65 | 0.93 m service door with reader |
| D6 | (5.34, 15.48), 0.93 m | Steel emergency exit |
| D7 | x 5.2, z −5.5 to −1.0, 4.5 m gap | Fixed interior glass partition |

The treatments are chosen because the policy requires controlled entry but no source marks which door is which. Emergency exits always open from inside. Opening one sounds a local alarm for 10 s and shows as open to staff.

The space inside D2, between x −8.93 and −6.43 and z 13.3 to 17.2, is the gowning room. Add a partition at z 13.3 with a 0.93 m door, D8. D2 and D8 interlock: neither opens while the other is more than 2 degrees open. If power fails, both open by hand.

Cut a clear band from 1.0 to 2.4 m above the floor in the walls beside the service aisle. These are the pieces at x −18.68 from z −4.85 to −3.66, −2.34 to −1.24 and 7.37 to 9.17, and the piece at x −19.18 from z 1.26 to 4.87, which hides C6 from the west. It is chosen so that people outside see past the service aisle into the bays. Use amber lighting at linear RGB (1.00, 0.42, 0.03) in every bay, and white light in the gowning room.

Place these 14 machines, with their long side to a surveyed wall and at least 0.90 m clear in front. The list matches the published work of the facility. Exact machines and sizes are chosen.

| Machine | Size, width × depth × height | Count | Bays |
|---|---|---|---|
| Wet bench with hood | 1.80 × 0.90 × 2.10 m | 3 | North west, north east, west 2 |
| Spin coater and hotplate bench | 1.80 × 0.75 × 1.50 m | 2 | North west, north east |
| Mask aligner | 1.40 × 1.20 × 1.90 m | 2 | North east, west 1 |
| Electron beam writer | 2.20 × 1.60 × 2.20 m | 1 | East 1 |
| Plasma tool | 2.60 × 1.40 × 2.00 m | 3 | West 2, east 2, east 3 |
| Tube furnace stack | 3.00 × 1.00 × 2.30 m | 1 | East 3 |
| Inspection microscope bench | 1.20 × 0.75 × 1.50 m | 2 | West 1, east 2 |

The north bays are at z −5.5 to −1.2. Numbered bays count south from there. The placement tool must reject an overlap, a blocked door or a clear width under 0.90 m, and must then try the next free wall of the same bay in ascending x and then z.

Ten work posts serve these machines. Their local positions are C1 (−17.5, −4.0), C2 (−13.5, −3.8), C3 (−7.0, −3.8), C4 (−1.0, −3.8), C5 (3.2, −3.6), C6 (−14.5, 3.6), C7 (−2.0, 3.6), C8 (−14.5, 10.5), C9 (−1.0, 10.5) and C10 (−14.5, 15.5). The nearest wall record to any of them is 0.54 m away, at C3, so a person of 0.30 m radius fits. The tool must also test them against the placed machines.

**Entering.** This item builds the reader, PIN pad and interlock. The interlock reads both apertures from `door-handling` before it calls `request`. E at the D2 reader asks for a decision for this room. `building-access-hours` will give it. Until that ships, this item keeps its own record of who holds a fob, permission and PIN, and no one holds any at the start. Do not call the door service's `access` or `authorize`: each holds one policy, and a second caller replaces the first. With a fob and permission a PIN pad opens in the world and the player enters the PIN. D2 unlocks for 5 s. A refusal blinks red for 1 s and names the missing thing: fob, PIN or permission. Three wrong PINs lock that fob out for 5 minutes. Each person needs their own decision. If two people pass on one decision, the second is recorded as an intrusion.

**Gowning.** E at the garment rack starts putting on hood, suit, boots and gloves. It takes 14 s, moves through four visible steps of 3.5 s, and can be stopped at any point by moving. Stopping returns the unfinished garment to the rack. E at the rack again takes the suit off in 8 s. The player keeps full control of the camera. D8 opens to a permitted person without a suit, but this counts as contamination.

**Contamination.** It starts when someone enters ungowned, when a cleanroom pane is broken through, or when D2 and D8 are both forced open. An alarm inside the zone sounds for 60 s, chosen to outlast the walk out. The people inside stop within 2 s, put down what they hold and walk out by the nearest exit. The room stays closed to work for 24 game hours after the last cause ends and all openings are sealed. Nothing blocks the player. Staff who saw an intruder commit an observation of it. There are no campus police in the code, so a call waits for `campus-special-constables`. Gossip carries only the station shove story, so the news does not spread.

These times are chosen.

### Laboratories

Furnish 51 enclosed laboratories found in the wall data: 26 in the nanotechnology core on levels 3 to 5, 10 in the IQC wing on levels 3 and 4, and 15 on level 0. The use of each room is inferred from the published types.

The nanotechnology core rooms, given as x from, z from, x to, z to:

- Level 3, 8 rooms: (27.9,6.7,38.0,13.6), (10.4,6.8,19.7,13.6), (31.2,−5.3,38.0,1.6), (16.6,−5.3,23.1,1.6), (24.0,−5.3,30.4,1.6), (10.4,−5.3,15.7,1.6), (24.2,7.0,27.1,13.6) and (20.6,6.8,23.4,13.6).
- Level 4, 9 rooms: (20.6,−5.4,30.4,1.7), (31.2,−5.4,38.0,1.6), (24.0,6.7,30.7,13.6), (10.4,6.7,15.7,13.2), (19.7,6.7,23.1,13.6), (16.6,−5.0,19.7,1.6), (31.6,6.7,34.4,13.2), (35.2,6.7,38.0,13.1) and (16.6,6.7,18.9,13.2).
- Level 5, 9 rooms: (13.2,6.8,23.4,13.6), (24.0,−5.3,30.4,1.6), (28.0,6.8,34.5,13.6), (31.4,−5.3,38.0,1.6), (16.6,−5.3,23.1,1.6), (10.4,−5.3,15.7,1.7), (24.2,7.0,27.1,13.3), (35.2,6.8,38.0,13.2) and (10.4,7.0,12.4,13.0).

The IQC rooms:

- Level 3, 4 rooms: (28.9,−29.8,42.0,−18.3) superconducting, (12.6,−29.7,23.9,−24.3) optics, (11.4,−23.4,23.4,−18.4) atomic and (23.7,−29.7,28.1,−19.4) electronics.
- Level 4, 6 rooms: (28.9,−23.4,42.0,−18.3) communication, (12.6,−29.7,23.9,−24.3) optics, (11.2,−23.4,23.4,−18.4) superconducting, (34.7,−29.8,42.0,−24.0) spin, (23.7,−29.7,28.1,−19.4) electronics and (28.9,−29.8,34.2,−24.3) spin.

The level 0 rooms are (−44.4,−26.7,−36.5,−18.8), (20.3,−33.9,26.8,−23.9), (13.1,−33.9,19.4,−23.9), (12.8,−20.4,19.4,−12.8), (20.3,−20.4,26.6,−12.8), (27.6,−33.9,34.0,−23.9), (31.5,−5.2,39.5,1.5), (7.5,−5.0,16.0,1.5), (24.1,−5.0,30.6,1.5), (16.9,−5.0,23.3,1.5), (20.5,6.8,27.0,13.8), (13.3,6.8,19.6,13.8), (27.9,6.8,33.3,13.8), (34.1,6.8,39.5,13.7) and (7.6,6.8,12.4,13.8). The first six are IQC rooms and use the superconducting, optics, atomic, spin, communication and electronics sets in that order. The other nine are nanotechnology rooms. Use the first two of those nine as teaching laboratories, since HDR lists teaching laboratories without a location.

Each laboratory takes one equipment set. Assign the four nanotechnology sets in rotation, in the order the rooms are listed, starting with wet chemistry on every level.

| Set | Contents |
|---|---|
| Wet chemistry | 1 fume hood, 2 benches with reagent shelves, 1 sink with eyewash, 1 safety shower |
| Device testing | 2 electronics benches, 1 probe station, 1 rack |
| Optical characterisation | 1 optical table, 1 bench, 1 rack, 1 desk |
| Polymers and coatings | 1 fume hood, 1 glove box, 2 benches, 1 sink with eyewash |
| Superconducting | 1 dilution refrigerator in its frame, 2 racks, 1 electronics bench |
| Optics or atomic | 1 enclosed optical table, 1 bench, 2 racks |
| Spin | 1 magnet of 1.0 m diameter and 2.2 m height behind a floor line at 1.5 m, 1 rack, 1 desk |
| Communication | 1 optical table, 2 racks, 1 desk |
| Electronics | 2 electronics benches, 1 rack, 1 store cabinet |

Rooms over 60 m² take the set twice. If a set does not fit with 0.90 m aisles, remove assemblies from the end of its list and record what was removed. Every room keeps at least two assemblies.

Six core rooms end at x 38 beside the east zone: two on each of levels 3, 4 and 5. Two walls stand there, at x 38.36–38.54 and x 39.76–39.98, with a closed gap of about 1.25 m between them. Give both walls matching interior glass from 0.10 to 2.70 m above the floor, over the width of the room, and light the gap at 10 percent. The glass fronts are chosen to serve the brief. Keep existing doors. The other rooms get one 0.60 × 0.90 m vision panel in each door, also chosen.

The metrology zone under the cleanroom, from x −20.4 to 4.9 and z −4.9 to 27.3 on level 0, is already closed off. Divide it with two partitions at z 5.8 and z 16.5 into three suites of 10.7, 10.7 and 10.8 m depth. B709, the northern suite, holds a transmission microscope of 1.5 × 1.5 × 3.0 m. B711, the middle suite, holds a dual-beam microscope of 1.6 × 1.5 × 1.9 m. B703, the southern suite, holds two inspection benches. Each also has a control desk and one rack. The order of the suites is chosen because the source gives only "directly below the cleanroom".

### Offices and the window zone

The outer rooms of levels 3 to 5 form 116 surveyed bays: 44 on level 3, 44 on level 4 and 28 on level 5. Compute desks from the bay width w in metres. Use none under 2.4 m, otherwise min(4, floor((w − 0.3) / 1.65)). A 3.4 m bay gets floor(1.88) = 1 desk, and a 7.2 m bay gets min(4, floor(4.18)) = 4. The spacing is chosen to fit a 1.50 m desk and a gap. Bays wider than 10 m count as open floor and get none from this rule.

| Facade | Level 3 | Level 4 | Level 5 | U1 | U2 |
|---|---|---|---|---|---|
| IQC north | 34 | 26 | 4 | 0 | 0 |
| IQC atrium side | 25 | 28 | 11 | 0 | 0 |
| Nanotechnology south | 16 | 16 | 16 | 16 | 16 |
| Nanotechnology west | 9 | 9 | 9 | 0 | 0 |

That is 84 + 79 + 40 + 16 + 16 = 235. The open IQC floor on level 5 takes six groups of four more desks, which makes 235 + 24 = 259 workstations. Keep the four desks already placed on each of levels 3 and 4 and count them in these totals. A workstation is a 1.50 × 0.75 × 0.74 m desk, one office chair, one screen, and a seeded choice of laptop, mug, books, coat or plant.

The east zone lies between the laboratories and the honeycomb. It has a corridor from x 39.98 to 42.4 and then window rooms to x 45.9. Cross walls divide those rooms, near z −2.3, 1.8, 5.8, 9.8 and 14.9 on level 3, and near z −2.3, 1.8, 5.4, 9.0 and 12.6 on levels 4 and 5. Keep them. Levels 4 and 5 also have front walls at x 42.43–42.58, which hide the laboratories from outside. Rebuild those between z −5.6 and 12.6 in interior glass from 0.10 to 2.70 m. The survey has doors on that line on level 3 but no walls, so leave it open there.

Give levels 3, 4 and 5 two standing counters of 2.4 × 0.45 × 1.05 m at x 45.4, centred on z 7.35 and 11.15, on slim open legs. Their four posts are at x 44.85 and z 6.7, 8.0, 10.5 and 11.8. The nearest wall record is 0.62 m away. U1 and U2 have two posts each, at x 44.85 and z 7.2 and 8.8. These places are chosen because someone on the grass sees only the first metres behind the glass.

An office door is closed when its room is empty. When someone is in, the door has an even chance of standing 70 degrees open, fixed per person per day. This item first replaces the fixed leaves used here with working doors through `door-handling`, and removes the wall inside each. It adds the knock as its own target and sound, since neither exists. E at a closed office door knocks. An occupant answers after 1 to 3 s, and an empty room gives nothing.

### Researchers

There are 259 desk posts, 102 laboratory posts at two per laboratory, 3 metrology posts, 10 cleanroom posts and 16 window posts. That is 390.

| Time in Toronto | Desks | Laboratories | Metrology | Cleanroom | Window |
|---|---|---|---|---|---|
| Weekday 10:00–16:00 | 117 | 36 | 2 | 8 | 8 |
| Weekday 8:00–10:00 and 16:00–18:00 | 65 | 20 | 2 | 8 | 5 |
| Weekday 18:00–22:00 | 31 | 15 | 1 | 4 | 4 |
| Weekday 22:00–8:00 | 8 | 4 | 0 | 2 | 1 |
| Weekend 10:00–18:00 | 26 | 10 | 0 | 4 | 3 |
| Weekend, other hours | 5 | 2 | 0 | 1 | 0 |

Desk shares are 45, 25, 12, 3, 10 and 2 percent, rounded to a whole person. All counts are chosen. They respect the 220 yearly cleanroom users and the reports of late work. On statutory holidays and in the university holiday closure use the weekend rows.

These are demand limits, not extra people. `resident-model` `at(182091547)` returns nobody today. Make each post a `room.patrons` slot, which gives its person a numeric city ID and lets the player talk to them. Those IDs come from building, level and slot order, so append new slots after the existing study patrons and never reorder or remove one. U1 and U2 are not room levels, so give their posts level 5 slots with a height offset. Put a presence test on each slot, which this item adds to `crowd.ts`. Fill posts in ascending order of an FNV-1a hash of post ID and date. If too few people exist, leave posts empty. A person may be in one place only.

People must also show from the grass. Milestone 1 adds a rule to `crowd.ts`: a slot whose room has a visible outside opening may be drawn within 71 m of the player, at any height, inside the same 43 and 26 limits. `posts()` must follow the slot, not the drawn body, because selection changes as the player moves. When `faculty-and-researchers` is built its schedules decide who is present and these counts become its upper limit.

A person arrives and leaves by walking through real doors and lifts when the player can see the route. Otherwise they appear at the post only while no camera, window or mirror shows it. Changes at a table boundary are spread over 30 game minutes.

At a post the person repeats these actions with seeded lengths: work for 40 to 120 s, look at a screen for 10 to 30 s, and fetch something or walk to another post for 15 to 40 s. Use `everyday-motion-library` clips when present and the seated and standing clips already in the game until then. Cleanroom workers wear full white suits with only the eyes visible. Suits hang on the rack when nobody uses them. A knock, an event the person hears or a broken window interrupts the action. Perception already carries an impact 16 m and breaking glass 32 m, less 16 m per wall. An alarm or knock has no kind there, so emit it with its own explicit radius: 16 m for an alarm and 8 m for a knock, both chosen.

People see the player through glass only if perception says so. Milestone 2 makes `src/things/perception/scene.ts` return a clear layer, with the transmission in the glass table, for this item's intact panes. Until then nobody reacts through glass. A room seen from outside still has light 0, so its people notice nothing until the scene also reads that floor's own light map.

### Rooms, plates and corridors

Keep classrooms 1501, 1506, 1507 and 2501 in their surveyed rooms. `classroom-kit` furnishes them with 48, 48, 48 and 42 places and owns their seats, boards and screens. This item supplies the rooms, doors, finishes and light. Keep the fixed halls 1502 and 2502 at 123 seats each and the two-level seminar hall with 140 seats below and 80 above.

`room-plates` already attaches each rendered floor and has sheets for all six QNC levels. They load only in `?qa` sessions, because the room survey has no production release. In normal play keep today's labels until it has one. Print only numbers that the room registry holds or a source above states: 0101, 1102, 1103, 1201, 1212, 1501, 1502, 1506, 1507, 2101, 2501, 2502, 3119, 3121, 3606, B703, B709, B711 and the 17 washrooms in the registry. A laboratory without a known number gets a type strip and a hazard sign but no number. Reception at 1212 gets a counter in the registry's position for that room. If the registry has no position, put only its plate in the atrium directory.

Keep the atrium, its floating stairs, study counters, lounges, terrace and oak finishes. Replace the hovering area names with the plates and the lobby directory. Corridors use the academic corridor kit with its 2010s finish. Place one display case and one notice run on each of levels 1 to 5, a hose cabinet wherever the survey has a recess, and no lockers.

### Lifts and entrances

Keep the IQC lift at (−16.812, −25.441) serving levels 0 to 4 and the nanotechnology lift at (33.953, 17.402) serving 0 to 5. Keep all five surveyed ground doors. Make them automated, as the accessibility page states, by mounting them in `door-handling` mode `swing`. Today that service picks `manual` or `slide` from the panel data. The building opens weekdays 7:00–23:00 and weekends 10:00–18:00 under the inferred academic profile of `building-access-hours`. Until that is built, the ground doors stay open at all hours. Laboratories need a separate permission at every hour. Corridors and offices on levels 3 to 5 are open while the building is.

### Bridges

Keep both surveyed bridges, their truss, rods, floors and side collision.

| Bridge | Ends | Length | Clear width | Fall |
|---|---|---|---|---|
| MC | MC level 3 at y 7.873 to QNC level 2 at y 6.910 | 29.78 m | 2.713 m | 0.963 m, or 3.2 percent |
| B2 | QNC level 2 at y 6.910 to B2 level 2 at y 5.500 | 11.06 m | 2.527 m | 1.410 m, or 12.7 percent |

A 12.7 percent ramp is steeper than the usual 1 in 12. Keep it, because the floors on either side depend on it, and record it for a site check.

Use the interior partition glass in both. Add automated double doors at the QNC end of each, set in the existing portals of 2.253 m and 2.067 m. Add a strip light of 1.20 m at the middle of each bay, a rubber floor, and a direction sign from `room-plates` at each end. Two people abreast take 1.20 m, which leaves 1.51 m and 1.33 m for someone coming the other way.

### Breakage

Every panel, partition, machine, door and light is a part in `damage-model`. That service already registers QNC's interior walls, seats and room panes (`room:182091547/…`) and its outside faces (`shell:…`). Breaking one removes its collision but not its drawing. Replace each of those registrations with this item's part in the same step, so no pane or wall has two. Parts have six kinds: wall, glass, furniture, vehicle, fixture and prop. Register doors, machines and lights as `fixture`, with `authorizedBy` equal to the part's owner in every repair.

| Part | Material rule | Damage to break when new |
|---|---|---|
| Honeycomb, IQC, amber and bridge glass | Laminated, 0.4 | 40 DP |
| Interior partition, screens and glassware | Ordinary glass, 0.2 | 20 DP |
| Ceiling tiles, partitions of board | Drywall, 0.5 | 50 DP |
| Benches, desks | Wood or plastic, 1 | 100 DP |
| Machine and hood casings, racks | Sheet metal, 2 | 200 DP |
| Honeycomb steel, columns | Structural steel, 4 | 400 DP, so at least two hits, as one hit is capped at 200 |

Laminated glass for the outside is chosen because panels hang above public paths. Cracked laminated glass stays in place and blocks movement until it reaches zero. It then falls as a sheet and pieces, and the opening can be climbed or fallen through. A body that strikes a pane loses the momentum that damage-model charges to the pane, and the pane takes the matching dose. Someone who falls through keeps the rest of their speed and lands under the physics service.

A damaged machine stops and its screen goes dark. A broken fume hood or wet bench leaves a wet patch of 1.2 m radius for 30 game minutes and an irritant warning on the door sign. People leave the room. The player coughs while inside the patch but does not lose control. A damaged dilution refrigerator vents white vapour for 20 s. A magnet pulls no objects and only takes damage.

A broken outside pane is boarded at 8:00 on the next working day and replaced after 5 working days. Inside panes are taped after 1 game hour and replaced after 2 working days. Nothing schedules building repairs today, so this item calls `beginRepair`, `advanceRepair` and `finishRepair` from its game-clock subscription. Boarded is the repair phase `covered`. These delays are chosen until `damage-repair-crews` supplies its own. Honeycomb steel never collapses. It dents and stays marked.

## States and edge cases

- **Rooms seen from outside.** A room must be ready before its opening can show it. Until it is ready, keep the whole previous building form, with its opaque backing, and never show a hole or an empty box. If loading fails, retry once after 2 s, then keep that form, report the room and leave everything walkable. Beyond 71 m the rooms are unloaded, so show this item's reduced form of the same rooms.
- **Partial floor.** The six floors still load together. Milestone 1 adds a readiness state per floor for this item's own art, which loads after the room exists. Switch one floor at a time. The old drawing, collision and use targets of a room leave in the same frame that the new ones arrive.
- **Late result.** Tag each request with a generation number. A result that is older, or arrives after release, frees its own resources and changes nothing.
- **Closing time.** Doors stop admitting people. A person inside can always leave.
- **Permission ends while inside.** Doors still open outward. Staff who notice the person ask them to leave.
- **Player blocks D2 or D8.** The door stops on contact, reopens and tries again after 3 s. The interlock keeps the other door shut.
- **Player disconnects from gowning.** Saving during gowning stores the last finished step. Loading puts unfinished garments on the rack.
- **Someone in the way of a post.** The researcher waits 5 s, then takes the next free post of the same kind or stands aside.
- **Vehicle hits the podium.** Physics charges both bodies. Block masonry loses at most 50 CP in one hit. The amber window can break. Cleanroom people within 4 m stagger or fall under the character rules.
- **Power cut.** Screens and room lights go off, emergency lights stay at 10 percent, readers fail locked from outside and open from inside.
- **Darkness.** Room lights follow people. Corridors stay on. An empty laboratory shows only screens and indicator lights.
- **Teardown.** Release every opening, part, corridor handle, asset, person binding and listener once. Restart from saved values gives the same furniture, damage and closures.
- **Missing service.** A feature cannot run without a required one: `ctx.get` throws, and any setup error stops every feature. So list in `requires` only services that exist, catch this item's own asset errors inside `setup`, and keep the current shell and rooms when they happen. Services not built yet stay out of `requires` until they ship. If too few people exist, keep the rooms and lights.

Save under `quantum-nano-centre`, version 1: the cleanroom closure end, PIN lockouts, gowning step, local fob, PIN and permission records until `building-access-hours` takes them, and removed or moved small objects not owned by another item. Damage, inventory, people and access keep their own saves. Unknown versions are left untouched and reported.

## Interfaces

Put code in `src/things/quantum-nano-centre/`, Blender sources, the placement tool and the capture driver in `tools/things/quantum-nano-centre/`, and exports in `public/assets/things/quantum-nano-centre/`.

### Services used

`building-access-hours`, `academic-corridor-kit`, `classroom-kit`, `crowd-rendering`, `everyday-motion-library`, `window-light-at-night` and `art-reference-set` have specs but no code. Their rows below take effect when each ships.

| Service | Use |
|---|---|
| `campus-building-registry` | `local`, `entrances` and `levels` for place `campus-building-registry/places/uw-2f04b3de-0f6f-4fd1-a425-b1324473cafa`, building 182091547 |
| `campus-room-registry` | `open(buildingId)`, then `floor`, `find` and `byDoor` on the handle it returns, which must be released. It has no production release, so only `?qa` can open it. Its 24 QNC observations have no metric position yet, so join them by number only |
| `room-plates` | `directory` and `directions`. It calls `attachFloor` itself |
| `door-handling` | `bind`, `read`, `aperture`, `request` and `subscribe` |
| `game-clock` | `now` and `subscribe`, for closures, repairs and holidays |
| `perception` | `emit`, and the clear layer in `scene.ts` |
| `academic-corridor-kit` | `fit`, `mount` and `cost` |
| `classroom-kit` | `plan` and `mount` for the four rooms |
| `level-of-detail` | `registerPart`, `changePart`, `registerOpening`, `prepareViews`, `select` |
| `damage-model` | `registerBody`, `registerPart`, `bindOwner`, `readPart`, `subscribe` and the repair calls |
| `asset-pipeline` | Import `loadLevel`, `partsFor`, `shapesFor`, `socketsFor` and `costFor` from its module. They are not a service |
| `resident-model` | `get`, `bind`, `current` and `commit`. One body per person. A commit names each person's current revision, and its serial rises by 1 |
| `building-access-hours` | Entry decisions, including a private exception naming the cleanroom |
| `performance-budget`, `capture-harness` | `registerCost`, `registerCapture` |

`teaching-lab-kit` has no spec yet. Its wishlist entry covers benches, reagent shelves, fume hoods, sinks, eyewash, showers, gas taps, electronics benches, cleanroom windows and hazard signs. This item asks for them through one local function, `labPart(kind, size)`, returning mesh, shapes, sockets and parts. It throws on an unknown kind. It returns this item's own models until the kit offers that kind. The remaining item models are the cleanroom machines, microscopes, refrigerator, magnet, probe station, glove box and optical table.

Until `academic-corridor-kit` and `classroom-kit` ship, keep the present corridor finish and the furniture from `src/quantum-classrooms.ts`.

### Service offered

`ctx.get('quantum-nano-centre')` provides:

- `rooms(filter)`, the laboratories, offices and suites with ID, level, polygon, use, evidence status and door IDs.
- `posts(filter)`, the 390 posts with position, facing, kind, room and occupant ID.
- `cleanroom()`, with state `working`, `clearing` or `closed`, the reason and the end time.
- `openings(face)`, the outside openings with their rooms and current glass state.
- `subscribe(listener)`, returning a removal function. Events are `floorReady`, `floorFailed`, `cleanroomChanged` and `postChanged`.

None of the callers below has code yet. `faculty-and-researchers` takes posts and rooms. `campus-indoor-route-network` takes the two bridge portals and doors. `campus-vending-microwaves` places its own machines near the MC bridge end. `writing-and-notes` keeps the eight classroom boards. `fire-extinguisher-use` places its units on corridor sockets on six floors. `window-light-at-night` reads which rooms have people. `engineering-science-tunnels-bridges` owns taped notices and loose dressing on the B2 bridge. This item owns the structure, glass, doors and lights of both bridges.

### Existing code

| Path | Decision |
|---|---|
| `src/quantum-plan.ts` | Keep all outlines, heights, stops and doors |
| `src/quantum-skin.ts` | Keep form, roofs, piers and signs. Replace the opaque faces using materials 69, 70 and 72 in `suspended`, `iqc` and `orange`. Give near and far the same glass and backing |
| `src/quantum.ts` | Keep the plan and lifts. Extend the `partitions` door and skip rules for the cleanroom, laboratory fronts and D1 to D8 |
| `src/quantum-gallery.ts` | Keep lounges, terrace, stairs and counters. Cut the wall in `redLab`, replace its painted face, and remove `zone` names after plates attach |
| `src/quantum-stairs.ts`, `src/quantum-halls.ts` | Keep. Remove `zone` names after plates attach |
| `src/quantum-classrooms.ts` | Keep room records. The classroom kit owns the furniture handoff |
| `src/skyway.ts`, `src/links.ts` | Keep the QNC branch, collision and gates. Swap glass and add doors and lights |
| `src/graphics.ts` | Keep materials 69 to 72 for other callers and for the fallback |
| `src/crowd.ts` | Add the presence test and the view rule for outside openings |
| `src/things/perception/scene.ts` | Add the clear layer and light for floors seen from outside |
| `src/things/damage-model/world.ts` | Hand over the QNC parts listed under Breakage |
| `src/buildings.ts`, `src/interiors.ts`, `src/room.ts`, `src/layout.ts`, `src/levels.ts`, `src/physics.ts`, `src/site.ts`, `src/campus.ts`, `src/duty.ts`, `src/terrain.ts`, `src/math-floors.ts`, `src/math-plan.ts` | Keep. They call or refer to QNC and need no new behaviour beyond the handoff hook |
| `tools/map.mjs`, `tools/surfaces.mjs`, and `desk-lines`, `placements` and `sight` in `tools/survey/` | Keep inputs and results readable |
| `inventory.mjs`, `observations.mjs` and `probes.mjs` in the registry and ground tools | Keep |

Delete nothing until its replacement is ready. After milestone 7 delete the unused opaque faces, except the fallback form.

Keep these tests passing: `tests/quantum.test.mjs` with 140, 80 and 123 seats, at least 55 doors and more than 425 walls per level, the stair routes and the bridge clearance; and `teaching-access`, `arts`, `coutts`, `porter`, `reconstruction` and `union`. If a test expects a free walk through the cleanroom, change only that route and state why. Damage saves may already hold the old QNC part keys, so carry their damage to the new parts.

## Coverage

| Requested part | Where it is delivered |
|---|---|
| Honeycomb facade | Milestone 1: four faces, five rows, up to 500 panels |
| Glass showing researchers and labs from outside | Milestones 1 to 4: amber windows, east zone, offices and laboratory fronts |
| North atrium | Milestone 5: atrium, stairs, amber window, directory and reception |
| Classrooms 1501, 1506, 1507 and 2501 | Milestone 5: 48 + 48 + 48 + 42 = 186 places through the kit |
| IQC offices and laboratories | Milestone 4: 128 + 24 = 152 IQC workstations and 10 laboratories. Milestone 5: 6 more on level 0 |
| Bridges to B2 and MC | Milestone 6: both, end to end |

IQC desk totals are 34 + 25 + 26 + 28 + 4 + 11 = 128 by the rule. The nanotechnology block has 235 − 128 = 107. The whole item covers 51 laboratories, 3 metrology suites, 1 cleanroom, 259 workstations, 390 posts, 5 ground doors, 2 lifts and 2 bridges.

The placement tool prints these counts with every rejected or reduced placement. It must exit with an error when a count differs, unless the difference is listed with its room and reason.

## Art direction

**Shape.** The honeycomb reads first. Pale tubes 0.148 m thick stand clear of dark, thin mullions and reflective glass. The IQC bar is darker and more even, with an irregular rhythm of light and dark panels. The podium is heavy, low and matte, cut by one orange strip.

**Materials.** Use the material library throughout. Stainless benches have fine scratches along the working edge. Painted machine casings have rounded corners, seams, vents and service panels. Cleanroom floors are pale with darker wheel tracks. Machines have no maker's logo.

**Wear.** Show use in the cleanroom through full trays, taped labels and coiled hose, not dirt. Podium block darkens within 0.30 m of the ground.

**Text.** Plates, hazard signs, machine labels and screen contents are printed on their objects. Letters keep a height of at least 12 texels in the atlas. Screens show plots, a microscope image or a process timer, and change once every 2 to 6 s.

**Reference assets.** From `art-reference-set`, compare architecture with the house bay, furniture and machines with the bench, and researchers with the person. Label the comparison provisional until they are approved.

### Budgets

| Element | Triangles L0 / L1 / L2 | Draw calls | Worst visible count |
|---|---|---|---|
| Whole shell | 58,000 / 30,000 / 13,000 | 6 / 5 / 4 | 1 |
| Machine or equipment assembly | 6,000 / 1,500 / 400 | Batched per floor | 8 in the atrium view, 24 in the east view |
| Workstation | 1,600 / 400 / 120 | Batched per floor | 48 |
| Partitions, doors and lights per view | 16,000 / 6,000 / 2,000 | Batched per floor | 1 set |

The shell limit is 120 percent of the present 48,346 + 158 = 48,504, which is 58,204, rounded down. All added interior art stays inside the starting allowance for a new item: 100,000 triangles, 32 calls, 32 MiB and 1 ms on a laptop, and 50,000 triangles, 16 calls, 16 MiB and 2 ms on a phone. These limits are chosen. Frame time, memory and the time to load six floors were not measured, so milestone 1 must record today's values first.

- Atrium view: 8 × 6,000 + 16,000 = 64,000 triangles on a laptop, and 8 × 1,500 + 6,000 = 18,000 on a phone at L1.
- East view: 24 × 1,500 + 48 × 400 + 6,000 = 61,200 on a laptop at L1, and 24 × 400 + 48 × 120 + 2,000 = 17,360 on a phone at L2.
- Calls: at most 5 floors in view × 2 opaque and screen batches, plus 2 glass batches, gives 12. Shadows add at most 6 on a laptop, for 18. Phones draw no added interior shadow, for 12.

People belong to `crowd-rendering`. No view may request more than 40 of them here, or 24 on a phone, to stay under the 43 and 26 that `crowd.ts` can select: 12 at 16,000 triangles and 28 at 4,000 give 304,000.

**Textures.** One shared atlas holds all item models: colour, normal, and packed occlusion, roughness and metalness. Ship KTX2, transcoded to BC7 on laptops and ASTC 4 × 4 on phones, at 1 byte per texel. Three 2,048² maps with mips take 16.0 MiB on a laptop, and three 1,024² maps take 4.0 MiB on a phone. Allow 8 MiB of geometry on a laptop and 6 MiB on a phone. The totals are 24 MiB and 10 MiB.

**Distance.** Keep tubes, nodes, slab edges, room depth, lights and people visible at every distance where they change a pixel. A reduced form may merge flat casings and remove hidden faces. If it cannot pass the comparison below, use the detailed form for that range and still meet the budget.

## Milestones

```json
[
  {"title":"See through the honeycomb, IQC and amber glass","goal":"Replace every opaque glazed face with real openings and matched near and far shells, register the openings by floor, build the two upper strips and light the existing rooms behind them, with the old form as fallback. Deliver the capture adapter and the rule that shows room people from outside."},
  {"title":"A working cleanroom behind the orange windows","goal":"Close the cleanroom with doors D1 to D8, add gowning, access decisions, 14 machines, amber light, ten posts and suited people, and handle contamination and closure. Let perception see through clear glass."},
  {"title":"Nanotechnology laboratories, offices and window zone","goal":"Furnish and staff the 26 core laboratories, 107 workstations and 16 window posts on levels 3 to 5 and the upper strips, with six glass laboratory fronts facing the honeycomb."},
  {"title":"Institute for Quantum Computing offices and laboratories","goal":"Furnish and staff the 10 upper IQC laboratories and 152 workstations, with doors, knocking, permissions and room lights that follow the people inside."},
  {"title":"Atrium, basement laboratories, classrooms and plates","goal":"Finish level 0 with 15 laboratories and three metrology suites, attach plates and corridor fittings on six floors, hand four classrooms to the classroom kit and complete the atrium and reception."},
  {"title":"Bridges to MC and B2","goal":"Finish both enclosed bridges with clear glass, automated doors, lights, floors, signs and two-way walking between the surveyed floors of the three buildings."},
  {"title":"Breakage, repair, saving and whole-building proof","goal":"Make every pane, partition and machine breakable with lasting repair stages, prove restart and failure cases, meet the budgets at every distance and close every remaining count in the coverage table."}
]
```

## Acceptance checks

**Shared setup.** Write each view as a `capture-harness` case with `when` `2026-10-06T12:00:00-04:00`, a Tuesday, `seed` 421, `sky` Clear, 1,440 × 900 pixels and no saved damage. A case has one start time, so 21:00 is a second case. Milestone 1 delivers this item's `registerCapture` adapter. Its `ready` gates wait for the events named below. Its `prepare` fixtures fill posts, force failures, apply damage, grant permissions and set the game clock. Without it none of these checks can be set up. The harness cannot save and reload, so the checks that do so need their own browser script.

Coordinates are world metres. A player pose is (x, y, z), yaw and pitch 0 unless given. The player camera has a 55 degree view outdoors, so one metre at d metres covers 864.4 / d pixels. Indoors with a full arm it is near 70 degrees, or 644 / d. The harness gives a fixed camera 56 degrees, or 846.3 / d. Rooms load around the player, not the camera, so keep the player at E for a fixed camera unless a check names another place.

**Poses**

- W, west path: (−206.32, 1.10, −112.65), yaw −1.108.
- A, atrium: (−186.95, 2.005, −136.41), yaw −2.678.
- E, east grass: (−106.12, 0.65, −155.98), yaw 2.034.
- N, north side: (−203.60, 3.09, −183.31), yaw −2.678.
- L, level 3 east zone: (−136.63, 11.369, −141.41), yaw 2.034.
- M, QNC end of the MC bridge: (−148.40, 6.910, −163.36), yaw 0.463.
- B, QNC end of the B2 bridge: (−124.61, 6.910, −123.50), yaw −2.678.
- Capture camera CE at (−92.67, 14.00, −162.62) aims at (−131.82, 14.00, −143.08), 43.8 m from the east face.
- Capture camera CS at (−128.88, 25.00, −86.49) aims at (−145.86, 23.00, −120.51), 38.0 m from the south face.

1. **Milestone 1, normal view.** At E wait for `floorReady` for levels 3, 4 and 5. Place one neutral 1.70 m test figure at the level 3 window post at local (44.85, 6.7). The camera is 28.76 + 4.85 = 33.61 m from the glass and its eye is at 0.65 + 1.38 = 2.03 m. The sash top is at 11.82 m, so the sight line rises (11.82 − 2.03) / 33.61 = 0.291 per metre. At the figure, 35.0 m away, it is at 12.22 m, or 0.86 m above the floor. The figure shows 1.70 − 0.86 = 0.84 m, or 0.84 × 24.7 = 21 pixels. Accept 17 to 25. Hiding the figure must change at least 60 pixels by more than 8 of 255.
2. **Milestone 1, wide view.** From CE and CS record noon and 21:00. Every honeycomb row must show a slab, ceiling and depth. Move CS 1.0 m sideways and require objects 4 m behind the glass to shift against the mullions by 846.3 × 1.0 × (1/38.0 − 1/42.0) = 2.1 pixels, within 0.7. A painted backing would shift by 0.
3. **Milestone 1, edge case.** With the adapter, make this item's level 4 art request fail twice. The complete old form must remain for that level and the retry must come 2.0 s after the first failure, within 0.1 s. Then restore the request, let one result from the old generation arrive late, and require no change from it and no frame with a hole.
4. **Milestone 2, normal view.** At W wait for `floorReady` for level 1 and for a worker at C6. The camera is 12.0 + 4.85 = 16.85 m from the glass with its eye at 2.48 m. The window sill is at 2.99 m, giving a rise of 0.0303 per metre. C6 is 24.3 m away, where the line is 1.21 m above the floor. A 1.70 m worker shows 0.49 m, or 0.49 × 35.6 = 17 pixels. Accept 13 to 21. The suit must be white cloth under amber light, with red greater than green and green greater than blue.
5. **Milestone 2, wide view.** At A wait for a worker at C3. With the full 3.35 m indoor arm the camera is 7.60 m from the glass and 10.15 m from C3. The line over the sill reaches 0.77 m above the floor there. The worker shows 0.93 m, or 0.93 × 63.4 = 59 pixels. Accept 50 to 68. With the player still at A, a second capture camera at (−175.18, 4.50, −144.30), aimed at (−185.05, 4.04, −132.61), must show the whole window and at least two workers over 120 s.
6. **Milestone 2, edge case.** Close D1 to D8. Run the walking test on level 1 at 0.15 m steps. No cell inside the zone may join the public area, and the public area must still reach all five ground doors. Press E at D2 with no fob, a fob and a wrong PIN, and a full permission, set in this item's own record by the fixture. Expect two refusals and one 5.0 s unlock. Hold D2 open and require D8 to stay shut. Gowning must end at 4 × 3.5 = 14.0 s, within 0.1 s. Walk away at 5.0 s on a second try and require one finished garment and three on the rack. Enter ungowned and require a 60 s alarm, work to stop within 2.0 s and the room to reopen 24 game hours after the last cause ends. Advance those hours with the clock fixture.
7. **Milestone 3, normal view.** At L the player faces the double glass front of a level 3 laboratory. The nearer pane is 1.2 m away and the farther one 2.7 m. Wait for `floorReady`. Require its equipment, a hazard sign and any person at a post to be visible through the front. Walk into the glass at 1.4 m/s and require the body to stop with no overlap over 0.01 m. The laboratory door, which this milestone turns from a fixed leaf into a working door, must refuse a player without permission and still open from inside.
8. **Milestone 3, wide view.** From CE at noon and again at 21:00, list visible rooms and people. The table gives 8 occupied window posts at noon and 4 at 21:00. Require the committed post list to match those counts if enough residents exist, or to list the shortage. At noon every drawn person must have one resident ID and no ID may appear twice.
9. **Milestone 3, edge case.** Run the placement tool twice. Expect 26 laboratories, 107 workstations and 16 window posts, byte-identical output, no overlap, and no clear width under 0.90 m. Add a test obstacle in one 2.0 m wide room and require it to drop assemblies from the end of its list, report them and keep two.
10. **Milestone 4, normal view.** At N at 21:00 on the same day, wait for an occupied level 3 north desk. The camera is 25.59 + 4.85 = 30.44 m from the glass with its eye at 4.47 m. The line to the floor edge at 11.47 m rises 0.230 per metre and passes 0.31 m above the floor at a desk 0.9 m inside, 31.34 m away. A seated person 1.25 m high shows 0.94 m, or 0.94 × 27.6 = 26 pixels. Accept 21 to 31. An empty room must have its room light off.
11. **Milestone 4, wide view.** With the player at N, place the capture camera 10 m above N with the same direction. Compare noon with 21:00. Require light and dark panels to be told apart by at least 10 percent of measured brightness against the same sky, and lit rooms to match the list of occupied rooms and corridors exactly.
12. **Milestone 4, edge case.** Expect 10 laboratories and 128 + 24 = 152 workstations. Knock at one occupied and one empty office. The first must answer after 1 to 3 s and the second must stay silent for 10 s. Stand on a researcher's path to their post and require a wait of 5 s followed by another post or a step aside, with no pushing through walls.
13. **Milestone 5, normal view.** Stand in 1506, 1507, 2501 and 1501 at the four poses in `classroom-kit`: (−156.2682, 2.005, −125.6826) with yaw 0.463095, (−136.5406, 2.005, −135.5328) with 1.323095, (−166.8177, 6.910, −134.2750) with −1.107702 and (−165.8796, 2.005, −132.3961) with −0.586905, all with pitch 0.19. Count 48, 48, 42 and 48 places, which is 186, from the present furniture or from the kit once it ships. In a `?qa` session each room must have its own number on a plate beside the door and no hovering name.
14. **Milestone 5, wide view.** From a capture camera at (−175.18, 5.50, −144.30) aimed at A, record the atrium with stairs, amber window and directory. Then, with the player on level 0, record the north metrology suite from (−181.72, −0.80, −121.58) looking along yaw 0.463. This point is inside the suite. The transmission microscope must clear the ceiling by 5.408 − 3.0 = 2.4 m, within 0.05 m.
15. **Milestone 5, edge case.** Expect 15 laboratories and 3 suites on level 0, and, in a `?qa` session, plates on 6 floors. Compare every printed number with the registry and the list in this spec. Any other number fails. Ride each lift to all its stops: 5 for IQC and 6 for nanotechnology. Fail the plates of one floor and require its existing labels to stay until a retry succeeds.
16. **Milestone 6, normal view.** From M walk to MC at 1.4 m/s. The bridge takes 29.78 / 1.4 = 21.3 s, within 1.0 s, and the feet must fall or rise smoothly by 0.963 m in total. From B walk to B2 in 11.06 / 1.4 = 7.9 s, within 0.5 s, dropping 1.410 m. No step may exceed 0.05 m at any joint. Return both ways.
17. **Milestone 6, wide view.** Stand at (−158.88, 1.91, −174.34), yaw −2.176, pitch −0.20, and record the MC bridge from below, 4.5 m to its side. Record the B2 bridge from a capture camera at (−134.55, 9.00, −111.51) aimed at (−121.40, 7.50, −116.30). Truss, deck, rods and a person crossing must be visible, with sky or buildings seen through both glass sides.
18. **Milestone 6, edge case.** Send two people abreast from one end and one from the other over each bridge ten times. All must pass without entering a wall. Stop a person in each automated door for 6 s. The door must reopen on contact and try again after 3 s. Lock the MC end with the fixture, since no access rule exists yet, and require people to be able to leave QNC by its other doors.
19. **Milestone 7, normal view.** At W apply 39 DP to a new amber panel. It loses floor(39 × 2.5) = 97 CP, keeps 3, cracks and still blocks. Apply 2 DP more, worth 5 CP, and require it to fall. Workers must stop within 2.0 s. In the browser script save, reload and require the same opening. At 8:00 on 7 October require boards, and a new pane after 5 working days. Advance the time with the game clock.
20. **Milestone 7, wide view and detail comparison.** At W, E, N, CE, CS and a camera 120 m east of the facade, draw the selected detail and then the full detail with the same frozen time, people and random seed. Every colour channel of every pixel must differ by at most 1 of 255, silhouette and glass masks must be identical, and the change between neighbouring frames in a 2 s, 1.4 m/s sideways move must differ by at most 1 of 255. Remove the honeycomb nodes on purpose and require the comparison to fail.
21. **Milestone 7, performance.** Time frames outside the capture harness, which replaces `performance.now`. At A, E, L, CE and CS, warm for 10 frames and record 300 frames with the item on and off, three times each, using the same camera path. Added cost must be at most 1.0 ms, 32 calls, 100,000 triangles and 32 MiB on the laptop profile, and 2.0 ms, 16 calls, 50,000 triangles and 16 MiB on the phone profile at 390 × 844. The shell must stay within 58,000 triangles. The whole scene must stay under 20 ms at the 95th percentile, 50 ms at worst, 1,500 calls and 5,000,000 triangles on a laptop, and 35 ms, 70 ms, 1,200 calls and 4,000,000 triangles on a phone. Phone results from Ralph are emulated and must say so.
22. **Milestone 7, edge case.** Start and stop the item five times. Handles, listeners, people bindings and texture bytes must return to their first values. Stop during loading, during gowning and during a pane's fall. Break a fume hood and require a 1.2 m patch that ends after 30 game minutes. Then run the coverage command and all tests listed under Interfaces. Expect 51 laboratories, 3 suites, 259 workstations, 390 posts, 14 cleanroom machines and 2 bridges, with every reduced placement explained.

## Out of scope

- The Quantum Nano quad and rock garden outside belong to `peter-russell-rock-garden`.
- MC, B2 and their floors beyond each bridge portal belong to those buildings' items.
- Notices taped to the bridges belong to `engineering-science-tunnels-bridges`, and vending machines to `campus-vending-microwaves`.
- Course schedules, careers and research projects belong to the timetable and `faculty-and-researchers`.
- The player cannot run the cleanroom machines.
- Washroom fixtures keep their present form. This item only gives the 17 known washrooms their plates and working doors.
- Surveyed floors can replace U1 and U2 when Facilities drawings are available.
