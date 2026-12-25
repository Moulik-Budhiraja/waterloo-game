# Engineering 3

## Summary

Engineering 3 (E3) already has a measured shell, four floors, three fire stairs, two lifts, ramps and tested links to its neighbours. Behind its doors it is empty and silent. The machine shop is a painted backdrop behind a service hatch, and the corridor doors are solid.

This item adds:

- the Engineering Machine Shop, room 2121, with 13 machines and a fabrication hall with a five tonne crane;
- the teaching and research laboratories, with equipment that suits their published uses;
- glass in nine pairs of laboratory doors and a window behind the hatch, so that people in the hallway see work going on;
- machining noise that follows the shop's real hours and breaks;
- staff and student posts, room plates, hazard signs, breakable parts and distance detail;
- clear, signed routes to E2, CPH, the E5 bridge and the Davis Centre (DC).

Keep every floor, stair, ramp, lift, door position and link in `src/eng-three*.ts`. Replace only the fake room behind the hatch, the ceilings and roof undersides of five single-storey halls, and the solid leaves of the nine door pairs.

## References

All pages were read on 24 December 2026. No video was timed for this spec.

**Published by the university**

- [Engineering 3 accessibility page](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/engineering-3-e3), undated. The automatic door faces the Davis Centre. An internal ramped hallway leads to E2 and CPH. DC is linked on floors 1, 2 and 3, and the E5 bridge is reached by lift or stairs from floor 3.
- [Engineering Machine Shop](https://uwaterloo.ca/engineering-machine-shop), undated. Room E3 2121 is open Monday to Friday, 8:45 to 16:15. Breaks are 10:00 to 10:20, 12:00 to 12:30 and 15:00 to 15:20.
- [Machine shop equipment](https://uwaterloo.ca/engineering-machine-shop/equipment), undated. It lists 13 machines in the shop, and in fabrication a shear, a press brake, MIG and TIG welders, a plasma cutter, a tube bender, a horizontal bandsaw, a sandblaster and a 5 ton overhead crane. Take the types and counts, not the makers' names.
- [Machine shop gallery](https://uwaterloo.ca/engineering-machine-shop/gallery), undated, 22 pictures. Finished parts include a bicycle hub, a car upright, gear cases, a bulkhead and a turbine.
- [Civil engineering laboratories](https://uwaterloo.ca/civil-environmental-engineering/resources-facilities/cee-laboratories), undated. E3 holds a teaching and machining lab (2101), the main structures lab (2102), the main hydraulics lab (2103), the concrete lab (2104), fatigue (2138), secondary structures (2139), non-destructive testing (2140), pavement (2142) and construction robotics (3113).
- [Mechanical engineering computer labs](https://uwaterloo.ca/mechanical-mechatronics-engineering-information-technology/computer-labs), undated. Room 3164 has 21 workstations and 3165 has 2.
- [Centre for Advanced Materials Joining](https://uwaterloo.ca/centre-advanced-materials-joining/contact-us), 2026, gives rooms 2103-B, 2118, 2168, 2169 and 2171. The [Automated Laser Fabrication Laboratory](https://uwaterloo.ca/automated-laser-fabrication-laboratory/contact-us), undated, gives 2116A.
- [CWB undergraduate welding lab](https://www.cwbweldingfoundation.org/industry-partnership-supports-facultys-first-welding-lab/), opened 10 November 2025. It teaches MIG, TIG, plasma and hand laser welding. The page does not give its room.
- [Vehicle laboratory opening](https://uwaterloo.ca/news/news/cutting-edge-lab-clean-smart-vehicles-opens-university), about June 2015. It has 4,000 square feet in E3 with battery, powertrain and rolling dynamometer cells.

**Routes**

- [A guide to the UW engineering tunnels](https://iwarrior.uwaterloo.ca/2024/02/02/51154/a-guide-to-the-uw-engineering-tunnels/), Julia Suljak, The Iron Warrior, 2 February 2024. It walks past the machine shop to the end of the hallway, where a door leads to stairs up to the E5 bridge.

**In the project**

- `src/eng-three-halls.ts` cites a Faculty of Engineering guided walk at 3:22 for the hatch. The code gives no link and this spec did not re-time it.
- `public/assets/assembly.json`, keys `E3-1` to `E3-4`, holds the measured walls and doors. Room areas below come from it.

**What is not known.** No public source found here matches the published room numbers to the measured rooms. Existing code places only 2121, corridor 2128, the stairs, the bridge and a few service rooms. Every other position is inferred. Never print a guessed number on a door.

## Player experience

The player comes in by the quiet north door facing DC, walks up two gentle ramps or the steps beside them, and enters the long hallway. The noise arrives before the shop does: a low hum, then a spindle, then the hiss of coolant.

On the right is a pair of blue doors with glass in them. Through the glass, a short passage opens onto a bright, high room. A lathe turns, a compact mill throws coolant against its window, and a tall radial drill stands at the end of the aisle. A few steps on is the service hatch. Its counter has real depth now, and a window behind it shows people at benches. The bins, notices and hanging "Engineering Machine Shop" sign remain.

Farther down, other doors show steel frames taller than a house storey, welding booths that flicker amber, and long glass channels of moving water. The hallway carries on level into E2 and then to CPH. A left turn just past the shop leads past the hydraulics lab to a stair and the E5 bridge.

At 10:00 the hand machines stop and people leave, while the enclosed machines keep running. At 16:15 the shop falls silent, the hatch shutter comes down and only ventilation remains. At night the rooms are dark, with one safety light each.

**A good version** makes the player turn towards a sound and see the machine that made it. **A bad version** has a noise with no source, machines that spin with no operator or stock, equipment placed at random, or a window that shows a flat picture.

What the player can do:

- **Look and listen** from the hallway. No press is needed.
- **Press E at the hatch** during open hours to look at the finished parts tray on the counter. Register it with `r.activity.interact`. The shop lead turns to face the player. In a break the lead stays at the counter, so E does the same. When the shop is closed, E reads the hours sheet on the frame. The lead cannot be talked to.
- **Look through laboratory doors.** They stay shut until building-access-and-locks is built.
- **Break things** with the normal attack. Glass, screens, guards and machine controls respond.
- **Use hand machines** only where metalworking-station offers it. Room 2121 is for staff.

## Behaviour and numbers

### Frame and heights

Local coordinates (x, z) are the metres used by `src/eng-three-plan.ts`. Use `earthWorld(x, z)` in `src/eng-east-plan.ts` to place anything. The world figures here use X = −18.503 + 0.89471x + 0.44666z and Z = −259.840 − 0.44666x + 0.89471z, good to about 0.01 m.

| Level | Floor height (m) | Ceiling above floor (m) | Main use |
|---|---:|---:|---|
| 1 | 3.107 | 5.678 | North entry and offices |
| 2 | 4.702 | 4.083 | Shop, laboratories, link hallways |
| 3 | 9.113 | 3.900 | Laboratories and offices |
| 4 | 13.341 | 4.070 | Offices and the E5 bridge landing at 14.930 |

These are existing values. Five level 2 halls lie outside the level 3 outline, so their ceilings rise. The existing roof over all five is at 10.035 m, and most of the structures hall has a raised roof at 13.555 m. The 9.726 m roof starts east of x 95.

| Hall | Clear height now (m) | New clear height (m) | Arithmetic |
|---|---:|---:|---|
| Machine shop | 4.083 | 4.90 | 10.035 − 4.702 = 5.333, less 0.433 for roof steel |
| Fabrication hall | 4.083 | 4.90 | Same roof |
| Welding lab | 4.083 | 4.90 | Same roof |
| Structures lab, x over 36.774 | 4.083 | 8.40 | 13.555 − 4.702 = 8.853, less 0.453 |
| Hydraulics and concrete lab | 4.083 | 4.60 | 10.035 − 4.702 = 5.333, less 0.733 for roof steel and pipes |

The clear heights are chosen to leave room for beams, ducts and lights. The raised roof covers x 36.774 to 63.374 and z 131.059 to 153.361. West of x 36.774 the clear height is 4.90 m.

Raising a ceiling takes five changes, all in milestone 1:

- Add the hall outlines to the local `above` hole list in `src/eng-three.ts` and draw the new ceilings.
- Give `partitions()` its `top` rule, which `grille()` does not pass today. Without it, the walls, door heads and wall colliders beside a hall stop at 4.083 m and leave a gap.
- Extend the existing `r.headroom` function and the `lightGrid` skip rule to cover the halls. Set `r.soffits`, so the camera tests headroom at its own position.
- In `roofs()` in `src/eng-three-shell.ts`, the 10.035 m slab runs unbroken under the raised roof, which is one solid box. Cut the slab there, and replace the box with four walls and a top. The outside shape stays the same.
- Bake the level 2 lightmap again with `tools/lightmaps.mjs`.

Perception uses one ceiling height per floor and treats a point more than 4.083 m above the level 2 floor as outside. Ask no resident to notice anything above that height.

### Machine shop, room 2121

The measured room has 508.0 m². It has a main floor (x 36.9 to 56.4, z 95.0 to 113.0), a west wing (x 22.0 to 36.9, z 94.7 to 103.4) and a west bay (x 29.8 to 36.6, z 103.9 to 113.0). The existing blue doors at (63.10, 105.40) lead in through a passage about 2.4 m wide. Matching this region to 2121 is inferred: it adjoins the numbered hatch.

The sizes and places of the 13 machines are chosen. A node script tested the 47 footprints in this and the next two sections against the measured walls, 0.9 m on both sides of each doorway, and each other. It found 0 conflicts.

| Key | Machine | Centre x, z (m) | Width × depth × height (m) | Runs by itself |
|---|---|---|---|---|
| M01 | CNC lathe | 39.4, 96.6 | 3.6 × 2.0 × 1.9 | yes |
| M02 | Five-axis mill | 43.3, 96.9 | 3.0 × 2.6 × 2.7 | yes |
| M03 | Large vertical mill | 49.1, 96.9 | 3.4 × 2.6 × 2.8 | yes |
| M04 | Medium vertical mill | 53.4, 96.8 | 2.9 × 2.4 × 2.7 | yes |
| M05 | Compact high-speed mill | 39.0, 101.6 | 1.2 × 1.6 × 2.1 | yes |
| M06 | Toolroom lathe | 43.2, 101.9 | 1.905 × 0.813 × 1.346 | no |
| M07 | Manual mill 1 | 49.2, 101.7 | 1.7 × 1.3 × 2.159 | no |
| M08 | Manual mill 2 | 52.2, 101.7 | 1.7 × 1.3 × 2.159 | no |
| M09 | Manual mill 3 | 54.9, 101.7 | 1.7 × 1.3 × 2.159 | no |
| M10 | Radial arm drill | 37.9, 106.4 | 1.2 × 2.4 × 2.8 | no |
| M11 | Tapping arm and bench | 42.6, 111.4 | 1.5 × 0.8 × 1.9 | no |
| M12 | Abrasive waterjet | 26.0, 97.6 | 4.2 × 3.4 × 2.2 | yes |
| M13 | Wire EDM | 31.6, 96.9 | 2.3 × 2.4 × 2.3 | yes |

M06 and M07 are the lathe and mill stations of metalworking-station, which owns their models and operation. The sizes match its table. Its floor drill stands at (44.8, 111.6) and its bench at (48.5, 111.4), which this spec allows 1.8 × 0.75 m. Both are extra to the 13. Add an inspection table at (52.4, 109.2), 1.2 × 0.9 m, and a bar stock rack at (25.0, 102.3), 4.0 × 1.0 × 2.2 m.

Keep the aisle z 104.0 to 105.1 clear from the passage to x 39, and at least 1.2 m clear in front of each control. Yellow floor lines 0.10 m wide mark both. The line width is chosen.

### Fabrication hall

This is the measured 206.5 m² room south of the shop. Its corridor doors are at (62.92, 120.93). The match is inferred from the double door between it and the shop's west bay at (35.0, 113.0).

| Key | Machine | Centre x, z (m) | Width × depth × height (m) |
|---|---|---|---|
| F1 | Sheet shear | 40.6, 114.6 | 3.2 × 1.8 × 1.5 |
| F2 | Press brake | 45.2, 114.5 | 3.2 × 1.6 × 2.6 |
| F3 | Plasma table | 49.4, 114.6 | 2.4 × 1.6 × 1.2 |
| W1, W2 | Two weld stations | 53.0, 114.3 and 56.4, 114.3 | 1.2 × 0.75 × 0.9 tables |
| F4 | Horizontal bandsaw | 32.2, 117.0 | 0.9 × 2.2 × 1.4 |
| F5 | Sandblast cabinet | 32.5, 120.9 | 1.3 × 1.1 × 1.9 |
| F6 | Tube bender | 34.8, 121.3 | 1.8 × 0.8 × 1.2 |

W1 and W2 are metalworking-station's two weld stations. With M06, M07, the drill and the bench, this gives the 6 stations that its spec reserves for room 2121. An assembly table, 2.4 × 1.2 × 0.9 m, with a finished frame stands at (55.2, 121.2), in view of the corridor glass.

The crane runs from x 37.5 to 58.8 and spans z 113.6 to 118.0. Its beam underside is 4.05 m above the floor and its hook never rises above 3.4 m. It travels at 0.33 m/s and lifts at 0.10 m/s. All are chosen. It moves only as part of a staffed lift that carries a plate from the shear to the brake: 45.2 − 40.6 = 4.6 m, so 4.6 / 0.33 = 13.9 s of travel. It never carries a load over a person. If anyone enters the 1.5 m wide strip under its path, the crane stops within 0.5 s. It continues 2.0 s after the strip is clear.

### Laboratories

Each row is one or two measured rooms. "Match" says how the use was assigned to that room.

| Rooms | Area (m²) | Bounds x, z (m) | Use | Match |
|---|---:|---|---|---|
| L2 structures | 561.6 | 30.7–62.9, 131.5–152.5 | Main structures lab | Inferred: raised roof |
| L2 hydraulics and concrete | 811.1 | 66.4–91.1, 113.2–158.5 | Main hydraulics lab, with concrete at the south-east end | Inferred: largest floor |
| L2 welding | 226.3 | 30.9–62.9, 122.3–131.4 | Welding and joining teaching lab | Inferred: beside fabrication |
| L2 materials | 218.0 | 66.3–85.4, 76.6–94.5 | Materials and manufacturing teaching lab | Inferred |
| L2 vehicles | 301.1 | 12.9–30.7, 113.1–131.9 | Vehicle cells | Inferred: published area is about 372 m², so support space is assumed next door |
| L2 manufacturing research | 199.5 | 39.2–58.3, 165.2–175.7 | Metal forming and joining research | Chosen |
| L2 fatigue | 158.2 | 25.6–38.9, 165.2–179.5 | Fatigue lab | Chosen |
| L2 laser | 123.7 | 12.9–21.7, 98.6–112.8 | Laser fabrication | Chosen |
| L2 fluids, two rooms | 97.6, 96.1 | 9.5–18.5, 152.9–165.1 and 9.4–18.6, 165.4–179.2 | Wind tunnel and thermal lab | Inferred: code notes wind-tunnel roofs here |
| L2 pavement, two rooms | 92.9, 92.7 | 114.5–121.9, 145.7–159.5 and 125.7–135.5, 149.7–159.5 | Pavement testing | Chosen |
| L2 receiving | 104.5 | 105.6–117.0, 113.4–124.7 | Loading and receiving, by door 2129D | Inferred |
| L3 robotics | 118.5 | 73.8–85.6, 94.9–105.8 | Construction robotics and scanning | Chosen |
| L3 computers | 99.0 | 85.8–97.0, 94.9–105.8 | 21 workstations | Chosen: count is published |
| L3 controls | 96.4 | 85.8–97.0, 85.5–94.7 | Instrumentation benches | Chosen |

That is 14 rows and 16 rooms. With the shop and the fabrication hall, 18 rooms are named.

Main equipment, with chosen sizes and places:

- **Structures.** Two steel test frames, 4.0 × 1.0 × 5.5 m, stand at (44.0, 146.5) and (53.0, 146.5) on a strong floor with anchor holes every 0.60 m. Each has one hydraulic jack above a 3.0 m beam. The pump, 2.0 × 1.2 × 1.4 m, is at (33.0, 150.5). A test presses the beam down 40 mm over 600 s, holds for 120 s and releases in 60 s, a cycle of 780 s.
- **Hydraulics.** Flume 1 is 12.0 × 1.1 × 1.5 m at (79.0, 125.0) and flume 2 is 10.0 × 0.9 × 1.4 m at (78.0, 128.5). Both have glass sides. Water is 0.30 m deep and moves at 0.40 m/s, so it takes 12.0 / 0.40 = 30 s to pass flume 1. A wave tank, 3.0 × 3.0 × 1.4 m, is at (87.5, 128.0).
- **Concrete.** A pan mixer, 1.6 × 1.4 × 1.5 m, is at (87.0, 150.0). A compression frame, 1.0 × 1.0 × 2.0 m, is at (84.0, 150.5). A rack of 100 mm test cylinders, 3.0 × 0.6 m, is at (79.0, 151.0).
- **Welding.** Six booths, each 1.8 × 1.8 × 2.0 m, have centres from x 40.0 to 51.0 at 2.2 m spacing on z 123.6. Amber curtains hang on the front. These are for class scenes and are not player stations.
- **Materials.** Three tensile testers, 0.9 × 0.8 × 2.1 m, are at x 72, 74 and 76 on z 90.2. Benches, 1.8 × 0.75 m, are at (69.0, 87.6), (70.2, 90.2) and (78.8, 90.2). A pull test lasts 180 s and ends with the sample parting. The sound is one dull crack.

The other ten rooms use the same families with the placement rule under Coverage.

### Glass and what can be seen

The measured drawings show no inner windows on these corridors. This glass is chosen, because the wishlist asks for visible labs.

Today `partitions()` draws each leaf into the room's fixed mesh: a solid box 2.267 m high, a dark strip that imitates a window, a kick plate, a handle and one full-height wall collider. It has no door-handling record and cannot open. Give both leaves of these nine door pairs one real pane, 0.50 × 0.80 m, with its bottom 1.05 m above the floor. It replaces the painted strip: (63.10, 105.40) shop, (62.92, 120.93) fabrication, (62.92, 126.38) welding, (62.92, 142.64) structures, (66.17, 93.18) materials, (66.17, 105.40) support lab, (66.36, 120.97), (66.36, 142.64) and (86.85, 113.02) hydraulics. That is 9 × 2 = 18 panes. Door positions, widths and colours do not change.

Add a `glazed` door mode to `partitions()` for these 18 leaves. It draws the leaf, and its collider, as four pieces around the pane, with a separate pane collider, so that a broken pane leaves a real opening. The leaves stay shut and fixed. Do not use `swingDoors` in `src/room-door.ts`: its leaves open by themselves for the player, and no lock service exists yet. Building-access-and-locks can convert them later.

Put one window in the wall between the hatch counter room and the shop, at x 56.57. It runs from z 108.9 to 111.9, so it is 3.0 m wide, and from 1.0 to 2.2 m above the floor. That wall is one solid record, so skip it in `grille()` and draw its four pieces and colliders. Remove the false back wall, false ceiling with its light strip, and false bench from `machineHatch`. Move its 45 bins to the counter room's south wall. Keep the frame, counter, two notice sheets, dark framed board, hanging sign, number 2121, glass, sight box, zone and the `r.wall` collider. Add a clipboard on the counter.

Glass is clear 6 mm tempered and passes a chosen 85% of light. Rooms seen through glass are the real rooms at the real distance, never a picture.

### Working day

Room 2121 follows its published hours on weekdays. University holidays come from game-clock: `clock.now()` and `clock.at(time)` return `closed`, `holidays`, `phase` and `minuteOfDay`. The shop is closed on Saturday, on Sunday and when `closed` is true, which covers holidays only.

| State | When | Lights | Machines | People |
|---|---|---:|---|---|
| Open | 8:45 to 16:15 outside breaks | 100% | All may run | 7 posts |
| Break | 10:00–10:20, 12:00–12:30, 15:00–15:20 | 100% | Only the seven that run by themselves | 1 post, at the hatch |
| Closing | 16:15:00 to 16:15:10 | 100% | Spindles slow and stop | Staff leave |
| Closed | all other times | 10%, one safety light | None. The hatch shutter is down | None |

The game bakes room light into one lightmap per floor and cannot dim one hall. Draw the raised halls' lamps as this item's own lights, leave them out of the bake, and dim those. Resident perception reads the baked map and does not notice the change.

Each start time is included and each end time is not. The 7 posts are chosen: four machinists, two fabricators and one shop lead at the counter.

A machine runs when `(s + offset) mod cycle < run`, where `s` is the number of seconds since local midnight. All values are chosen. The rule needs no saved state, so any arrival time shows the right moment.

| Machine | Cycle (s) | Run (s) | Offset (s) |
|---|---:|---:|---:|
| M01 | 420 | 330 | 0 |
| M02 | 900 | 780 | 120 |
| M03 | 780 | 600 | 300 |
| M04 | 660 | 480 | 60 |
| M05 | 360 | 240 | 200 |
| M06 | 300 | 150 | 30 |
| M07 | 330 | 180 | 90 |
| M08 | 330 | 180 | 200 |
| M09 | 390 | 180 | 310 |
| M10 | 240 | 60 | 0 |
| M11 | 180 | 60 | 40 |
| M12 | 1,200 | 900 | 500 |
| M13 | 2,700 | 2,400 | 900 |

At 14:00:00 all 13 run. At 14:10:00 seven run: M01, M02, M04, M05, M06, M08 and M13. At 10:05:00, in a break, six run: M01, M02, M04, M05, M12 and M13.

M06 to M11 also need an operator. Four machinists cover these six, so each takes the nearest one that is due, and any without an operator stays still. At 14:00:00 the normal staff can run 7 + 4 = 11. At 14:10:00 only M06 and M08 need an operator, so all seven run. An operator is within 0.8 m of the control before a spindle starts. The operator wears safety glasses, short or rolled sleeves and no gloves at a turning spindle.

This item draws all these people itself, as still or looping figures, from milestone 3. No resident owner fills posts today. The figures are not in `crowd.selected`, so nobody can talk to them, and they hold no memories.

Teaching labs use chosen sessions, Monday to Friday 9:30 to 11:20 and 13:30 to 16:20, on days when game-clock's `phase` is `classes`. The uw-course-timetable release is marked not ready and campus-room-registry holds no E3 rooms, so no real class can be matched to a room here yet. When both exist, a matched class replaces the chosen sessions. The largest groups are chosen: 6 students and 1 instructor in welding, 12 and 1 in materials, 6 and 1 in hydraulics, and 3 technicians in structures.

### Motion

- Spindles reach speed in 1.5 s and stop in 2.0 s. A chuck shows a steady blur above 5 turns a second. These are chosen.
- Table and head movements ease in and out and never exceed a chosen 0.25 m/s.
- Coolant runs only behind closed doors. It wets the inside of the window in streaks and clears over 20 s after the cycle.
- Each enclosed machine has a lamp: green while it runs, amber when it waits, and red on a fault. All are steady, so there is no flashing.
- Weld light comes from metalworking-station's arc rules, including its limit on flicker. The booths use the same light at a chosen 40% strength, and curtains tint it amber.
- Finished parts collect on the counter tray, one for each completed M01 cycle, up to 6. The oldest leaves first.

### Sound

Register sources with the audio system on the `effects` bus. Its distance rule is gain = r / max(r, d) × min(1, 4 × (1 − d / R)), with 0 at and beyond R.

- **Shop as heard from the hall.** One source is at the hatch, local (62.40, 109.585), 1.6 m above the floor, with r = 2 m and R = 24 m. The 24 m range comes from metalworking-station. Its level is 0.50 × (0.20 + 0.80 × running / 13) while the shop is open or on a break, and 0 when closed. With all 13 running this is 0.500. With seven running it is 0.50 × (0.20 + 0.80 × 7 / 13) = 0.315.
- **Inside the shop.** Each running machine has its own source, r = 2 m and R = 32 m, level 0.35. The nearest 6 play, and the hatch source fades to 0 over 1.0 s when the player is inside the shop. `setGain` itself ramps in only 20 ms, so the feature steps the level each update. Reverse this on the way out.
- **Laboratories.** Pump 0.20, flumes 0.18, mixer 0.35, all with r = 2 m and R = 18 m. They follow lab hours, except the flumes, which run 9:00 to 17:00 on weekdays.
- **Ventilation.** A quiet bed at 0.06 plays in laboratory hallways at all hours.

All levels are chosen. Every machine has a start, a steady loop of at least 12 s and a stop. The machine key sets where its loop starts. The audio system already counts room walls, and multiplies the level by 4^−strength: 1 for a wall, 0.75 for a solid door, 0.5 for glass and 0 for an opening. Add only the 18 panes and the counter window with `surface(owner, key, shape, material)`. Every change rebuilds its whole surface grid, so change a shape only when a pane breaks or is repaired. The machine that is heard is always one that is running.

### Routes

This item keeps these routes clear and signs them. It does not change their geometry.

1. **North door to the hallway.** Two ramps, 1.247 m wide, rise 0.7975 m each, for a total of 1.595 m. Their slopes are 0.7975 / 8.888 = 1:11.1 and 0.7975 / 9.013 = 1:11.3.
2. **Hallway to E2 and CPH.** Corridor 2128 is level from z 88.6 to 161.9, which is 73.3 m. E2 begins at (64.646, 161.988). CPH is reached through E2.
3. **Shop to the E5 bridge.** From the hatch the walk is (64.6, 109.6), (64.63, 111.50), (98.09, 111.50), (98.09, 108.49), (103.27, 108.49). Its length is 1.9 + 33.46 + 3.01 + 5.18 = 43.6 m. Stair 2131 then climbs 14.930 − 4.702 = 10.228 m to the bridge landing. The "E5 bridge" lift is beside it.
4. **To DC.** On level 2, the DC 1831 ramp at z 87.53 rises 0.751 m. Stair 2163 has a half landing at 7.811 m that opens to DC level 2. The north door faces DC at level 1.

Place no equipment, bin, queue or person's post within 0.60 m of these lines, in a doorway or on a ramp. Residents who watch through a door stand to one side of it.

### Signs

Campus-wayfinding-signs has no code yet. Milestone 6 draws five plain direction signs itself, from records that can be handed over later. The wording is chosen from the published routes:

- foot of the north ramp, (65.9, 63.4): "E2, CPH, Machine Shop, E5 bridge";
- top of the ramp, (66.1, 87.5): "DC" to the west and "E2, CPH, Machine Shop" ahead;
- corridor corner, (66.1, 112.9): "E5 bridge" to the east and "E2, CPH" ahead;
- stair 2131, (98.1, 110.3), hung in the hallway in front of its door and facing west: "E5 bridge, up";
- bridge landing: "E3 Machine Shop, down".

Laboratory doors carry a use name and hazard panel. They carry a number only when campus-room-registry holds that number for that door, or when existing code already does. Hazard panels show only hazards that are present, such as arc light, crane, laser or wet floor.

## States and edge cases

**Room loading.** A hall moves through `absent`, `preparing`, `ready` and `failed`. The game loads all four floors of E3 together. From outside, it loads them within 42 m of a door, draws them within 39 m and removes them beyond 55 m. Walls, ceilings, panes and colliders are built in that same step, with no loading state. Only the machine models, lamps and figures load later. Attach them when `ctx.rooms.rendered` reports a floor, after scanning `ctx.rooms.live` for floors already there. For outer glass, `registerOpening` calls `prepare()` within 74 m and needs the hall ready within 60 m. Its `visibleRooms` gives floor numbers, not halls, so this item chooses the halls itself. Until a hall is ready the pane shows the real empty room, never a picture.

**Failure.** If one machine model fails, draw a plain shape with the same size and collider, keep it still and silent, and report one warning. The room plan is a TypeScript module inside the game bundle, because room geometry cannot wait for a file. Catch every file error inside this item. An error thrown from `setup` stops every feature and the map, and one thrown from `update` stops this feature and those that need it. Try each failed file once more after 30 s and then only when the building is next loaded. A result that arrives after the building is removed is disposed and never attached.

**Restart.** One feature cannot be stopped alone. `walk.things.stop()` and `restart()` act on all of them. Stopping removes this item's sources, lights, posts, parts and openings, and leaves the plain rooms. Starting it again gives the same keys. Machine state comes from the clock, so a restart never replays a missed cycle or fills the tray twice.

**Clock changes.** After a jump in time, set lights, tray and machines to the new time in one step, with no burst of start or stop sounds.

**Power loss.** Lights and machines stop, spindles slow over 2.0 s and lamps go dark. Battery exit lights stay on. A cycle that was interrupted stays stopped until its next start time.

**Alarm.** On a fire or lockdown event, machines stop as for closing and staff figures are removed while out of the player's view. No power, fire alarm or lockdown service exists today. Until one does, only the test controls `power(on)` and `alarm(on)` start these two states.

**Player in the shop.** The room is closed to the public. A machinist figure stops its running hand machine within 1.0 s when the player is in the same room, within 2.0 m of the machine, with no wall between. It shows one caption line and has no conversation. This is the item's own test. The perception service treats every indoor barrier, glass included, as a solid wall, and it covers city residents only.

**Contact with machines.**

- Machines are fixed to the floor, and a person or pushed object stops against them. The damage model judges a hard impact for both body and part.
- Enclosed machines cannot be reached while closed. Opening or breaking the door stops the spindle within 0.5 s.
- At this item's open machines, M08 to M11 and F1 to F6, a person who enters the marked work zone stops the machine before contact. If contact with a moving part still happens, the part stops and the person takes one 12 DP dose, then no more until they leave the zone for 1.0 s. The dose is chosen, below the 20 DP of a punch.
- Metalworking-station decides contact at its own six stations.

**Damage.** Register parts with the damage model using owner `engineering-3` and keys made of level, room, object and part. Every part starts at 100. Bind each to its collider handle.

| Part | Kind | Profile | A 20 DP punch removes |
|---|---|---|---:|
| Door pane, counter window, machine window, flume glass | `glass`, with `removable: true` | `tempered` | 20 × 5 = 100, so it breaks |
| Machine screen and buttons | `fixture` | `plastic` | 20 |
| Guard, cabinet door | `fixture` | `metal` | 20 / 2 = 10 |
| Machine body, test frame, crane | `fixture` | `steel` | 20 / 4 = 5 |

Without `removable`, a broken pane still blocks. A misspelled profile is accepted as masonry with only a console warning, so the check script compares every profile with this table.

A machine stops when its screen or guard reaches 0. A broken machine window also stops it. A broken flume pane stops the pump, drains 0.30 m of water in 8 s and leaves a wet patch of at most 20 m² until 60 minutes later. That patch uses the ground-material slip rule if one is present. A broken door pane leaves an opening that passes sight, sound and small objects, but not a person. Glass pieces belong to breakage-and-debris.

Repairs are booked for 8:45 on the next open day and finish at 12:00. The damage model has no timetable, so this item drives each job from the game clock: `beginRepair` when the part is damaged, `advanceRepair` to `working` at 8:45, and `finishRepair` at 12:00. Each call carries `authorizedBy: 'engineering-3'` and the part's current revision, read again before every step. A part at 0 also needs `replacement: true` and `clear: true`; if a person is in the way, try again after they move. New damage cancels the job, so book a new one. If the clock jumps past 12:00, do the missing steps in order.

Until then the machine has a paper "Out of service" tag. Damage and repair jobs are saved by the damage model. This item saves nothing else. After a reload, a broken flume is already empty and dry around it.

**Weather and season.** Rain, heat and snow do not change the shop. The loading door stays shut.

**Quiet times.** Corridors stay open at night, on weekends and on holidays. The shop schedule never locks or opens one.

**Two rules for one outcome.** Shop hours decide whether machines run. Building access will decide whether a door opens. Metalworking-station decides whether a person may use a station. If power and hours disagree, no power wins.

## Interfaces

### Files

- `src/things/engineering-3/` holds the feature, room assembly, schedule, sound and parts.
- `tools/things/engineering-3/plan.mjs` makes the room plan, and `check.mjs` runs the checks. Blender sources sit beside them.
- `src/things/engineering-3/plan.ts` is the generated plan, imported directly by `src/eng-three.ts`.
- `public/assets/things/engineering-3/` holds models and textures.

### What it provides

- `rooms(level?)` returns each region's key, level, outline, area, class, use, how the use was matched, and its number if one is supported.
- `machines()` returns key, room, position, state (`off`, `starting`, `running`, `stopping`, `fault`) and the next change time.
- `shopState(time)` returns `open`, `break`, `closing` or `closed`.
- `posts(room, time)` returns work and watch positions, facing and role. This item's figures fill them until a resident owner exists.
- `openings()` returns the 18 panes, the counter window and the hatch.
- `subscribe(listener)` sends `roomReady`, `roomFailed`, `machineChanged`, `shopChanged` and `removed`.

No wishlist entry depends on this item. Neighbours can still use it: engineering-5 and engineering-science-tunnels-bridges (routes), landmark-acoustic-profiles and indoor-floor-maps (`rooms`), and campus-maker-spaces (`posts`, `shopState`).

### What it uses

| Item | Use | If it is missing |
|---|---|---|
| campus-building-registry | `local`, `entrances`, `levels` for E3, block 43250605 | Use the existing layout for the same block |
| campus-room-registry | Room numbers. Its current release has no E3 rooms | Show no number except those already in code |
| room-plates | `attachFloor(room, inventory, signal)` for plates | Keep the existing painted labels |
| academic-corridor-kit | `fit` and `mount` for hallway finishes and fixtures. It has a spec but no code | Keep the current hallway drawing |
| level-of-detail | `registerPart`, `changePart`, `registerOpening`, `visibleRooms`, `prepareViews` | It is built |
| game-clock | `now`, `at` | It is built |
| damage-model | `bindOwner`, `registerManifest`, `readPart`, `subscribe`, `beginRepair`, `advanceRepair`, `finishRepair` | It is built |
| teaching-lab-kit | Benches, hoods, sinks, eyewash, showers, hazard panels | See below |
| metalworking-station | `addMachine(owner, revision, record)` for six stations. It has a spec but no code | Draw this item's own still models at the same six places |
| audio-system | `register(owner, key, source)`, `surface(owner, key, shape, material)` | It is built |
| door-handling | Nothing yet. It has no record of these 18 fixed leaves | Use the `glazed` mode of `partitions()` |
| building-access-and-locks, campus-wayfinding-signs | Locks; direction signs. Specs only | Doors stay shut; draw five plain signs |
| computer-lab-kit | 21 workstations on level 3 | Use the existing `workstation` prop |
| building-elevators, campus-bulletin-boards-posters | Lifts and cork boards | Keep the current ones |

List only built items in the feature's `requires`: a missing required feature is a startup error, and `ctx.get` refuses any item that is not listed. Add each other item in the change that builds it.

**Teaching-lab-kit has no spec yet.** Until it exists, build the bench, sink, eyewash, safety shower and hazard panel in this item's own folder behind one adapter, `labParts`, which lists parts with sizes, mounts, water, gas and power ports, and breakable pieces. When the kit arrives, only that adapter changes.

**The hatch sound has one owner.** Metalworking-station plans to give the hatch machine sound before this room exists. Whichever is built second removes the temporary source in the same change, so this item's source alone remains.

### Existing code and tests

Change `src/eng-three.ts` to build the fixed parts of the halls from the plan module after `threeHalls(r)`, with the ceiling, `top` and headroom changes above. `engineeringThreeInterior(r)` has no feature context, so the running feature attaches through `ctx.rooms`. Change `machineHatch` in `src/eng-three-halls.ts`, `roofs()` in `src/eng-three-shell.ts`, and `partitions()` in `src/measured.ts`, whose new door mode must leave every other building unchanged. Add a `walk.e3QA` getter in `src/main.ts` beside `walk.clockQA`. The other files that name E3 stay as they are: `src/buildings.ts`, `src/interiors.ts`, `src/campus.ts`, `src/levels.ts`, `src/layout.ts`, `src/links.ts`, `tools/survey/sight.mjs`, `tools/survey/engineering.mjs`, `tools/eng-survey.mjs`, `tools/eng-three.mjs` and `tools/map.mjs`.

These six test files must still pass: `tests/eng-three.test.mjs`, which includes the 13.55 m roof at (50, 143), `tests/e3-returns.test.mjs`, which covers the ground outside, `tests/davis.test.mjs`, `tests/door-control.test.mjs`, `tests/eng-physics.test.mjs` and `tools/world/findings/e3-north-moving-glass/replay.test.mjs`. So must the browser check `tools/things/door-handling/check.mjs`, which calls `e3.mjs` beside it for the north door.

## Coverage

There is one E3, block 43250605, at about 64.96 m east and 237.33 m north of the origin at its north door. In game coordinates that door is (64.955, −237.334).

`plan.mjs` fills the free floor of each level on a 0.10 m grid, using the wall and door lists in `assembly.json`. A trial of this method gives these regions larger than 8 m²:

| Level | Regions over 8 m² |
|---|---:|
| 1 | 12 |
| 2 | 120 |
| 3 | 52 |
| 4 | 20 |
| Total | 204 |

A second, simpler fill gave 10, 121, 52 and 20, because small gaps at doors and slanted walls can join or split rooms. Milestone 1 therefore saves its region list, and every "204" in this spec then means the length of that list.

Every one of the 204 gets a class. The 18 named rooms come from the tables above. For the rest:

- a region on a link route, or with doors to three or more other regions, is a corridor or lobby;
- a region that holds a stair or lift keeps its existing contents;
- on level 2, a region of 20 m² or more is a support laboratory or store, and a smaller one is a preparation room, store or office;
- the north offices on levels 3 and 4 keep the desks and shelves that `northHall` already places;
- in the rest of levels 1, 3 and 4, a region of 40 m² or more is a laboratory or shared work room, and a smaller one is an office or meeting room;
- washrooms follow the accessibility page: one on level 1 north, three on level 2, one on level 3 north and one on level 4. Their exact regions are inferred.

A sub-room with a wide opening counts as part of the larger region. The counter room joins the corridor through the hatch, but is dressed as part of 2121.

Support rooms draw from six chosen layouts: electronics bench, sample preparation, tool store, chemical store, instrument room and dry bench, in the ratio 3:2:2:1:2:2. Pick by region key, never repeat a layout in rooms that share a wall, and keep 0.90 m of clear walking width.

The totals are 13 shop machines, 6 fabrication machines, 6 metalworking stations of which 2 are among the 13, 18 door panes, 1 counter window and 5 signs.

The outside of E3 keeps its measured skin. Where the existing `facadeOpenings` glass belongs to a dressed level 2 hall, `registerOpening` connects it to that hall, so the lit room can be seen from outside.

## Art direction

**Silhouette.** Enclosed machines are large, plain boxes with one big window and a control on an arm. Hand machines are open and thin, with visible columns, wheels and tables. The two should be easy to tell apart from 15 m.

**Materials.** Use painted and bare steel, cast iron, aluminium, rubber, clear and amber plastic, tempered glass, sealed concrete and galvanised duct from material-library. Keep each on its own part so it can break correctly. Chosen paints: warm white `#d9d8d0` for enclosures, grey-green `#797f74` for hand machines to match metalworking-station, crane yellow `#c99a1d`, and the hallway's existing blue `#546d8e` for doors.

**Wear.** Put bright metal on handles, vise jaws and table edges, dark oil under the lathe and mills, chips within 0.6 m of hand machines, water marks below the waterjet and pale dust near concrete. Wear covers at most 12% of painted surfaces, chosen for a shop that is cleaned daily.

**Lived-in detail.** Include labelled drawers, a foam tool board with two empty outlines, a drawing on a clipboard, ear muffs, a coat, a mug and a cart of cut blanks. Finished parts take the shapes in the shop gallery.

**Text.** Use invented machine names such as "VM-4" and real units on dials, with no makers' names, logos or real people's names. Hatch papers are readable at 1.2 m.

**Light.** High-bay lamps hang in rows at 4.6 m in the shop and 8.0 m in the structures lab, at a chosen 4,000 K. Task lamps are 3,500 K. Daylight enters only by existing outer glass.

**Reference.** Render the painted machines beside the compact sedan, for paint and metal, and the brick house window bay, for glass, from the reference set. If approval is still waiting, label the comparison as a candidate.

**Distance.** Panes, chips, knobs and labels may be simplified only below one pixel. The outline, moving parts, lamps and people never disappear while the room is visible.

**Budgets.** These are chosen limits and nothing has been measured.

| Space | Arithmetic | Triangles |
|---|---|---:|
| Machine shop | 5 CNC × 9,000 + waterjet 8,000 + EDM 7,000 + 2 mills × 7,000 + radial drill 7,000 + tapping arm 3,000 = 84,000, furnishings 14,000, chips and coolant 2,000 | 100,000 |
| Fabrication hall | Shear 5,000 + brake 6,000 + plasma 5,000 + saw 4,000 + cabinet 3,000 + bender 3,000 + crane 6,000 | 32,000 |
| Structures lab | 2 frames × 5,000 + crane 5,000 + pump 3,000 + beams 2,000 + racks 10,000 | 30,000 |
| Hydraulics and concrete | 2 flumes × 6,000 + tank 3,000 + concrete set 15,000 + pipes 10,000 | 40,000 |
| Any other room | | 30,000 |

The worst view has two halls: 100,000 + 40,000 = 140,000. The limit is 150,000 added triangles. Metalworking-station counts its own models.

Draw calls in the shop are 6 material batches + 11 moving machines + 2 glass + 2 particle batches = 21. A second hall adds 6 + 4 + 1 = 11. The total is 32 and the limit is 40.

Textures use KTX2 with UASTC, at one byte per pixel. One 2,048² atlas has colour, normal and surface maps, each 4 MiB, or 5.33 MiB with mips, so three take 16.0 MiB. One 1,024² sign atlas adds 1.33 MiB. The total is 17.33 MiB and the limit is 20 MiB. The machine atlas is a 4 × 4 grid of 512-pixel cells: 11 machines, 4 lab families and 1 for small tools make 16.

## Milestones

```json
[
  {"title":"Room plan, hall ceilings and test controls","goal":"Build the plan of all 204 floor regions with a class and evidence label for each, raise the five hall ceilings, and provide the check script and test controls."},
  {"title":"Machine shop and the real room behind the hatch","goal":"Place the 13 shop machines, the counter room and the inner window, and add glass to the shop doors so the working floor is visible from the hallway."},
  {"title":"Working day, motion and machining noise","goal":"Run the shop through its published hours and breaks, with timed machine cycles, staff posts and sound that comes only from machines that are running."},
  {"title":"Fabrication hall and welding lab","goal":"Add the fabrication machines, moving crane, two weld stations, six teaching booths and their door glass, with safe crane and work zone behaviour."},
  {"title":"Structures, hydraulics, concrete and materials labs","goal":"Fit the large teaching labs with test frames, flumes, concrete equipment and testers that work during class time and can be seen through their doors."},
  {"title":"Signed routes to E2, CPH, DC and the E5 bridge","goal":"Add the five direction records, supported room plates and hazard panels, and prove that every link route past the shop stays clear."},
  {"title":"Breakable parts, faults and repair","goal":"Connect glass, screens, guards, machines and flumes to the damage model, with stopped machines, drained water, tags and next-day repair."},
  {"title":"All rooms, outside views, distance detail and budgets","goal":"Finish all 204 regions on four floors, connect lit halls to the outer glass, and meet the matching-detail, memory and frame-time limits."}
]
```

## Acceptance checks

None of these checks has been run. They were worked out from code and map data.

**Test controls.** Milestone 1 delivers `node tools/things/engineering-3/check.mjs --through N --out DIR` and a localhost-only `walk.e3QA`. The control has `ready(room)`, `rooms()`, `occupants(list)`, `failAsset(key)`, `release(key)` and `detail('full'|'auto')`. Milestone 2 adds `machines()`. Milestone 3 adds `sound()`, `posts()`, `power(on)` and `alarm(on)`. Milestone 4 adds `lift(start)`. Milestone 5 adds `session(room, start, end)`. Milestone 7 adds `hit(part, dose)`. None exists today. Unknown keys throw an error. Later milestones extend the checks and do not replace them. "Baseline build" means one whose feature list and room code leave this item out.

**Common setup.** Use Ralph, Chrome, empty storage, 1,280 × 720, scale 1 and `?qa`. Unless stated, set the capture case's `when` to `2026-11-17T14:00:00-05:00`, a Tuesday, `sky` to `Clear`, `seed` to 303 and `level` to `'2'`. Its `wait` list needs `game`, `fonts`, `terrain` and `pose`, plus `engineering-3/ready`, which this item adds with `registerCapture`. Put figures in the listed posts with `occupants` and hide all others. The harness accepts only whole minutes, so set later times with `walk.clockQA.pin(milliseconds, 'Clear')`, and pin again after a reload.

A player pose is [east, south, yaw, pitch] on the stated level. A fixed camera also has a height and uses a 56° vertical view. Yaw 0 faces north, positive yaw turns left and positive pitch looks down. For a fixed camera, put the player body 1 m behind it on the same floor, or at the same place and hidden if that is a wall.

1. **Milestone 1, plan.** Run the check with no browser. Its region counts equal the saved list, near 12 + 120 + 52 + 20 = 204, and each region has one class and one evidence label. The shop is 508.0 m² and the fabrication hall is 206.5 m², each within 0.5 m². The 18 named rooms are all present. No door number appears that is not in the room registry or existing code.
2. **Milestone 1, player view and wide view.** On level 2, use player pose [80.415, −206.394, −2.679, 0], looking down the long hallway. The hallway matches a capture made before the change. Then use a fixed camera at [78.500, 7.902, −190.461] with angles [1.600, 0.144] in the shop. The ceiling is 4.90 m above the floor within 0.02 m, there is no gap at the walls, and no hall ceiling shows above the roof from outside. In the structures lab, a script finds nothing between the floor and 8.40 m at (50, 143), and `tests/eng-three.test.mjs` still finds the roof there at 13.55 m.
3. **Milestone 1, edge.** Make every file of this item fail and load the building from outside. All other features start, the raised halls and their walls are complete, and one warning is reported for each file. The hatch keeps its painted backdrop until milestone 2. Run the six test files and the door check listed under Interfaces. All pass.
4. **Milestone 2, player view through the doors.** On level 2, use player pose [85.971, −194.526, 2.003, 0.030]. This is 1.2 m from the closed blue doors, opposite the northern pane. The toolroom lathe, the compact mill and the radial drill can be seen through the glass. A node script drew lines to all three; each passed through a pane and met no measured wall. The view changes correctly when the player steps 0.3 m left and right.
5. **Milestone 2, hatch view.** Use player pose [89.137, −191.094, 2.034, 0.060]. The counter room has real depth, and its rear window shows the drill and bench. The old false wall is gone. The hanging sign, 2121 and the notices remain. All 45 bins are on the south wall.
6. **Milestone 2, wide view.** Use the shop camera of check 2. `machines()` lists 13 keys at the table's positions within 0.02 m. M01, M03 and M10 are in clear line from the camera. No machine enters a wall, another machine or the 0.9 m doorway zones. A second camera at [58.686, 7.102, −187.164] with angles [1.809, 0.141] shows the waterjet and wire EDM in the west wing.
7. **Milestone 2, edge.** Fail the M03 model. A still, plain shape of 3.4 × 2.6 × 2.8 m takes its place, the player collides with it, and one warning is reported. Move more than 55 m from every E3 door so the building is removed, release the late file and return. No duplicate exists.
8. **Milestone 3, player view at work.** Use the pose of check 4 with a machinist held at each of M06 to M11. At 14:00:00, `machines()` reports 13 running. At 14:10:00 it reports M01, M02, M04, M05, M06, M08 and M13, which is 7. With the normal four machinists, no hand machine runs without an operator within 0.8 m.
9. **Milestone 3, day in the wide view.** Use the shop camera of check 2 and set times directly. At 8:44:59 the shop is closed and at 8:45:00 it is open. At 10:05:00, M01, M02, M04, M05, M12 and M13 run, which is 6, and one person is at the hatch. At 16:15:00 closing begins, and at 16:15:10 there are 0 machines running and lights are at 10%. On Saturday 21 November at 14:00:00 none run.
10. **Milestone 3, sound.** Put the listener on level 2 at [90.736, −185.653], which is 6.0 m from the hatch source, with the six operators of check 8. Before walls are counted, the distance gain is 2 / 6 = 0.333 and the source level at 14:00:00 is 0.500, so the product is 0.167 within 0.005. At 14:10:00 it is 0.315 × 0.333 = 0.105 within 0.005. With the normal four machinists at 14:00:00, 11 run and the source level is 0.50 × (0.20 + 0.80 × 11 / 13) = 0.438 within 0.005. Move to [98.962, −169.174], 24.1 m away, and it is 0. Listen from the first place for 60 s. No click, sudden jump or obvious repeat is heard.
11. **Milestone 3, edge.** Turn power off at 14:00:00 with `power(false)`, the only source of a power cut today. All spindles have stopped by 14:00:02, the hatch level is 0 and lamps are dark. Then pin the time to 13:00:00 and back to 14:00:00 with power on. No burst of start sounds plays and the tray never holds more than 6 parts.
12. **Milestone 4, player view.** On level 2, use player pose [92.992, −180.059, 2.036, 0.030]. The assembly table and finished frame can be seen through the closed doors. Then use [95.248, −175.541, 1.940, 0.030]. Welding booths are visible down the lab, and light from an active booth is amber through its curtain.
13. **Milestone 4, wide view.** Put a fixed camera at [86.096, 7.902, −180.841] with angles [1.670, 0.300]. The shear, press brake, plasma table and both weld tables are visible. Start a lift. The hook carries one plate 4.6 m in 13.9 s, plus at most 1.0 s for easing, and never rises above 3.4 m.
14. **Milestone 4, edge.** Start another lift. When the hook has moved 2.0 m, put a test person in the marked strip 2.0 m ahead. The crane stops within 0.5 s, and nobody is hit. When the person leaves, it waits 2.0 s and continues. During welding, no 32 × 32 pixel area has more than three opposing light changes of 10% in any second.
15. **Milestone 5, player views.** Use three poses on level 2. [102.577, −160.858, 2.301, 0.030] shows both test frames. [93.829, −180.711, −1.405, 0.030] shows flume 1 and moving water. [81.246, −205.490, −0.809, 0.030] shows the tensile testers. All doors are closed. The line test of check 4 passed for each.
16. **Milestone 5, wide views.** Use a fixed camera at [104.459, 9.202, −151.895] with angles [1.654, 0.136] in the structures lab. Both 5.5 m frames stand below the 8.40 m ceiling. Use another at [116.960, 7.902, −189.990] with angles [2.305, 0.117] in the hydraulics lab. A float dropped at the start of flume 1 takes 30 s, within 1 s, to travel 12.0 m.
17. **Milestone 5, edge.** Pin 12:30:00. Class posts are empty and the testers are still, but the flumes run. At 17:00:00 the flumes stop. Then add a one-off class with `session` at 18:00:00, and the materials lab fills with at most 12 students and 1 instructor.
18. **Milestone 6, player route.** Start at the foot of the north ramp, level 1, with pose [67.078, −233.043, −2.714, 0]. Hold forward and steer through route 1, then route 2 to E2. Repeat for route 3 from the hatch. The player never needs to jump or squeeze past anything. The second walk reaches the bridge landing at height 14.930 m, 10.228 m above the hallway. From [115.942, −207.700, −1.108, 0] on the landing, the way toward E5 is clear.
19. **Milestone 6, signs and wide view.** Each of the five signs is upright, faces people arriving and is readable from 6 m. A fixed camera at [113.613, 6.702, −201.173] with angles [−1.108, 0] shows the turn toward stair 2131 and its sign. The DC link at (75.157, −208.799) also has a clear walking path 1.2 m wide.
20. **Milestone 6, edge.** Put 20 test people in the hallway between z 100 and z 120 with 6 watching through doors. No watcher stands in a doorway, and a wheelchair-width path of 0.90 m remains. Load a build that leaves out room-plates. Old labels appear once each.
21. **Milestone 7, player view.** From check 4's pose, `hit` one shop door pane with 20 DP. The loss is 20 × 5 = 100, it breaks, and the shop is louder at that place than before. A 20 mm test ball sent along the camera line passes the opening, and the player cannot. The other 17 panes do not change.
22. **Milestone 7, wide view.** Use check 2's shop camera. A 20 DP hit on M03's screen leaves 80 and it keeps running. Five hits in total bring it to 0, and it stops within 2.0 s with a red lamp. A 20 DP hit on a steel body removes 5.
23. **Milestone 7, edge.** Break one flume 1 pane. The water falls 0.30 m in 8 s, the wet area is no more than 20 m² and the pump stops. Save and reload. The damage remains and the water does not spill again. Pin Wednesday 18 November 2026 at 8:45:00, and `readPart` gives the job's phase as `working`. Pin 12:00:00, and it is `finished` with the part at 100. Repeat with a person against the pane: the job waits until they move.
24. **Milestone 8, coverage and player view.** The report lists 204 dressed regions and 0 empty ones on four floors. Neighbouring support rooms never share a layout, and each has a 0.90 m clear path. On level 2, use pose [89.137, −191.094, 2.034, 0.060] at 02:00:00. The shutter is down, the shop is dark apart from a safety light, and no machine sound plays.
25. **Milestone 8, outside wide view.** Use a fixed camera at [171.536, 10.702, −215.000] with angles [2.034, 0.121] at 16:00:00 on the same day, while the shop and the teaching labs are lit. The loading side of E3 is visible with its roof and overhang unchanged. Glass that belongs to a lit hall shows that room with real depth, and other glass is unchanged. If something blocks this view, move the camera along its line of sight and record the new pose.
26. **Milestone 8, matching detail.** At the poses of checks 4, 5, 13 and 16, freeze the scene and capture `detail('full')` and `detail('auto')` in the same moment. No pixel may differ by more than 8 of 255 in any colour channel, and at most 0.1% of pixels may differ by more than 3. Repeat while walking from 24 m to 2 m from the shop doors. No object appears, disappears or changes shape.
27. **Milestone 8, performance.** Use check 2's shop camera and then check 4's player pose, with the six operators of check 8, so that all 13 machines run at the start. In each view, record 30 s after a 10 s warm-up, outside the capture harness, three times. Compare with the baseline build, measured first, including its slowest frame while E3 loads. No such figure exists today. This item adds at most 150,000 triangles, 40 draw calls, 20 MiB of textures and 1.5 ms to the 95th percentile frame time. The time limit is chosen, at 9% of a 16.7 ms frame. Attaching a hall's models adds no frame over 50 ms, also chosen.
28. **Milestone 8, edge.** Load and remove the building ten times by walking in and then more than 55 m away. During the third and seventh loads, call `walk.things.stop()` and then `restart()`. Counts of sources, lights, textures, parts and openings return to their first values. After the last entry, there are 13 machines and 1 hatch source.

## Out of scope

- Using hand machines: metalworking-station. Recipes and stock: crafting-system and crafting-materials.
- E5 and the student machine shop: engineering-5. The bridge and tunnels: engineering-science-tunnels-bridges.
- Rooms in E2, CPH and DC: engineering-2, carl-pollock-hall and davis-centre.
- Shop bookings and student access: campus-maker-spaces. Locks and building hours: building-access-and-locks and building-access-hours.
- Lab furniture for other buildings: teaching-lab-kit.
- Door swing: door-handling. Lifts: building-elevators. Cork boards: campus-bulletin-boards-posters.
- Plate and sign rules: room-plates and campus-wayfinding-signs.
- Breaking walls, floors and roof: building-destruction-layers. Debris: breakage-and-debris.
- Resident identity, travel and conversation: resident-model and daily-routine-planner.
- The courts outside: engineering-courtyards.
