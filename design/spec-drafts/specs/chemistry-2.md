# Chemistry 2

## Summary

Chemistry 2 (C2) becomes a working chemistry building on the three public levels the game already has. Twelve wet labs hold 50 fume hoods, 93 island modules and 15 safety stations, and in ten of them a player in the public corridor sees a hood front through an open door. People in white lab coats, safety glasses and blue gloves work at the hoods during the day. Every lab has a truthful hazard sign, an emergency contact card and an eye protection notice at its door. The entrance toward the Davis Centre food court wing, the level 3 bridge to the Davis Centre (DC) and the level 2 and 3 joins to the Earth Sciences and Chemistry building (ESC) stay open and lead straight to these views. Everything is separate, collidable and breakable through the damage model.

## References

Web pages were read on 24 December 2026. Facts seen only in a search result are marked so, because the page itself did not open.

- [Chemistry 2 accessibility page](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/chemistry-2-c2), undated. It lists entrances facing ESC with a van drop-off, facing the Davis Centre (food court wing) and facing the Davis Centre service lane with a ramp. It puts the passage to Davis on floor 3 and the passages to ESC on floors 2 and 3, and the elevator on the south side. Take the entrances and links from it.
- [Facilities floor plans](https://uwaterloo.ca/facilities/floor-plans), undated. The C2 sheets lead to a sign-in page and were not read. Take room outlines from the traced plans already in `public/assets/assembly.json`.
- [Chemistry people directory](https://uwaterloo.ca/chemistry/about/people), read 24 December 2026. The Department office is C2 280, and staff offices include 163, 164, 263, 264, 272, 274 to 278A, 281 to 283, 364, 365, 368 and 380 to 391. Keep the small rooms as offices.
- [NMR facility](https://uwaterloo.ca/nuclear-magnetic-resonance-facility/), undated. Two 300 MHz instruments and one 500 MHz instrument are in C2 378 and a 700 MHz instrument is in C2 170. The game's plan data does not number those rooms, so this item places no magnet.
- [Chemistry Club](https://uwaterloo.ca/science-society/departmental-clubs/chemclub), undated. Its lounge is C2 260, beside the ESC overpass.
- [Chemistry seminar](https://uwaterloo.ca/chemistry/events/chemistry-seminar-series-jeff-van-humbeck), 12 May 2023. It was held in the C2 361 Reading Room.
- Fillion Group labs page, `science.uwaterloo.ca/~efillion/labstuff.htm`, undated, seen only in a search result. It describes two labs, C2 360 and 362, with seven fume hoods, eight benches and three rotary evaporators between them. Take seven hoods across the two rooms and three rotary evaporators.
- C2 160 computer lab, a UW Confluence page seen only in a search result, undated. It gives 35 computers and weekday hours of 08:00 to 16:30. This is evidence for computer-lab-kit.
- [Water Under the Bridge, 1971](https://uwaterloo.ca/water-under-the-bridge/1971). Chemistry II opened in 1971. Take pre-1980 finishes, which the lab kit draws with maple fronts. The page calls the decor "psychedelic" but gives no colour or place, so none is invented.
- [Posting requirements](https://uwaterloo.ca/safety-office/health-safety-management/posting-requirements), UW Safety Office, undated. A Laboratory Hazards Poster goes on or beside the main door of a room with hazardous materials, in colour in a plastic frame. An emergency contact form and a spill poster are also posted. Take these three notices.
- [Sustainability drives chemistry lab design](https://uwaterloo.ca/science/news/sustainability-drives-chemistry-lab-design), 29 January 2024. Its photograph shows two students in white lab coats in a teaching lab, with no room given. Take the coat's colour and length.
- [Labconco Protector XStream data sheet](https://www.labconco.com/p/6-protector-xstream-laboratory-hood-208-230v-50-60-hz-5a/datasheet) and UW's [Laboratory apparatus](https://uwaterloo.ca/safety-office/laboratory-safety/facilities-equipment-and-laboratory-apparatus/laboratory-apparatus), both undated, as used by [the lab kit spec](teaching-lab-kit.md). Take the hood size of 1.829 × 0.958 m and the clearances around it.
- No video was used. This item has no action timing of its own. Sash, tap and shower timings belong to teaching-lab-kit.

Geometry figures marked "Node" were computed from the current source with `tests/world.mjs`. No picture was made.

## Player experience

The player leaves the Davis Centre at the food court wing and enters C2 by the north door. Ahead is an ordinary 1971 corridor with pale walls and maple doors. On levels 2 and 3 one lab door after another stands open. Through each the player sees black bench tops, reagent bottles on shelves and, at the back, a lit fume hood with a person in a white coat at the glass. A low hum of air grows as they reach the door and fades as they pass.

Beside the door is a framed hazard sign with the room code and the hazards that are really inside. A contact card hangs below it. A small blue eye protection notice sits on the door. The player can walk in, raise a sash, open a tap, knock over a flask or break the door's glass, using the ordinary controls of the lab kit and the damage model. No prompt says "chemistry lab".

At 03:00 the coats in the labs are gone, and hood lamps and freezer lights still glow through the doorways. The rooms around them are dark once the lab kit can switch off one lab's ceiling lights. From the ESC side the player crosses on level 2 or 3 and finds the same labs from the south corridor.

A good version reads as a chemistry building within two seconds of looking down a corridor or through a door, because of depth, light, glassware and a person doing something. A bad version paints a lab on a wall, hangs a large "LAB" label, puts identical bottles in every room, leaves a hood facing a blank wall, lets a coat pass through an arm or makes a scientist vanish while the player looks.

This item adds no press, wait or step. Nothing in it grades the player. The hum and the door leaves are given rules below, and every action on a lab control follows teaching-lab-kit.

## Behaviour and numbers

### Coordinates

Lengths are metres. "Local" means C2 room coordinates. East = −18.502 + 0.894707x + 0.446654z, and south = −259.840 − 0.446654x + 0.894707z. Use `Room.world` in code. The floors are at −2.786, 1.155, 5.500 and 9.278 for levels 0 to 3 (Node). Ceilings are 4.140, 3.573 and 4.183 above floors 1, 2 and 3. A hood is 2.413 high on its cabinet, so it fits below the lowest by 1.160.

### The twelve wet labs

The list of rooms is inferred. The plans show large undivided rooms opening off the corridors, and only 360 and 362 have written evidence. Rooms without a number in the plan data keep a stable ID and a plain name and never get an invented room number. The bay called 360 is the next bay east of 362. Its number and the split of seven hoods into three and four are inferred. When campus-room-registry publishes a number, the registry decides.

South labs have hoods on the wall at z 0.16, facing +z toward the corridor door. North labs have hoods on the wall at z −1.66, facing −z. Each hood centre is 0.479 from its wall. Islands are 1.576 wide with their tops and are made of 1.50 modules running along z. South islands start at z 3.20 and run toward the door. North islands start at z −4.70 and run toward negative z. A run of three modules is 4.50 long.

|ID|Room|Level|Clear x|Hood centres x|Islands: centre x (modules)|Safety stations (x, z)|
|---|---|---|---|---|---|---|
|`L1-161`|161|1|−78.40 to −68.60|−73.473, −71.644, −69.815|−75.60 (3), −72.55 (3)|(−71.64, 10.47)|
|`L1-162`|162|1|−64.20 to −56.94|−61.485, −59.656|−62.10 (2), −59.05 (2)|(−63.64, 10.47)|
|`L1-north`|unnumbered|1|−82.96 to −59.44|9 from −78.516 at 1.829 steps|−78.80, −75.75, −72.70, −69.65, −66.60, −63.55 (3 each)|(−61.40, −11.97), (−73.56, −11.97)|
|`L2-261`|261|2|−79.81 to −66.76|5 from −78.586 at 1.829 steps|−76.40, −73.35, −70.30 (3 each)|(−67.15, 9.66), (−74.81, 10.47)|
|`L2-southeast`|unnumbered|2|−53.02 to −44.46|−51.806, −49.977, −48.148|−48.60 (3)|(−48.66, 10.47)|
|`L2-north`|unnumbered|2|−71.20 to −47.36|9 from −67.086 at 1.829 steps|−67.00, −63.95, −60.90, −57.85, −54.80, −51.75 (3 each)|(−61.44, −11.97), (−57.00, −11.97)|
|`L3-362`|362|3|−78.68 to −70.28|−75.153, −73.324, −71.495|−75.43 (3), −72.38 (3)|(−72.62, 10.47)|
|`L3-360`|360, inferred|3|−70.14 to −61.72|−68.926, −67.097, −65.268|−68.04 (3), −64.99 (3)|(−67.78, 10.47)|
|`L3-southeast`|unnumbered|3|−61.58 to −53.18|−59.210, −57.381, −55.552|−59.85 (3), −56.80 (3)|(−57.02, 10.47)|
|`L3-northwest`|unnumbered|3|−78.68 to −70.28|−75.856, −74.027, −72.198|−76.40 (3), −73.35 (3)|(−72.62, −11.97)|
|`L3-383`|383|3|−70.14 to −61.74|−66.613, −64.784, −62.955|−66.85 (3), −63.80 (3)|(−64.08, −11.97)|
|`L3-381`|381|3|−61.58 to −53.18|−60.366, −58.537, −56.708|−59.85 (2), −55.20 (3)|(−56.02, −11.97)|

Room 362 has a fourth hood against its west wall, with its back centre at (−78.68, 5.60), facing +x. `L2-southeast` also has two runs of three 1.50 `bench-wall` modules, on the walls at x −53.02 and x −44.46, both from z 3.90 to 8.40. The west island in 381 has two modules because the closet 381A fills the corner behind it.

The counts follow from the table.

- Hoods: 3 + 2 + 9 = 14 on level 1, 5 + 3 + 9 = 17 on level 2, and 4 + 3 + 3 + 3 + 3 + 3 = 19 on level 3, for 50.
- Island modules: 6 + 4 + 18 = 28, then 9 + 3 + 18 = 30, then five labs of 6 plus one of 5 = 35, for 93.
- Places: 93 × 4 = 372 at islands and 6 × 2 = 12 at the wall runs, for 384.
- The kit allows one hood for every eight places. Rounding up in each room gives 3, 2, 9, 5, 3 and 9, then 3 for each level 3 lab, for 49. The fourth hood in 362 is the documented exception.
- Stations: 12 + 3 extra in the three largest labs = 15. The longest walk from any place to a station is 11.49 (Node, 0.30 body clearance), under the kit's 14.0.

A Node test found no island, hood, wall bench or station of this table inside a wall. The front of every hood and both sides of every island can be reached from the door with 0.45 clearance to furniture and 0.30 to walls.

Dress places with the kit's seed 421 and the kit's own shares: 45 mid-experiment, 35 tidy and 20 bare per hundred in class weeks, and 10, 60 and 30 outside them. Give 362 two rotary evaporators and 360 one, the documented three. Each lab also gets one flammables cabinet and one rack of two chained cylinders. Put each on the longest free wall piece at least 1.00 from an opening. If one does not fit, `plan` drops it, reports it and removes its hazard from the sign.

### Instrument and support rooms

Twelve more rooms get one unbroken run of `bench-wall` modules with instruments and no chemicals. Their use is inferred. They have no hood and no chemicals, so they need no safety station or hazard sign. All runs are 0.76 deep. The box is the module footprint in local metres. The run in room 171 overlaps only the present desk, which this item removes.

|Room|Level|Modules|Box x|Box z|
|---|---|---|---|---|
|162A|1|4|−51.00 to −50.24|1.96 to 7.96|
|171|1|4|−85.48 to −79.48|0.26 to 1.02|
|262A|2|4|−66.32 to −60.32|0.28 to 1.04|
|west room, unnumbered|2|4|−87.08 to −81.08|−12.26 to −11.50|
|262|2|4|−64.69 to −58.69|7.61 to 8.37|
|266|2|3|−41.09 to −36.59|15.87 to 16.63|
|267|2|4|−40.29 to −34.29|10.02 to 10.78|
|269|2|4|−40.24 to −34.24|−2.52 to −1.76|
|371|3|4|−41.16 to −35.16|11.17 to 11.93|
|372|3|4|−41.71 to −35.71|5.79 to 6.55|
|373|3|4|−41.21 to −35.21|4.61 to 5.37|
|375|3|4|−41.11 to −35.11|−2.47 to −1.71|

That is 11 × 4 + 3 = 47 modules. Place two of the kit's instruments per run, a chosen density that leaves half of each run as work surface. Pick them by the seed from centrifuge, balance, microscope and chiller.

Room 361 gets a reading table of 3.60 × 1.20 × 0.74 centred at (−80.00, 16.60), with ten chairs: four at each long side at 0.80 pitch and one at each end. Room 260, the Chemistry Club lounge, gets two of the game's two-seat `sofa-green` models, each 1.63 wide, and one `table-lounge`. The sofas are centred at (−76.25, 15.05), facing +z, and (−76.25, 17.95), facing −z, with the table between them at (−76.25, 16.50). In Node the box from x −83.0 to −77.0 and z 14.8 to 18.4 in 361, and the box from x −78.0 to −74.5 and z 14.6 to 18.4 in 260, hold no wall or furniture. Both rooms keep their present desk. Sizes and positions are chosen to leave 1.20 around the table and every door clear. The chairs and sofas are this item's own instances of the models, with ten seats and four seats added by `room.activity`. Nobody sits there by default. All other small rooms stay offices.

### Lab doors

The game draws every C2 interior doorway as a bare framed opening 2.267 high. Ten labs get one door leaf and `L2-north` gets a pair, for 12 leaves. Each leaf stands open at 90 degrees inside the lab, so the corridor sees in. This is chosen, because a shut leaf would hide the labs the wishlist asks to show.

|Lab|Opening centre (x, z)|Clear width|Leaf face at x|
|---|---|---|---|
|`L1-161`|(−69.83, 10.09)|0.79|−69.41|
|`L1-162`|(−65.39, 10.09)|0.79|−65.81|
|`L2-261`|(−68.35, 10.19)|0.93|−67.85|
|`L2-southeast`|(−50.69, 10.19)|0.94|−50.19|
|`L2-north`|(−59.25, −12.36)|1.59|−60.02 and −58.48|
|`L3-362`|(−70.80, 10.03)|0.94|−71.30|
|`L3-360`|(−69.62, 10.03)|0.94|−69.12|
|`L3-southeast`|(−55.22, 10.03)|0.93|−54.73|
|`L3-northwest`|(−70.80, −11.59)|0.93|−71.30|
|`L3-383`|(−62.23, −11.59)|0.93|−62.72|
|`L3-381`|(−57.87, −11.75)|0.93|−57.38|

A single leaf is as wide as its opening, 2.12 high and 0.045 thick. It stands 0.03 outside the clear width, so it narrows nothing. Each leaf of the pair is 0.78 wide and stands 0.03 inside the opening, which leaves 1.59 − 0.10 = 1.49. The doors of 161 and 162 are already 0.79 wide in the survey, below the kit's 0.90 for new routes. Keep the surveyed width and report both as existing conflicts. Neither may become narrower.

The leaf is maple veneer with a laminated clear pane 0.45 wide and 1.10 high, centred at 1.50. It has three hinges, a lever at 1.00, a steel kick plate 0.25 high and a floor hold-open. Sizes are chosen to give an adult and a child a view. `L1-north` has two openings on the north corridor, centred near x −81.95 and x −59.54 at z −12.43 and about 2.06 and 1.08 wide (Node). `L1-north` and the 1.83 wide second opening of 261 at (−77.10, 10.19) get no leaf, because a leaf in `L1-north` meets a wall at either jamb and the opening of 261 is wide enough to be a cased opening.

A leaf is fixed. The player and residents stop at it and slide along it, and the leaf does not move. Door-handling and interior-shell-kit are both built, but neither touches the C2 interior doorways: nothing binds them, and the shell kit refuses rooms drawn by the older building code. Their leaf keys start with `room/`, so this item's `chemistry-2/` keys cannot clash. If door-handling adopts a leaf later, its decision about position wins and this item gives up its barrier for that leaf.

### Safety signage

Every wet lab has these notices. Support rooms have none.

- **Hazard sign.** The kit's framed sign, centre at 1.50 beside the latch side. It lists only what `state(roomId)` holds. A normally dressed lab here shows flammable, corrosive and compressed gas.
- **Contact card.** A framed sheet of 0.216 × 0.279 in a frame of 0.246 × 0.309, centred at 1.18 directly below. The hazard frame ends at 1.50 − 0.125 = 1.375 and the card frame starts at 1.18 + 0.1545 = 1.3345, so there is a 0.0405 gap. It prints "Emergency contact", the room code or the plain name, "Emergency: 911" and "Department office: C2 280". It prints no person's name.
- **Eye protection notice.** A 0.15 disc in blue `#005eb8` with white glasses and the words "Eye protection required", centred at 1.62 on the corridor face of the leaf's solid lock stile, or on the wall for `L1-north`. Colour, size and wording are chosen. UW's page on this was not readable.
- **Spill poster.** One 0.279 × 0.432 sheet inside each lab, beside its first safety station, centred at 1.50, with our own five-line text: "Warn others. Leave the area. Close the door. Call for help. Do not clean up unless trained."

If less than 0.31 of solid wall exists beside the latch, use the nearest solid corridor wall within 0.60 of the jamb. If there is none, mount the hazard sign and card on the frame. The order of preference is fixed, so two builds agree.

### People and lab coats

Each lab has two work spots. Spot A is 0.45 in front of the hood shown in the view table under Acceptance checks. Spot B is beside an island. Both are free in the Node test with a 0.25 body radius, and both face their work: hood workers in south labs face −z, and in north labs +z.

A lab person is present for a whole clock hour. For each lab, date and hour take one uniform draw for A and one for B from `hash(421, labId, date, hour, spot)`, in the range 0 to less than 1. The person is present when the draw is below the share. All shares are chosen to look busy on a class day and thin after hours.

|Time|A|B|Expected people in 12 labs|
|---|---|---|---|
|Monday to Friday, 08:30 to 18:00|0.80|0.55|12 × 1.35 = 16.2|
|Monday to Friday, 18:00 to 21:00|0.35|0.15|12 × 0.50 = 6.0|
|Saturday and Sunday, 10:00 to 17:00|0.25|0.10|12 × 0.35 = 4.2|
|All other times, and days the calendar marks `closed`|0|0|0|

The lower limit of each period is included and the upper one is not. The first period's opening block runs from 08:30 to 09:00 with the draw for hour 8. The hour from 17:00 ends at 18:00. There can never be more than two people in a lab, which matches the kit's own limit.

Lab people are ordinary patrons. Each lab adds two fixed slots to `room.patrons` when its room is built, spot A then spot B, in the order of the lab table and after the building's own patrons. That makes 24 slots with stable resident IDs. A slot is never removed or reordered. Its `absent` function returns true when the draw says nobody is there, when the spot was blocked at the moment that hour was applied, or when `ctx.rooms.active` is not C2 on the lab's level. The last rule is needed because `Crowd` includes patrons up to 6.24 above or below the player, which from level 2 would be all three levels and 24 coats. With it there are never more than 12 lab coats at once, on level 3.

People change places only out of sight. When an hour ends, wait until the player is on another level, or until the player is at least 12.0 from both work spots and `room.barriers` blocks the straight lines from the camera to 0.30, 1.00 and 1.60 above each spot. Then apply the newest hour directly. A person the player watches therefore stays until the player leaves. The game has no ready line-of-sight function for this, so milestone 3 adds the test. When the player enters a level, the current hour applies before its first drawn frame. No event marks that moment, because `rendered` fires when a room is built and not when the player changes floor. The `absent` functions compare their lab's level with `ctx.rooms.active`, so the first `find` on the new level is already right.

`Crowd` selects at most 43 people near the player, or 26 on mobile, nearest first. Lab people count toward that. Those selected can be talked to like any other resident, with the ordinary lines, and this item adds no dialogue. The slots use the action `browse`, which has no pose of its own: the person stands still, and turns the head to a player within 4.35. So milestone 3 adds one looping arm pose, with the character-animation functions `playLayer` and `stopLayer`: both hands forward at 1.10 to 1.25 above the floor, one cycle every 6 s, for hood workers and island workers. The height and period are chosen. The layer stops when the resident is talking, falling, fleeing or owned by another system. If `playLayer` refuses, the person simply stands.

One more person stands at (−81.40, 1.57) in room 171, facing the bench. This is the present seated person 0 on level 1, moved and changed to standing. They wear a coat too and keep their identity at all hours, as now. They can be within reach of level 2 as well, so the most coats at once is 7 on level 1, 7 on level 2 and 12 on level 3.

Everyone at a lab spot wears a coat, safety glasses and long trousers. Everyone at spot A wears blue nitrile gloves. At spot B a draw below 0.50 adds gloves. The coat is white `#f1f3f0` with roughness 0.85. It is knee length, ending at 0.30 of body height above the floor, with a notched collar, a chest pocket, two hip pockets, five buttons and an open back vent 0.30 long. Of every 100 coats 60 are buttoned and 40 open. Of every 100, 25 have one faint stain 0.02 to 0.05 across near a cuff or hip pocket, and 40 have a pen in the chest pocket. These shares are chosen to separate people at a glance.

People in the corridors wear ordinary clothes. This is a chosen rule that makes a coat mean "working in this lab". No UW rule is claimed for it.

### Hood sound

Each lab plays one steady airflow loop while any of its hoods has power. Its source is at the centre of the hood row, 1.06 from the wall behind the hoods and 1.20 above the floor, which is 0.10 in front of the sash so the hood does not muffle it. Register it with audio-system, `gain` 0.16, `r` 3 and `R` 14. These three values are chosen so the hum is soft but present at a door and absent across the building.

Audio-system decides the rest. The gain at a distance d is 0.16 × r/max(r, d) × clamp(4(1 − d/R), 0, 1).

- At 3.0 or nearer it is 0.16.
- At 9.16, the distance from the 362 and 360 rows to their doors, it is 0.16 × 0.3275 × 1 = 0.052.
- At 11.4 it is 0.16 × 0.2632 × 0.7429 = 0.031.
- At 14.0 or farther it is 0.

A wall on the straight line multiplies it by 0.25, a solid door by 0.354, a pane by 0.5 and an open doorway by 1. Barriers that end below 1.8 do not count. The service has no fade on `stop`, so the item starts and stops the loop by moving `setGain` over 0.40 s and then calls `stop`. Only the two nearest loops play at once. The airflow clip does not exist and milestone 1 delivers it through sound-asset-pipeline.

## States and edge cases

- **Loading.** The game builds C2 rooms when the player is within 42 m of a door, or 32 m on mobile, and drops them 13 m farther out. All four levels are built together. A lab level mounts when `ctx.rooms.active` becomes that level, or the same level of a joined building. The other two levels mount after it, one at a time. The room shell and corridors appear first, as now. Leaves and signs commit with their lab, never before the opening they belong to.
- **Failure.** If a kit part fails to load, the kit shows its plain box and retries after 2, 8 and 30 s. If the coat model fails, the person appears in ordinary clothes and this item retries after the same waits. A new coat is applied only out of sight. If a leaf fails, the opening stays bare and clear. Catch every rejected load inside the item, so that a failure in one lab never stops another lab, a corridor or a link. That holds only for loads. An error thrown in `setup` stops every feature and the map, and an error thrown in `update` releases this whole feature and leaves the bare C2 that exists today.
- **Stop and restart.** Changing level keeps the mounted labs. When the C2 rooms are dropped, abort the loads and release the kit handles, leaves, signs, coats, loops, detail parts, damage parts and occupancy timers, in reverse order. Every request carries a generation number. A result from an earlier generation is released and changes nothing. Release may be called twice.
- **Night.** Hood lamps, screens and freezers stay lit under the kit's rule. The ceiling lights of C2 are part of each level's baked lighting and one circuit serves a whole level, so today they burn at all hours and nothing can switch off one lab. The kit's spec says labs are dark at night, so the kit owns that switch. If the kit delivers it, empty labs are dark. If not, their ceiling lights stay on, this item adds no switch of its own, and its report says so. Corridor lights stay as they are now in both cases.
- **Weather and season.** Neither changes the inside. The kit tidies places outside class weeks. The door 2 entrance keeps the surface and snow behaviour of the exterior owners.
- **Power cut.** The kit stops hoods and sounds the battery alarms. This item stops the loops within 0.40 s and changes nothing else.
- **Damage to a leaf.** The wood has 100 CP with divisor 1 and the pane 100 CP with divisor 0.4. A broken pane leaves a hole that sight, sound and liquid pass but a body does not. A broken leaf is removed with its collision and its attached notice. The leaf wood and its pane are two parts, `chemistry-2/<lab>/leaf/<n>` and the same key with `/pane`, with profiles `wood` and `laminated`, both `removable`. Those profiles already have divisors 1 and 0.4. Damage calls carry the part's present `revision`, so read it again before each call, because one old revision rejects the whole batch. Laminated fragments follow breakage-and-debris when it exists. Before that, show at most 12 shards at rest, the kit's fallback.
- **Damage to signs.** The frame, card and notice are plastic with divisor 1. They vanish as one part each and stay gone until repaired.
- **People and danger.** The kit and the resident systems decide flight, injury and help. When a kit room state is `evacuate`, no slot of that lab gains a person. The people there leave by the kit's fallback, at 1.4 m/s to the nearest open door, and their slots become absent once they are out of sight. When the state clears, people return at the next out-of-sight hour change. This item sends no gossip, because resident gossip carries only the station shove story today.
- **A person who has fallen, been hurt or been recruited.** They belong to their current owner. The occupancy timer never moves or replaces them. The coat stays on the body through a ragdoll and any later scene.
- **Player in a work spot.** If the player or an object blocks a spot, that person is not placed. A person already there does not move. The existing separation in `Crowd` moves the player back to 0.69.
- **Reload.** Damage is saved by damage-model under stable keys, and lab controls by the kit. Occupancy is recomputed from the date and hour, so this item saves nothing itself. A person kept past their hour because the player was watching is not kept across a reload.
- **Walls, glass and floors.** Hazard signs, coats and sound follow the same level. The kit's rules for splashes and gas decide what crosses an open door, a pane or a wall.

## Interfaces

Put TypeScript in `src/things/chemistry-2/`, Blender sources, tests and checks in `tools/things/chemistry-2/`, and exports in `public/assets/things/chemistry-2/`. Enter through `thing.ts`. Its `requires` lists teaching-lab-kit, damage-model, level-of-detail, room-plates, campus-building-registry, audio-system and game-clock. Asset-pipeline, material-library, performance-budget and the `registerCapture` function of capture-harness are imported.

All of these are built except teaching-lab-kit, which has a spec and no `src/things` folder. Milestone 1 here cannot start until the kit's milestones 1, 2 and 6 are in the game, because they supply the benches, the hoods and stations, and the signs with `connect`. A name in `requires` without a service, or an error thrown in `setup`, stops every feature and the map, not this item alone. So `setup` only registers listeners and never loads a model, reads a room or throws for missing data. Never list or `ctx.get` a service that is not built: academic-corridor-kit, clothing-layer-system, computer-lab-kit and breakage-and-debris have no code today.

### What it provides

Get the service with `ctx.get<ChemistryTwo>('chemistry-2')`.

- `labs(level?)` returns the 12 labs with ID, plan name, evidence label (`documented` or `inferred`), openings, view hood, two work spots, stations and mounted state.
- `supportRooms(level?)` returns the 12 instrument rooms.
- `links()` returns the three joins below with their existing link IDs. It owns no geometry.
- `subscribe(listener)` reports `chemistryReady`, `chemistryFailed`, `chemistryRemoved` and `occupancyChanged`. Each has the level, lab, generation and cause.
- `dressCoat(person, choice)` returns a release function. It attaches a coat to one body without changing the shared student model.

No wishlist item depends on chemistry-2 now. Campus-indoor-route-network can use `links()`, and job-research-assistant can use the work spots with the kit's `experiment`.

### What it uses

|Need|Source|Fallback|
|---|---|---|
|Lab furniture, controls, hazard signs|teaching-lab-kit `plan`, `mount`, `state`, `places`. Pass the tables above as measured positions, labelled `inferred`|none. It is a dependency, and it has a spec but no code at the time of writing|
|People per lab|teaching-lab-kit `connect('occupancy', provider)`. It takes one provider for the whole game, so the provider here answers only for the 12 C2 labs, always with nobody, and leaves every other room to the kit's own rule. The people come from this item's own `room.patrons` slots|if another item already holds that kind, `connect` throws. Catch it and report it. The kit's spec does not say how a provider declines a room. If the kit cannot do that, leave the provider out and remove the kit's own added people from the 12 labs|
|Corridor fittings|academic-corridor-kit, not built|keep the present corridor. This item adds no lockers or benches|
|Room codes and directions|room-plates `forRoom`, `forDoor`, `directions`. It already runs `attachFloor` for every room, so do not call it again. All three return nothing while the room registry has no release, which is the case today|print the plan number, or the plain name|
|Building identity|campus-building-registry `local(id)`, `entrances`, `levels` with the place ID `campus-building-registry/places/uw-6d645a0f-b283-4561-853f-70a0564ea6f8`. The number 43250634 is the map's building ID, not a registry ID|a result can be `Unavailable`. Then print "Chemistry 2"|
|Reduced models|level-of-detail `registerPart`, `changePart`, `selection`|none, it is built. Its `visibleRooms` and `registerOpening` do not fit this item, see below|
|Condition|damage-model `registerPart`, `bindOwner`, `readPart`, `applyBatch`, repair calls|none, it is built|
|Sound|audio-system `register`|none, it is built|
|Clothing|clothing-layer-system `registerPattern`, not built|this item's fitted coat. When the system arrives, register the same garment there and let the system decide layers|
|Moving doors|door-handling is built, but nothing binds a C2 interior door to it|this item's fixed open leaves|
|Date and hour|game-clock `now()`, read in `update` and compared with the last hour applied|none, it is built|

**Which labs draw.** `visibleRooms` returns floor numbers chosen by distance and tests no wall, and `registerOpening` refuses a second opening with the same `host`. So this item decides for itself, in `rooms.ts`, with a pure function `seen(lab, camera)`. A lab draws in either of these cases:

- the camera is inside the lab's clear rectangle grown by 0.50, on the lab's level
- the camera is on the lab's level, on the corridor side of the plane of one of its openings, and that opening's box, from the floor to 2.267, meets the camera frustum.

The function treats all interior walls as able to hide a lab, because levels 1 to 3 have no pane inside the building (Node). The rest of the lab stays loaded and only its groups are hidden. Collision, sound and people do not depend on it. Call it in `update` for the player's camera. The harness draws fixed cameras without running `update`, so the capture adapter shows the union of the labs seen by all cameras of the case. A leaf pane is drawn as clear laminated glass with transmission 0.88, a chosen value.

**Fields on `Decor`.** Add three optional fields to the `Decor` record in `src/room.ts`. A record without them behaves as today.

- `outfit?: 'lab-coat' | 'lab-coat-gloves'`. `Crowd.find` copies it to the resident. `find` calls `dressCoat` after its loop that calls `person.resident`, for a body that has no coat or the wrong one. It releases the coat when the body goes back to the pool, beside the present `releaseRig` call. Bodies are pooled by role, so a coat left on would appear on the next resident.
- `usualAction?: string`. `Crowd.find` copies it to `Resident.usualAction`, which `Crowd.outfit` already prefers to `action` when it picks the body role.
- `absent?: () => boolean`. `Crowd.find` asks it for each patron and skips the patron without changing the index. A function is used because `find` can run before a feature's `update` in the same frame.

### Code it changes

|Place|Now|After|
|---|---|---|
|`workAreas` call in `scienceRoom`, `src/science.ts`|adds a desk, carpet and floating label to numbered rooms of 5.41 to 60 m². For C2 the `skip` callback already leaves out every room with x above −48.22|the callback also returns true for room 171 on level 1|
|`workAreas` in `src/study.ts`|loops over the rooms|add an optional third argument `replace(id, x, z, w, d)`, called at the same point of the loop for a skipped room. It acts only for C2, level 1, room 171, and ignores every other skipped room. Other callers pass nothing and do not change|
|room 171|one workstation at (−80.76, 0.75), one block and seated person 0|`replace` calls `r.zone('C2 171', …)`, the skip of four wall numbers and one `r.patron('browse', −81.40, 1.57, π)` with the coat field and `usualAction` `study`|
|`Decor` in `src/room.ts`, `find` and `actor` in `src/crowd.ts`|no clothing, usual action or absence on a patron|the three optional fields above|
|other rooms|11 other desks on level 1, 11 on level 2 and 16 on level 3 (Node)|unchanged, including 260, 361, 369, 392 and the closet 381A|

Keeping one patron call at the same point keeps every later person's index. This matters because `Crowd` builds a resident ID from it, as 200,000 + building × 149 + level × 8,192 + index. On level 1 the person in 171 is index 0, ID 6,444,552,658, and the other is index 1. Without `usualAction` that ID would move from body role 1 to role 0 when it stops sitting, and its size and colours would change with it.

`Bounds.line` in `src/physics.ts` numbers walls in creation order and a box makes four. `Bounds.skip(count, owner)`, which advances that count without a wall, does not exist today. The kit's spec promises it. If the kit has not delivered it when milestone 5 starts, milestone 5 adds it with that same signature. The removed desk's place was taken by a person, so no seat number changes. If saved data holds damage for the old desk's key, ignore that row and keep it unread.

Everything this item adds to a room goes in from the `rendered` listener, after the room's own walls, patrons and seats, so no present index moves. By then the room has already been drawn into its batches, so `r.prop` would show nothing and could still add a person or a seat by its own draw. Never call it there. Draw the item's own instances, add leaf and furniture barriers with `Bounds` under the owner `chemistry-2`, add seats with `room.activity`, and register each damage part under a key that starts with `chemistry-2/`. Release them all when the room unloads, and add them again when it is rebuilt.

Nothing in the shell changes. Keep the brick, bays, penthouse, roof fans and ducts in `src/science-shell.ts`, the approaches in `src/science-approaches.ts`, the stairs, the elevator and `chemistryRise`. No file is deleted.

These callers touch C2 and must pass unchanged: `tests/science.test.mjs` (routes, coverage, headroom and at least 309 facade panes), `tests/science-approaches.test.mjs` (doors 0 and 4), `tests/time-of-day-lighting.test.mjs`, `tests/world.mjs`, `tests/routes.mjs`, `tests/activity.mjs`, `tools/survey/science.mjs`, `tools/survey/circulation.mjs`, `clearance.mjs`, `facades.mjs` and `sight.mjs`, `tools/map.mjs` and `tools/surfaces.mjs`. New furniture is added from a `ctx.rooms.rendered` listener and for rooms already live, so these Node tests still build the bare rooms. This item adds its own route test over the furnished rooms.

### Entrances and links

|Way in|Where, east and south|Rule|
|---|---|---|
|Entrance toward the DC food court wing, door 2|(−71.200, −252.831), level 1, 1.831 wide|match with the accessibility page is inferred from its north side and the path to Davis|
|ESC side with van drop-off, door 0|(−86.242, −204.559), level 1, 1.673 wide|keep|
|Service lane, doors 3 and 5|(−45.929, −232.629) and (−48.609, −227.411), level 1|keep, with the 0.573 rise|
|Doors 1 and 4|(−103.445, −236.486) and (−57.848, −254.350), level 1|keep|
|Bridge to DC level 2|(−60.31, −254.89), C2 level 3, 2.138 wide|`linkBuildings` in `src/layout.ts`, drawn by `src/skyway.ts`|
|Joins to ESC|(−85.40, −203.27), levels 2 and 3, 2.041 wide|`joinFloors` in `src/eng-east-joins.ts`|

The existing link code decides where a join is and who may cross. Davis-centre owns the bridge's DC side and its look, earth-sciences-chemistry owns the ESC side, and campus-indoor-route-network owns why residents choose a link. This item owns only what is seen after arriving in C2. If either neighbour moves a portal, it keeps the link ID and C2's landing clear.

## Coverage

This item appears in one building, C2, building 43250634, on levels 1 to 3. The real building also has a fourth floor and the game does not model it. Level 0 stays as it is, because no source describes its rooms.

|Thing|Level 1|Level 2|Level 3|Total|
|---|---|---|---|---|
|Wet labs|3|3|6|12|
|Hoods|14|17|19|50|
|Island modules|28|30|35|93|
|Wall modules|8|29|16|53|
|Safety stations|4|5|6|15|
|Leaves|2|4|6|12|
|Hazard signs, cards, eye notices, spill posters, each|3|3|6|12|
|Support rooms|2|6|4|12|
|Work spots, with room 171|7|6|12|25|

Wall modules on level 2 are 23 in support rooms and 6 in the south-east lab. The work spots on level 1 are three labs of two plus room 171. The 25 are never drawn together, because lab people exist only on the player's level.

The data is the tables in this spec, stored in `src/things/chemistry-2/rooms.ts` with a source label for each row. The rooms come from `assembly.json` records `C2-1`, `C2-2` and `C2-3`. Each lab differs through its size, hood row, dressing seed, coat choices and occupancy. Rooms 170, 378, 379 and 1006 have evidence but no outline number, so they are listed as unplaced in the item's report. They are not guessed.

Lab coats elsewhere, such as ESC, the biology buildings and Pharmacy, use the same `dressCoat` through their own items. Kitchener has no Chemistry 2.

## Art direction

The building should look like a careful 1971 science building that has been used hard for 55 years. Walls are the present `#dad4c9`. Leaves are honey maple `#b98a55` with roughness 0.55, a darker worn patch 0.20 wide around the lever and scuffs in the lowest 0.30. Hinges, levers and kick plates are brushed steel. Casework, tops, hoods and accents use the lab kit's palette, with maple fronts because the rooms are older than 1980. All finishes come from the material library with normal and roughness detail.

A coat should read as cotton. It needs a visible thickness of 0.004 at the hem and cuffs, folds at the elbow, a soft gap from the clothes of 0.012 and no crossing at the shoulder or hip in the standing, walking, reaching and fallen poses. Make one garment recipe in Blender and fit it to each of the five body roles 0 to 4 that `Crowd.outfit` gives to standing people, open and buttoned. Skin it to the same bone names as the body. Glasses and gloves are separate parts of the same export.

Text is printed on its card, notice or poster with real sheet thickness of 0.001 behind a 0.002 clear cover. Never add a floating name.

### Budgets

|Model|L0 / L1 / L2 triangles|Most visible|L0 total|Colour draws|
|---|---|---|---|---|
|Coat with glasses and gloves|3,500 / 900 / 250|12 on level 3|42,000|12|
|Door leaf|900 / 250 / 60|6 on one level|5,400|3, batched by wood, steel and glass|
|Card, notice and poster set|200 / 80 / 24|6 sets|1,200|2|
|Table, sofas and chairs in 361 and 260|900 / 250 / 60 each|11|9,900|2|

The total is 58,500 triangles and 19 colour draws. The limit for this item is 60,000 triangles, 20 colour draws and 16 shadow draws, from 12 coats, 2 leaf batches and 2 furniture batches.

The kit's largest C2 room is `L1-north` or `L2-north`. Eighteen modules at 3,000 are 54,000, nine hoods at 8,000 are 72,000 and two stations at 4,000 are 8,000. Six sinks at 1,500 are 9,000, 18 taps at 300 are 5,400, 120 glass items at 300 are 36,000, ten instruments at 1,500 are 15,000 and 20 stools at 1,000 are 20,000. That is 219,400, within the kit's 250,000. Nothing else hides the other labs, so the `seen` rule under Interfaces does. North and south labs open on opposite corridors, so a camera never qualifies for both sides.

- Three level 3 labs on one corridor are the most that can qualify. One lab with three hoods and six modules is 24,000 + 18,000 + 4,000 + a third of the 85,400 for small parts = 74,467. Three are 223,400, and the fourth hood in 362 makes 231,400.
- On level 2, 261 and `L2-southeast` together are eight hoods, 18 modules and three stations: 64,000 + 54,000 + 12,000 + 85,400 = 215,400.

The combined limit is therefore 310,000 triangles, 68 colour draws and 40 shadow draws. The per-model figures are the kit's and this item's limits, not measurements, because none of the models exists. Milestone 1 must measure 362 and 360 together and milestone 4 every level. If a level is over the limit, lower the model costs and never drop a visible lab.

Use one 1,024 × 1,024 colour atlas for the 12 contact cards. Four columns by three rows of 256 × 331 fill 1,024 × 993. Use one 512 × 1,024 colour map with the spill poster at 512 × 792 and the eye notice at 128 × 128 below it, which ends at 920. With mipmaps in BC7 that is 1.398 + 0.699 = 2.097 MB, and in RGBA8 5.592 + 2.796 = 8.388 MB. The limits are 2.2 MB and 8.5 MB. Coats use vertex colour and a shared library fabric and add no map.

A reduced level may appear only when it covers the same pixels as the full one and no channel differs by more than 2/255 at the same pose. Coats keep their open or buttoned outline at every level. Cards keep a readable heading at any size where the full one is readable.

Compare hoods and benches with the approved backed `campus-bench` in the pipeline's review sheet, and leaves with its `bay` reference. Compare the coat with the 29 January 2024 photograph. Until the art-reference registry approves these, record the review as unapproved.

## Milestones

```json
[
  {
    "title": "Furnish labs 360 and 362 and show their hoods from the corridor",
    "goal": "Deliver the service, the room data with evidence labels, the capture adapter and check tool, the rule for which labs draw, the airflow clip, and both labs with seven hoods, islands, stations and airflow sound seen through their level 3 doorways."
  },
  {
    "title": "Hang the lab doors and post the safety notices",
    "goal": "Deliver breakable glazed leaves held open at 360 and 362, with the kit's truthful hazard signs, contact cards, eye protection notices and spill posters."
  },
  {
    "title": "Put people in lab coats to work",
    "goal": "Deliver the fitted coat, glasses and gloves on all five body roles, the work pose, the hourly occupancy with changes only out of sight, and the outfit, usual action and absence fields that Crowd reads from a patron."
  },
  {
    "title": "Fill all twelve wet labs on the three levels",
    "goal": "Mount the other ten labs from the table with doors, notices, people and sound, reaching 50 hoods, 93 island modules and 15 stations, with every hood and island side reachable."
  },
  {
    "title": "Fit the instrument rooms, the reading room and the club lounge",
    "goal": "Place 47 wall modules in twelve support rooms, replace the desk in room 171 without changing any resident ID or later damage key, and furnish rooms 361 and 260."
  },
  {
    "title": "Prove the entrance, the DC and ESC links and the whole building",
    "goal": "Show that a player arriving from the food court side, the DC bridge or ESC reaches lab views on open routes, and prove detail levels, saved damage, failures and cost across every room of the building."
  }
]
```

## Acceptance checks

None of these checks has been run. Their numbers come from the code, the map data and the rules above.

Milestone 1 delivers `node tools/things/chemistry-2/check.mjs --case N --out DIR`, which uses capture-harness and registers `registerCapture('chemistry-2', …)`. Its `prepare` parameters are:

- `people`: `none`, `both`, or `rule` for the hourly draws. It accepts `both` from milestone 3 on.
- `patrons`: `keep` or `clear` for the building's own people.
- `mode`: `new` or `before`. `before` draws the rooms without this item.
- `level`: `full` or `auto` detail.
- `fail`: a named part whose load is rejected once.
- `script`: timed calls to damage-model and the kit.

Every check starts from this state unless it says otherwise: `when` 2026-10-06T10:00:00-04:00, a Tuesday, sky Clear, seed 421, 960 × 540, full health, empty hands, power on, `people` `both` once milestone 3 exists and `none` before, `patrons` `clear`. `wait` holds `game`, `fonts`, `terrain`, `pose` and `chemistry-2/ready`. `chemistry-2/ready` is answered by this item's adapter, after the labs of the current level, their textures and their shaders are ready. A named event that does not arrive in 10 simulated seconds fails the check.

A capture-harness case has limits that shape the checks. It holds the game clock at the minute in `when`, so a check that needs time to pass has its script call game-clock `skip`, with an owner other than `game`. It fails on a reload, a page error or a failed request, so a rejected load is simulated inside the adapter, and a check that reloads uses the tool's own browser page with `page.reload()`. It simulates `performance.now`, so frame time is measured in that same plain page. The adapter's `target` returns a point and not a pose, so `check.mjs` computes player poses from `rooms.ts` before the case starts.

C is the `player` camera with player pitch 0.19. W is a `fixed` camera that never follows the player. Save both at tick 0 and at the last tick. Player poses are free of obstacles in Node. Both angles are in radians, forward is (−sin yaw, −cos yaw) and positive pitch looks down.

View table, in world metres. "Seen" is the share of the hood front, hood number counted from the lowest x, that a straight line from the player position reaches past walls, hoods and islands treated as solid.

|Lab|Level|Player east, south, yaw|Seen|Person A|Person B|W east, height, south, yaw, pitch|
|---|---|---|---|---|---|---|
|`L1-161`|1|−75.234, −219.000, 0.720|hoods 2 and 3, 100 %|−81.902, −226.437|−80.709, −224.790|−83.751, 3.755, −215.911, −0.077, 0.181|
|`L1-162`|1|−72.729, −220.251, 0.026|none|−72.813, −230.974|−70.354, −227.444|−71.046, 3.755, −222.253, 0.056, 0.194|
|`L1-north`|1|−77.104, −247.238, −3.121|hood 9, 45 %|−77.030, −234.051|−77.525, −238.562|−97.711, 3.755, −233.665, −1.710, 0.116|
|`L2-261`|2|−81.552, −213.722, 0.594|hood 1, 100 %|−88.112, −223.337|−86.368, −221.964|−85.013, 8.100, −215.281, −0.222, 0.164|
|`L2-southeast`|2|−59.058, −227.076, 0.551|hoods 1 and 2, 100 %|−64.153, −235.298|−61.496, −234.381|−61.043, 8.100, −227.247, −0.014, 0.187|
|`L2-north`|2|−77.141, −245.655, −2.768|hood 5, 91 %|−73.349, −235.888|−75.824, −241.087|−87.189, 8.100, −238.917, −1.703, 0.115|
|`L3-362`|3|−76.737, −218.250, 0.544|hood 3, 73 %|−81.768, −226.504|−80.556, −224.865|−84.002, 11.878, −215.786, −0.006, 0.188|
|`L3-360`|3|−76.254, −218.491, 0.343|hood 1, 73 %|−79.469, −227.651|−78.889, −225.698|−76.361, 11.878, −219.600, −0.007, 0.188|
|`L3-southeast`|3|−62.869, −225.173, 0.500|hood 3, 91 %|−67.504, −233.624|−66.617, −231.824|−68.702, 11.878, −223.423, −0.006, 0.188|
|`L3-northwest`|3|−87.993, −241.467, −2.829|hood 3, 100 %|−84.467, −230.338|−86.628, −234.856|−93.882, 11.878, −235.577, −2.225, 0.182|
|`L3-383`|3|−79.950, −244.700, −2.786|hood 3, 73 %|−76.199, −234.466|−78.418, −239.792|−86.241, 11.878, −239.391, −2.225, 0.182|
|`L3-381`|3|−76.273, −246.200, −2.748|hoods 2 and 3, 100 %|−72.255, −236.457|−74.214, −240.214|−71.872, 11.878, −246.564, −3.123, 0.184|

Eleven of the 12 lab positions show at least one hood, and `L1-north` shows under half of one. Lab 162 opens through a side vestibule and shows none from the public corridor. Its hoods are seen from inside. Person A is in line with the player position in ten labs, all except `L1-162` and `L1-north`.

1. Milestone 1. Use the 362 and 360 rows. Save C and W for each. Require a real hood front with a lit interior in each C, at different depths from the benches, with bottles as separate objects. The count from `labs(3)` must be two mounted labs, 4 + 3 = 7 hoods and 6 + 6 = 12 island modules, and three rotary evaporators. Every part must lie within 0.005 of the table. Both rooms must report `inferred` for positions and `documented` for the seven hoods.

2. Milestone 1. Edge case at the 362 row. Reject the first load of the hood model. Require its plain box in the same place, `chemistryReady` for 360 and the real hood after the retry at 2 s. Then start the load, have the script release the level at 0.10 s, as a dropped room does, and mount it again at 1.0 s. Require one set of parts, no part from the first generation and no error. Read the gain the audio service gives the 362 loop, whose source is at local (−73.324, 1.22), for listeners at local (−73.90, 4.16), at the door centre (−70.80, 10.03) and at the 362 row. The distances are 3.00, 9.16 and 10.32 and no wall is on any of the lines (Node). Require 0.16, 0.16 × 3/9.16 = 0.052 and 0.16 × 3/10.32 = 0.047, each within 0.005, and 0 for a listener 14.0 or more away.

3. Milestone 2. Use the 362 row. In C require the hood to be visible past the open leaf, and the hazard sign and card on the corridor wall. Place the player 1.5 m in front of the sign, facing it, at the pose `check.mjs` computes from the sign's place, and require the room code, each hazard word and "Emergency contact" to be readable. Compare the sign's hazards with `state('L3-362')`. Require no missing and no extra kind. Remove the flammables cabinet and all solvent by script and require the flammable mark to go at the next revision.

4. Milestone 2. Edge case at the 360 leaf. Walk a test body of radius 0.30 through the opening in both directions and require the same clear width as with `mode` `before`. Send each dose as its own `applyBatch` with the revision just read. Give the pane 39 DP and require floor(39/0.4) = 97 CP lost and 3 left. One more DP takes floor(1/0.4) = 2 and leaves 1, and the next breaks it. Bodies must still be blocked by the leaf. Give a fresh leaf's wood 99 DP, then 1 DP. It has 1 CP left, then breaks, and its collision and eye notice are gone. In the plain page break the leaf again, wait for the save, reload and require the same broken state. Save W before and after.

5. Milestone 3. Use the 362 row with `people` `both`. In C require a person in a white coat at the hood, with blue gloves and glasses. W must show two people, A and B. Repeat on a stage with each of the five body roles, open and buttoned, in standing, walking, reaching and fallen poses, from four sides at 2.0 m. Require no body or clothing pixel in front of the coat where the coat should cover it. Require the player's own body and every person without the `outfit` field to look the same as with `mode` `before`. Then go to level 1 and back twice and require no coat on any body whose resident has no `outfit`, because bodies are shared from a pool.

6. Milestone 3. Edge case on timing, at the 362 row with `people` `rule`. Compute the 6 labs × 2 spots × 4 hours = 48 draws for level 3 at hours 8, 17, 18 and 21 on the start date and compare the service with an independent calculation of the shares. In a separate case for each time, at 08:29 require nobody, and at 08:30 the draw result for hour 8. At 21:00 require nobody. Start a case at 10:59 with A forced present for hour 10 and absent for hour 11. At tick 60 the script calls game-clock `skip` for two minutes to 11:01. Hold the pose for 300 more ticks and require A to stay. Move the player to level 1 and back by script, and require A gone in the first drawn frame on level 3. Require a resident ID for A that is the same in both hours. On Sunday 2026-10-11 at 03:00 require no person in any lab, and lit hood lamps in C. If the kit can switch off one lab, also require the ceiling lights off there. If not, report them as still lit.

7. Milestone 4. Run all 12 rows and save C and W for each. In ten labs C must show person A at a hood. In the `L1-north` row C must show part of hood 9. For 162 use W. `labs()` must return 12 labs, 14 + 17 + 19 = 50 hoods, 28 + 30 + 35 = 93 modules and 15 stations. Run the furnished route test and require all 50 hood fronts and both sides of all 10 + 10 + 12 = 32 islands reachable, and no walk to a station over 14.0. The planning value is 11.49.

8. Milestone 4. Edge case for truth and visibility. At the `L2-north` row require `seen` to name that lab alone, and no draw from `L1-north` below it. Move to the `L2-261` row and require that lab alone, with no draw from `L2-north`, then go back and require the same picture as before within 2/255. At the 362 row require 362 and 360 and no other lab, since both doors are in view. With all 12 labs forced to draw, C at each of the 12 rows must match the normal C within 2/255, which proves that the rule hides nothing a player can see. With `people` `both`, require at most 6 lab people selected on level 2 and 12 on level 3. Check all 12 signs against `state`. Add one false hazard to a test copy and require the check to fail.

9. Milestone 5. With `patrons` `keep`, stand the player at (−87.845, −219.634) on level 1, yaw 0.851, and save C, with W at (−91.424, 3.755, −217.847), yaw −0.137, pitch 0.334. W must show the bench of room 171 and the person in a coat facing it. In Node compare the building before and after. The building's own patrons must keep their resident IDs on all levels, two on level 1, four on level 2 and three on level 3, with the lab slots after them. The 171 person must be at index 0 with ID 6,444,552,658 and body role 1, and every wall, pane and seat key except the four wall segments of the removed desk must be unchanged.

10. Milestone 5. Edge case and wide view in rooms 361 and 260. Put the player on level 3 at (−85.034, −209.972), yaw −1.865, then on level 2 at (−81.413, −207.645), yaw −0.554, and save C at each. For room 361 W is at (−81.813, 11.878, −211.580), yaw 2.791, pitch 0.574. Require the table of 3.60 × 1.20 with ten chairs in 361 and two sofas in 260, with every door of both rooms reachable by a body of radius 0.30. In all 12 support rooms count 47 modules, no overlap with walls or each other, no chemicals and no hazard sign.

11. Milestone 6. Arrive from the food court side. Start at (−73.880, −258.199) at ground level, yaw −2.679. Fix W at (−75.667, 4.332, −261.778), yaw −2.679, pitch 0.207. Hold W for 300 ticks and pass through door 2. The distance to the corridor point (−69.964, −250.355) is √(3.916² + 7.844²) = 8.767, which takes 8.767/1.93 = 4.54 s, or 273 ticks. Require the player inside on level 1 with no stop at the door. Repeat with sky Snow on 2026-01-13 at 08:45 and require the same route. The shell must match the `mode` `before` picture within 2/255 outside the glass.

12. Milestone 6. Arrive by the links. From the DC bridge, place the player at (−64.033, −252.534) on level 3, yaw −1.007, with W at (−66.717, 11.878, −251.194), yaw −1.048, pitch 0.213, and require the open bridge in both views. Walk to the 381 row, at most 17.6 m or 9.1 s at 1.93 m/s. From ESC place the player at (−86.754, −205.984) on levels 2 and 3, yaw −2.679, with W at (−87.647, floor + 2.6, −207.774), yaw −2.679, pitch 0.308. Cross to ESC and back on each level. On level 3 go on to the 362 row, at most 21.4 m or 11.1 s. Add 2 s for turning. Fail on any stop over 0.5 s.

13. Milestone 6. At all 12 rows save C and W with `level` `full` and `auto` from the same pose, with clocks and loops frozen. Require the same coverage and at most 2/255 difference per channel at every pixel. Inject a difference of 3 in one pixel and require failure. Repeat from a fixed exterior camera at (−73.210, 2.963, −256.857), yaw −2.679, pitch 0.

14. Milestone 6. Performance on Ralph, the Mac mini, in one session of the plain page, with real time and nothing recorded. Walk the level 3 south corridor from (−66.735, −222.125) to (−88.208, −211.406), yaw 2.034, for 24.0/1.93 = 12.4 s, or 746 ticks, with `people` `both`. Run it five times each in `mode` `before` and `new`. The median rendered frame may rise by at most 1.5 ms, a chosen share of a 16.7 ms frame. No frame time has been measured in C2 yet, so record the `before` figure first. Then use the `L2-north` row and W as the heaviest room, and the level 3 walk for several labs at once. `renderer.info` gives only totals for the whole frame, so the adapter counts the draws and triangles of the meshes that this item and the kit own. Require at most 60,000 triangles, 20 colour draws, 16 shadow draws and 2.2 MB BC7 for this item, and at most 310,000 triangles, 68 colour draws and 40 shadow draws together with the kit. The planning totals are 58,500 for the item, 219,400 for the room and 231,400 for three level 3 labs.

15. Milestone 6. Edge case across the whole building, in the plain page. Break one hood sash, one leaf and one contact card on different levels, travel 500 m away so that the rooms are dropped and return, then reload. Require all three still broken and everything else whole. Run the C2 tests named under Interfaces and require a pass. The report must list rooms 170, 378, 379 and 1006 as unplaced, the 0.79 doors of 161 and 162 as existing conflicts, and all 12 lab uses as `inferred` until the room registry has a release.

## Out of scope

- The behaviour of hoods, gas, spills, showers, experiments and hazard signs belongs to teaching-lab-kit.
- The 35 computers of C2 160 belong to computer-lab-kit. Until it is built the room stays as it is now.
- The Davis Centre, its food court and the bridge's own look belong to davis-centre. The ESC museum, labs and overpass finishes belong to earth-sciences-chemistry.
- Residents choosing the indoor route belong to campus-indoor-route-network.
- Swinging, locked and card-controlled doors belong to door-handling.
- Washrooms belong to commercial-washrooms, and corridor lockers, benches and boards to academic-corridor-kit.
- Scrubs, aprons and other work clothes belong to work-uniforms, and layered clothing that can be removed or stolen to clothing-layer-system.
- The fourth floor, the basement rooms and the NMR magnets wait for a plan that shows where they are.
