# Physics building and rooftop observatory

## Summary

Physics keeps its surveyed shell, rooms, stairs and links, and the doors facing the rear of Porter become a clear main entrance. The four lecture rooms use the shared seating and teaching parts. Four closed rooms open as teaching laboratories, each with one instrument that really measures something. The links to Engineering 2 and EIT carry people without a seam or a jump. A player can climb from the lobby to the roof deck and dome, open the shutter, turn the twelve-inch telescope to what is truly above Waterloo and look through it. The later open house item supplies the crowd and talk.

## References

Undated pages were read on 24 December 2026. No footage was used.

- [Physics accessibility guide](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/physics-phy). Doors facing the rear of Dana Porter Library, parking lot B1 and Engineering 2, an east lift for floors 1 to 3, a north lift for floor 4, the Engineering 2 link on floor 3 and the EIT link on several floors.
- [Gustav Bakos Observatory, astrophysics centre](https://uwaterloo.ca/astrophysics-centre/gustav-bakos-observatory) and [the department's outreach page](https://uwaterloo.ca/physics-astronomy/community-outreach/gustav-bakos-observatory). A 12-inch telescope on the roof since 1967, once used for binary stars and now for outreach. Tours fall on the first Wednesday, at 8 pm from January to April and 9 pm from May to August. A 30 minute talk in PHY 150 goes ahead in bad weather.
- [Observatory tour, 5 July 2023](https://uwaterloo.ca/physics-astronomy/events/gustav-bakos-observatory-tour-5). Talk at 9:00 pm in PHY 150, viewing at 9:30 pm, telescope access from the third floor.
- [March break tour, 16 March 2023](https://uwaterloo.ca/physics-astronomy/events/gustav-bakos-observatory-march-break-tour). PHY 308, a filtered telescope for the Sun, and the entrance near RCH named as closest to the observatory.
- [Kitchener Rotary visit, 24 February 2025](https://kitchenerrotary.ca/event/club-meeting---gustav-bakos-observatory-tour). Group capped at 25, observatory not wheelchair accessible.
- [Blast from the Past, July 2023](https://uwaterloo.ca/physics-astronomy/news/blast-past). PHY 145 is the largest hall. The foyer and study rooms are renovated.
- [Department course offerings](https://uwaterloo.ca/physics-astronomy/undergraduate-students/undergraduate-phys-course-offerings). Laboratory courses PHYS 260A/B, 360A/B, 391L and 460A/B, without rooms.
- [Laboratory staff list](https://uwaterloo.ca/physics-astronomy/contact-group/lab-instructors-demonstrators-and-technicians). Laboratory instructors in PHY 202 and 204, demonstration coordinator in PHY 206.
- [Computing planetary positions, Paul Schlyter](https://stjarnhimlen.se/comp/ppcomp.html). Planet elements, apparent diameters and ring tilt, accurate to about one arcminute.
- [Albireo](https://en.wikipedia.org/wiki/Albireo). Position, colours, magnitudes 3.21 and 5.11 and 35 arcsecond separation.

The building itself comes from [the plan](../../src/eng-physics-plan.ts), [the shell](../../src/eng-physics-shell.ts), [PHY 313](../../src/eng-physics-flat.ts) and [the observatory](../../src/eng-observatory.ts). [REFERENCES.md](../../REFERENCES.md) records the surveys. Sources disagree about the opening year, so no plaque states one.

## Player experience

You come round the back of Porter and see brick piers with a wide pair of glass doors filling one bay. The doors slide apart on a bright lobby, and a plate tells you where you are.

Upstairs, a green trace crawls across an oscilloscope. You turn a knob and the wave tightens. In another room a pendulum swings, and a stopwatch lets you check gravity yourself.

At the top of the last stair a small navy sign says Observatory. You step onto a small grey deck with a cedar rail, the wind arrives and the campus opens up, with Porter over everything to the southwest. Climb the timber steps, duck through the dome door and the light turns red. The slit travels round with a strip of real sky. You bend to the eyepiece and Saturn is there, tiny, tilted and sharp for a moment before the air smears it.

The view depends on the actual sky. If Saturn is too low, the controller says so. If it rains, the shutter closes and drops tick on the metal.

A bad version has a dome that points one way outside and another inside, a telescope looking through solid metal, a laboratory that is a painted door, or a way up that needs a map marker.

## Behaviour and numbers

Distances are metres, angles are degrees unless marked, and times are seconds of simulation time. World positions are metres east and south. Local positions are the existing Physics plan's x and z. Existing values come from the repository. Every other value without a source is chosen. Bearings run clockwise from north.

### What stays

Keep the plan's outlines, floor stops, stair runs, canopy piers, museum passage and roof heights. The base is 3.435 and the main floors stand at 3.46, 7.28, 11.10 and 14.944. The main roof is at 15.032, the raised roof at 18.156 and the dome floor at 18.313. Existing tests keep passing, except the parts named under Interfaces. New work goes in `src/things/physics-building/`, called by the `eng-physics-*.ts` files.

### Entrances

The accessibility guide names doors without coordinates, so this mapping is inferred. N ends the door's existing registry ID, `campus-building-registry/entrances/entry-43250631-N`.

|Entrance ID|N|Local position|World position|Existing width|Faces|
|---|---|---|---|---|---|
|`porter`|0|−49.631, 203.21|27.857, −55.859|3.267|Rear of Porter, main entrance|
|`east`|1|−16.78, 153.22|34.921, −115.258|1.552|East court|
|`lot-b1`|2|−84.51, 201.73|−4.010, −41.604|1.024|Biology 1 and lot B1|
|`e2`|3|−7.255, 188.61|59.250, −87.849|1.024|Engineering 2|
|`rch`|4|−16.78, 222.968|66.074, −52.854|1.555|RCH, nearest the observatory|

The registry's `Entrance` type has no main-entrance field, so this item keeps this table itself, with `main` set on `porter` only. Navigation requests for "Physics" pass the `porter` entry. Requests for the observatory pass the dome door and let navigation choose the entrance.

The `porter` pair already slides under door-handling. Keep that operator unchanged. Each leaf travels 3.267 × 0.51 = 1.666 m, which clears the whole opening. It opens in 0.8 s and closes in 1.2 s. It starts to open when a body moving toward the doorway is within 2.0 m, and holds for 2.0 s after the last body leaves the strip 0.42 m either side of the door line. A body within 0.05 m of a closing leaf makes it stop and reopen. exterior-door-family is not used, because its widest sensor door is 2.0 m.

The existing canopy, posts and lock notice stay. At night the lobby lights the paving.

Closing hours belong to building-access-hours, a spec and not yet code. Until it exists all five doors are unlocked. Physics then supplies the IDs and obeys its `state(portal, instant)`. A closed door always lets a person leave.

### Plates and corridor fittings

Today `r.label` draws names for six rooms, namely 145 twice, 150, 151, 153, 216 and 313 twice. Room 235 has none. room-plates holds reviewed Physics sheets for floors 1 to 4 in `public/assets/things/room-plates/sites.json`, with 18, 9, 13 and 3 faces, but plates only for rooms 150 and 313. They load only on loopback with `?qa`, because the campus-room-registry release is still `revision: null`.

Milestone 1 adds schedule rows for rooms 145, 151, 153, 216 and 235 to that file. It also needs one new hook from room-plates, a list `reviewed: ["PHY"]` that loads the Physics sheets without the campus-wide release. Without that hook the old labels stay in play and the plates remain a QA view. The old label stays until its plate is ready. The existing `replace` stamps then remove it in the same frame, so no doorway shows both or neither. Give room 235 a plain `r.label` meanwhile. Keep the navy Observatory sign over the roof exit.

Room 216 reads Waterloo Centre for Astrophysics and room 308 Physics Tutorial Centre. Rooms 202 and 204 are laboratory instructor offices and room 206 is the demonstration coordinator. Never number a room whose number is unsourced. The four laboratories show only their names, as plain labels.

Place nine fittings, with a glazed display case, a hose cabinet and a cork board on each of floors 1 to 3. academic-corridor-kit is not yet code, so build them as plain fittings here and hand them to the kit's `fit` and `mount` when it is ready. Positions are inferred from clear wall. The corridor's west wall is near x −30.0 and its east wall near x −27.2. Use the first span clear of doors and other fittings.

|Floor|Case, west wall z|Hose cabinet, east wall z|Cork board, west wall z|
|---|---|---|---|
|1|125.9–129.3, 144.2–147.6|154.8–157.3, 184.6–188.0|162.6–166.0, 195.6–198.5|
|2|129.6–133.0, 144.2–147.6|184.6–188.0, 225.8–228.4|158.9–162.3, 214.0–217.4|
|3|139.0–144.9, 129.2–133.9|175.8–178.5, 200.7–203.0|161.7–166.3, 189.8–193.0|

If neither span is clear, omit that fitting and log one report. The poster board near local (−27.383, 203.331) belongs to the campus bulletin board item. The three cases hold a prism spectrometer, a set of coupled pendulums and a sectioned vacuum tube.

### Lecture rooms

|Room|Floor|Seats|Source of furniture|
|---|---|---|---|
|PHY 145|1|109|lecture-hall-kit, raked and curved|
|PHY 150|1|63|lecture-hall-kit, five risers|
|PHY 235|2|48|Existing `physicsActive`, which classroom-kit will keep|
|PHY 313|3|80|Existing `physics313`, extended here|

The total is 109 + 63 + 48 + 80 = 300 seats, with the present 11 displays. Neither kit is built yet. Milestone 2 writes the `describeHall` input for 145 and 150 from the radii, rises, aisles and screen positions in `eng-physics-teach.ts`, and gives every existing seat a stable ID. While the kit is absent the present furniture stays. When it is ready, `openHall` draws the seats and returns the support surfaces. Load the new hall fully, then remove the old furniture in one frame, so a room never has two owners. Seated people carry over by seat ID.

PHY 313 keeps its four-tile coloured acoustic wall, coffers and three table groups per row. It has 7 × 3 − 1 = 20 table groups of 4 seats. This item registers the table groups, 80 chairs, one desk and one roll screen as 20 + 80 + 1 + 1 = 102 damageable parts.

Classes come from uw-course-timetable once it has an installed term. For viewing nights PHY 150 exposes a speaker position at the lectern and its 63 seats.

### Teaching laboratories

These rooms are closed partitions with closed doors today. Furnish them and open one public corridor door each, about 0.83 m wide with a glass vision panel of 0.15 by 0.70 m. The second doors of Modern Physics at z 131.48 and Advanced at z 172.5 open from inside only. Keep the doorless opening between Electronics and Intermediate, at z 129.4 and x −26.22 to −25.38. Close the opening from Modern Physics into the preparation room, near x −22.0, with a locked door.

The east laboratory windows are opaque from outside today. Extend the `through` test in `eng-physics-shell.ts` to give these four rooms real glass. Each window has a roller blind, open by default and worked with Interact.

No source gives laboratory room numbers, so names are matched to rooms by size.

|Laboratory|Courses|Floor and z range|Public door z|Benches|Places|
|---|---|---|---|---|---|
|Electronics|PHYS 391L|2, 122.2 to 129.29|128.65|4|16|
|Intermediate Physics|PHYS 260A/B|2, 129.44 to 139.3|130.08|6|24|
|Modern Physics|PHYS 360A/B|3, 122.2 to 132.05|124.18|6|12|
|Advanced|PHYS 460A/B|3, 162.6 to 174.3|164.55|4|8|

That is 20 benches and 60 places. The rooms run from x −26.7 to about −17.0 on floor 2 and −17.3 on floor 3.

- Electronics benches are 2.7 by 0.9 m, centred at x −23.9 and −19.6 and z 124.3 and 126.8.
- Intermediate benches are the same size at the same x, at z 131.9, 134.4 and 136.9.
- Modern Physics benches are the same size at x −23.9 and −19.75, at z 124.6, 127.1 and 129.6. People work on the south side only, leaving the back for equipment.
- Advanced uses optical tables of 2.4 by 1.2 m at x −24.0 and −19.9, at z 166.0 and 170.9.

On floor 2 the west aisle is 1.45 m, the middle aisle 4.3 − 2.7 = 1.60 m and the east aisle 1.25 m. Rows are 2.5 − 0.9 = 1.60 m apart. A finished wall face 0.10 m inside those lines still leaves 1.15 m.

Worktops stand at 0.91 m, with one stool for each 1.35 m of bench side in use and two at each optical table. One place in each laboratory is height-adjustable, at 0.76 m. Every room has a white board on its short wall, an instructor's bench, a sink, coat hooks by the door, an emergency power button and an extinguisher from fire-extinguisher-use.

Each bench carries its laboratory's apparatus. One bench per room is a full working station for the player. The others show a still reading until a session puts students there. Interact takes or leaves a station, left and right choose a control, and up and down change it. Values appear on the instrument itself.

**Oscilloscope and generator.** Frequency runs from 100 Hz to 10 kHz in 1, 2, 5 steps. The screen has 10 divisions. The number of cycles shown is frequency × time per division × 10. At 0.2 ms, 1 kHz shows 2 cycles, 100 Hz shows 0.2 and 10 kHz shows 20. The time control offers 0.02, 0.05, 0.1, 0.2, 0.5, 1 and 2 ms.

**Pendulum.** The bob hangs 0.994 m from its pivot, adjustable from 0.25 to 1.00 m. The period is 2π√(L / 9.805), which is 2.0005 s at 0.994 m, 1.003 s at 0.25 m and 2.007 s at 1.00 m. The release angle is limited to 8 degrees, where this formula is low by about 0.12 percent. A bench stopwatch starts and stops with Interact and reads to 0.01 s.

**Radiation counter.** A sealed teaching source sits on a rail. The mean count rate is 40 × (5 / r)² counts per second for r in centimetres from 5 to 50. This gives 40 at 5 cm, 10 at 10 cm and 0.4 at 50 cm. A seeded Poisson process makes each click. The rates are chosen.

**Laser diffraction.** A 650 nm laser passes a grating with 300 lines per millimetre. The first bright spot is at asin(0.00065 × 300) = 11.24 degrees. The screen slides from 0.5 to 1.5 m away, which puts the spot 0.099 to 0.298 m from centre. The beam stays below 1.1 m, inside a low black screen along the table edge.

Sessions follow the course timetable. Today it has no installed term and its course rows carry no rooms, so a course reaches a laboratory only through the table above. The fallback is one weekday session from 14:30 to 17:20 in each laboratory, matching the PHYS 260A rows for fall 2026. Students shown never exceed the places, even for a section of 36. The rooms are unlocked with the building. Equipment left running switches itself off 120 s after the last person leaves.

Build plain benches from `furniture.ts` here. When teaching-lab-kit exists, one placement call replaces them, keeping station IDs.

### Links and lifts

The Engineering 2 passage leaves floor 3 at its east end. Its walking surface falls from 11.10 by 1.395 m to 9.705 over 5.582 m, using the existing `linkRise`. The slope is 1.395 / 5.582 = 0.25, or 14.0 degrees. This is too steep for a wheelchair but follows the surveyed floors, so keep it. The step-free route is by lift and ground level. Navigation has no edge through either link today. Milestone 4 adds the four crossings with `registerNetwork('physics-building', batch)`, as `passage` edges with their true `grade`. `stepFree` excludes steps but not slopes, so a wheelchair request also passes `maxGrade` 1/12, which excludes this passage.

The EIT connection is the strip between z 112.531 and 114.58 on floors 1 to 3. It keeps the museum stairs. The museum through-lift serves Physics floors 1 to 3 and EIT stops 0 to 3, or 7 landings. The Physics lift at local (−26.889, 179.381) serves floors 1 to 4. Today both lifts move the rider at once when a floor is chosen. The car, door movement and calls belong to building-elevators, a spec not yet built. Matching the guide's east and north lifts to the surveyed shafts is inferred.

Crossing a link never changes a player's heading, speed, held item or camera. Request the neighbour when a person comes within 25 m of the boundary, which gives 25 / 5.8 = 4.3 s at the existing 5.8 m/s run. The links have no doors today. Milestone 4 adds a fire door to each crossing, held open in normal use and shut while the neighbour is late, so a person never falls or sees an empty hall.

### Climbing to the roof

The public route is lobby, foyer stair to floor 2, core stair 201 to floor 3, astronomy stair to floor 4, roof exit, deck, timber steps, dome. Core stair 201 is at local (−40.345, 198.817). The climb from floor 1 is 18.313 − 3.46 = 14.853 m. Two astronomy stairs join floors 3 and 4 at local (−31.274, 182.033) and (−31.274, 205.211). The south one, at 205.211, is closest to the roof exit.

Put five small navy direction signs on the nearest clear wall to the world points where the route turns, namely the lobby stair (27.44, −64.83), the arrivals on floor 2 (35.35, −63.63) and floor 3 (36.87, −62.94), and the foot (47.79, −63.02) and head (46.04, −66.17) of the south astronomy stair. Each shows a dome symbol, the word Observatory and an arrow.

The deck is 3.743 by 5.354 m of grey concrete at 15.084, with a cedar rail 1.09 m high. The timber flight is 1.237 m wide and climbs 3.369 − 0.14 = 3.229 m in 18 risers of 0.179 m, each with a going of 0.194 m.

The route is open whenever the building is. The deck and dome are not wheelchair accessible, as the source says. The lift reaches floor 4, where a screen beside the roof exit repeats the live eyepiece image.

The rail stops a walking, running or jumping body. The main roof beyond has no walking surface, because `perimeter(r)` walls the level 4 outline, so a climb at the rail ends on the deck.

### The view of campus

From the deck, eye height is 15.084 + 1.60 = 16.684 m above the datum. These landmarks must stand in their real directions. Distances and bearings run from deck point (49.761, −59.875) to the average of each building's outline points in `campus.json`. Other centres can differ by 5 degrees.

|Building|Distance|Bearing|
|---|---|---|
|RCH|60|119|
|E2|99|66|
|EIT|118|332|
|Porter|121|213|
|B1|125|277|
|STC|162|268|
|DWE|172|103|
|C2|208|324|
|QNC|243|287|
|DC|262|342|
|MC|267|310|

Porter's roof is at 6.8 + 35.0 = 41.8 m, so its top stands atan((41.8 − 16.684) / 121) = 11.7 degrees above the deck's horizon. level-of-detail cannot prepare a named roof view. When a person starts up either astronomy stair, this item calls `Part.prepare(views, signal)` with the deck camera on each of the eleven buildings registered as a part. The others use their static outlines, which load with the map. The roof door opens when those calls settle or after 8 s. Until then wind is heard behind it.

### Dome and shutter

Take the main hemisphere out of the static campus and interior batches. Draw one moving assembly, driven by one state, with an outside of radius 2.103 springing 2.461 above the dome floor, which is 2.486 above its own base at 18.288, and an inside of radius 2.039 springing 2.462. The hemisphere, slit and shutter turn together. The drum wall and door stay fixed. The small dome at local (−27.36, 223.583) stays static.

Local dome yaw is θ = −bearing − 0.463022 rad, wrapped to ±180 degrees. The stow bearing of 333.47 degrees gives θ = 0, which is the present slit direction. Saturn at bearing 122.26 gives −148.79 degrees, and the Moon at 177.15 gives +156.32. The dome takes the shorter way round, so Saturn to the Moon is 360 − 148.79 − 156.32 = 54.89 degrees.

The dome turns at a chosen 9 degrees per second, with 1 s to reach that speed and 1 s to stop. A turn of at least 9 degrees takes d / 9 + 1, and a smaller one 2 × √(d / 9). A 180 degree turn takes 21 s, stow to Saturn 148.79 / 9 + 1 = 17.53 s and Saturn to the Moon 54.89 / 9 + 1 = 7.10 s.

The slit is 0.962 m wide and opens from the spring to the zenith. Two curved leaves cover it, each 47 degrees long with a 4 degree overlap. Closed, they cover 0 to 47 and 43 to 90 degrees. Open, both park at 90 to 137 degrees, behind the zenith. The lower leaf travels 43 degrees until it lies under the upper leaf, then both travel 47. At 9 degrees per second that is 4.78 + 5.22 = 10.0 s. Closing reverses this. Each leaf weighs an estimated 20 kg.

A red stop button beside the hand controller halts the dome, shutter and telescope within 0.5 s. The leaves cannot strike a person, because they run outside the hemisphere, at least 2.46 m above the floor. An object in the track stops a leaf, which reverses by 5 degrees and reports a fault. Clearing it and choosing the action again retries.

### Telescope

Keep the pier, angled fork and tube. Move the pivot from its present 0.093 m offset to the pier's centre line, so dome and telescope share an axis. The pivot is 1.514 m above the dome floor. The tube turns at 12 degrees per second on both axes, with 1 s ramps. Stow to Saturn takes 148.79 / 12 + 1 = 13.40 s, finishing before the dome.

The aperture is 12 inches, a beam radius of 0.1524 m. The telescope works from 31 to 85 degrees of altitude. At 31 degrees the beam's lower edge meets the dome at 1.514 + 2.039 × tan 31° − 0.1524 / cos 31° = 2.561 m and clears the ring top at 2.523 m by 0.038 m. At 30 degrees it falls to 2.515 m and is clipped. At 85 degrees the rear edge is 2.987 / tan 85° − 0.153 = 0.108 m in front of the zenith, inside the slit.

The slit leaves 0.481 − 0.152 = 0.329 m on each side of the beam. The eyepiece view is available when the dome is within 3 degrees of the telescope, an offset of 0.106 m. While tracking, the dome moves only when the error passes 2 degrees.

Use a focal length of 3.048 m. The 40 mm eyepiece gives 3048 / 40 = 76.2 power and the 10 mm eyepiece gives 304.8. With an apparent field of 50 degrees, the true fields are 0.656 and 0.164 degrees. A right-angle diagonal puts the eyepiece 1.330 m above the floor at 31 degrees and 0.981 m at 85. The observer stands 0.95 m from the pier, opposite the target, and bends to it.

The present monitor blocks an observer of eastern targets. Milestone 5 moves it flat against the drum wall at radius 1.93 m, and from Milestone 6 it shows the live eyepiece image.

### Finding and viewing a target

The controller hangs on the pier, and Interact picks it up. Its small lit screen lists the six targets, each with its altitude or the reason it is unavailable. Up and down choose. Interact confirms, and the shutter opens if needed before the dome and telescope move together. Interact at the eyepiece looks in. Back leaves it.

The eyepiece image fills a soft circle 0.9 of the view height, or 810 pixels of 900. Interact changes eyepiece in 1.2 s. The look control nudges the pointing by up to 0.5 degrees either way at 0.1 degrees per second, and it drifts back 2 s after release. Focus starts slightly soft by a seeded amount, and the zoom control sharpens it. An accessibility option starts it sharp.

Positions come from the simulation instant. Use sun-moon-ephemeris for the Sun and Moon, whose Moon already allows for the observer's place on Earth. Compute planets with the cited elements until stars-and-night-sky supplies them. One arcminute of error is about a tenth of the high power field, so an acquired target is centred by calculation and any later service must agree within that amount.

|Target|Apparent size formula|Appearance|
|---|---|---|
|Moon|`moonDiameterDeg` from the ephemeris|Face from moon-and-moonlight, lit by the true phase angle|
|Saturn|165.6″ / distance in AU|Disc, rings 2.27 times the disc width at the true tilt, disc shadow|
|Jupiter|196.94″ / distance|Two main belts, slight flattening and four moons|
|Venus|16.92″ / distance|Plain bright phase|
|Mars|9.36″ / distance|Orange disc with one pale cap|
|Albireo|Point sources 35″ apart|Amber and blue stars, 0.0097 degrees apart|

On 20 October 2026 at 21:00, Saturn is 8.498 AU away at altitude 31.26 and bearing 122.26. Its disc is 165.6 / 8.498 = 19.5″, which at high power is 19.5 / 590.6 × 810 = 26.7 pixels. The rings span 60.7 and are tilted 6.90 degrees, so their short axis is 60.7 × sin 6.90° = 7.3 pixels. The Moon is then at altitude 31.83 and bearing 177.15, 72.0 percent lit and 0.5085 degrees wide. At low power it spans 0.5085 / 0.656 × 810 = 628 pixels.

The air moves the image by a chosen, seeded blur of 1.5″, or 2.1 pixels at high power. The diagonal mirrors the view left to right. Jupiter's moons use real spacing and periods with chosen starting positions until stars-and-night-sky supplies true ones.

### Rules for observing

- The Moon is available when the Sun is at or below the horizon. Planets and Albireo wait until the Sun is 4 degrees down. No target within 20 degrees of the Sun is offered while the Sun is up. There is no solar viewing.
- A target below 31 degrees reads "Too low" and one above 85 reads "Too high".
- Cloud cover of 0.7 or more reads "Too cloudy". Below that the image brightness is multiplied by 1 minus cloud cover. Clear sky gives 1 and 0.69 gives 0.31.
- Cloud and precipitation come from environment-state, where Clear is 0, Partly cloudy 0.45 and every other sky 1. Gust comes from wind-field, because environment-state has none. Any precipitation, or a gust of 15 m/s or more, closes the shutter and parks the telescope. Opening reads "Rain", "Snow" or "Wind" until the weather has been fit for 300 s.
- Show stars of magnitude 9 or brighter in the field. When light-pollution-skyglow exists, subtract from 9 the loss in its naked-eye `faintestStar` against its value at the same point under a clear dark sky.

On the first Wednesday in October 2026, the Moon is below the horizon at 20:00 and Saturn is at only 12.07 degrees. Albireo stands at about 74.25 degrees and is the target. Saturn reaches 32.36 degrees at 22:00.

### Viewing nights

Physics owns the state of its observatory and accepts a session from the calendar or open house item. A session has a start, an end, a target order and an operator. During a session, red lamps give 0.5 lux on the dome floor, red markers show the stair edges and the volunteer's place beside the pier is kept free. Otherwise a visitor can use the red lamps or white service lighting at 100 lux. Remove the present violet lamp.

The dome holds six people including the volunteer. The floor area is π × 2.039² = 13.06 m², or 2.2 m² each. The deck queue holds 12 at 0.9 m spacing along the rail and turns back beside the stair. A group is capped at 25, as in the 2025 visit, so 25 − 5 − 12 = 8 guests wait on floor 4. Each guest has the eyepiece for up to 45 s. The player has no limit when nobody is waiting.

events-calendar already lists `event-observatory-open-house` from 20:00 to 22:00 on the first Wednesday of every month, at site `observatory`. The department gives 9 pm from May to August, which the open house item should correct. The calendar does not call this item, so Milestone 7 adds a `subscribe({site:'observatory'}, …)` listener that turns that row into one session.

### Sound

The dome motor hums low with roller clicks 2.0 s apart at full speed. The leaves scrape and end with a knock. The open slit lets in outdoor sound. Rain ticks on the closed dome. The laboratories have fans, a relay click and the counter. Route every sound through the audio mix and caption the dome moving, the weather closing and the fault tone.

### Damage and repair

Register 8 observatory parts, namely the dome shell, two leaves, dome drive, tube, mount, hand controller and wall monitor. With 20 benches, 20 apparatus sets and the 102 parts of PHY 313, this item owns 8 + 40 + 102 = 150 parts. Kits own the parts they draw. The shell, glass and doors stay with the campus and door owners.

Each part has 100 condition points and uses the damage-model stages: sound at 100, marked from 75 to 99, damaged from 25 to 74, failing from 1 to 24 and broken at 0. Marked parts show small scratches and damaged parts show dents. damage-model's `usable` flag is true above 0, so this item itself stops a part below 25 from working. At 0 it breaks into its authored pieces. A dose is scaled by the part's material before it lowers the condition, so every number here is condition lost, not dose. A broken drive leaves the dome where it stands, and the shutter can still be wound shut by hand in 40 s. A telescope tube below 75 points gives a cracked, dim image, and below 25 none. A smashed bench drops its apparatus as separate objects.

Building staff replace broken parts through `beginRepair`, `advanceRepair` and `finishRepair`. A part at 0 needs `replacement: true` and `clear: true`, and new damage cancels the job. Benches return the next working day and the telescope after three days, both chosen. Nothing repairs itself in view.

### Detail and performance

|Assembly|Near triangles|Draws|Far form|
|---|---|---|---|
|Dome, shutter, telescope, deck|30,000|14|Dome with moving slit, 1,200 triangles, 2 draws|
|One bench|4,000|shared|Slab and legs, 120 triangles|
|One apparatus set|3,000|shared|Block with lit screen, 60 triangles|
|All laboratories|140,000|24|Seen through windows, 3,600 triangles and 4 draws|
|Eyepiece image|2|1|Monitor uses the same image|

The laboratory total is 20 × (4,000 + 3,000) = 140,000 near and 20 × (120 + 60) = 3,600 far. One floor has at most 10 benches, or 70,000. New textures share one 2048 by 2048 compressed atlas of 5.592 MB with its mipmaps. The eyepiece image is 1024 by 1024 at four bytes per pixel, or 4.194 MB, and exists only while someone is within 6 m of the telescope or watching its monitor.

Limit this item to 1.0 ms of processor time and 1.5 ms of graphics time at the 95th percentile in the dome, the busiest laboratory and the deck. These limits, and every triangle and draw limit above, are chosen. Neither they nor the present building's cost have been measured. Milestone 1 therefore records a baseline of the unchanged building with the performance-budget tools before anything is replaced, and registers this item through `registerCost`.

Where a reduced form is allowed, each pixel may differ from full detail by at most 1/255 per channel. Hold full detail wherever that fails.

## States and edge cases

**Dome states.** These are stowed, opening, slewing, tracking, holding, closing and fault. One command holds the instrument at a time. A new target during a slew replaces the old one from the current position with no jump. A press during the 1.2 s eyepiece change is remembered once. Cancelling before confirmation changes nothing.

**Target sets or clouds arrive.** When a tracked target passes 31 or 85 degrees, the image fades over 2 s, the controller gives the reason and the state becomes holding. With cloud of 0.7 or more it holds for 300 s and resumes if the sky clears.

**Rain during use.** The person at the eyepiece returns to a standing view in 0.4 s. The shutter closes in 10.0 s, and rain through the gap leaves small wet marks.

**Nobody present.** After 300 s with nobody in the dome or on the deck, the shutter closes and the dome and telescope stow. A session keeps it open.

**Power loss.** The motors, screens and lamps stop. The shutter stays as it is, and the hand crank closes it. Red battery markers on the stairs last 60 minutes. When power returns the dome holds until commanded, except that rain closes the shutter at once.

**Time changes.** Sleeping or a clock jump recalculates targets. The dome turns to a still available target at normal speed when watched, or is placed directly when unseen. Paused time moves nothing.

**Two people want one thing.** The eyepiece, controller and each working station accept one user. A second person waits at the queue point. If the user is knocked down, leaves or disappears, the reservation ends within 1 s.

**Collisions.** People, thrown articles and falling pieces collide with the drum wall, pier, telescope, benches, optical tables and rails. A turning telescope and a body both stop on contact, without pushing, and resume from the same position when clear. Light, sight and sound pass the open slit but not closed leaves. Laboratory glass passes light and sight and muffles sound.

**Loading.** An error thrown in any feature's `setup` stops every feature and the map, and one thrown in `update` releases this item and everything that requires it. Setup therefore only registers services and starts loads, and every asset loads inside a caught promise. A laboratory door stays closed until its room is ready. A failed laboratory asset leaves it locked and dark and logs one error. A failed telescope image shows a dark field with "No image" on the monitor, while the dome still works. Results that arrive after the player leaves, changes floor or restarts the building are discarded by generation number.

**Walls and floors.** Floor 4 lies beneath the deck and drum, so interactions, sound and collisions compare height as well as plan position.

**Accessibility.** With reduced motion, the eyepiece fade is a cut, image shimmer is off and the camera does not bend. Every status uses words as well as colour. Up, down, Interact and Back operate every instrument with held or toggled input.

**Quiet hours.** Laboratories without a session show only small equipment lights at night.

**Seasons.** Snow on the dome slides off outside the drum when the shutter opens. Snow more than 0.10 m deep on the leaves refuses opening with "Snow on shutter" until it melts or a person brushes it from the platform for 8 s. Footprints and slipperiness on the deck come from the surface weather layer.

**Save and restore.** Save the dome bearing, shutter position, target, eyepiece, controller owner, session ID, damage and repair, station settings and moved articles. After more than 600 s of game time, restore a stowed dome. Otherwise restore a slew from its saved angle. An unknown target or old room ID becomes stowed or empty, never an error.

## Interfaces

### Existing code to extend

`physicsBuilding(r)` stays the caller-facing function. The new moving assembly replaces the hemisphere in `src/eng-observatory.ts` and the main dome call in `src/eng-physics-shell.ts`. Open doors replace the closed-door marks for the four laboratories in `src/eng-physics.ts`. Update these existing consumers and checks when their subject changes:

- `tests/eng-physics.test.mjs`, where the rooftop walk and the 300-seat test use the hard-coded Track labels. Replace those parts with target availability from a fixed instant. Its guards on 11 presentation offers, 11 screens and the 3.267 m sliding clearance stay.
- `tests/activity.mjs`, which walks the observatory over a floor 4 hallway.
- `src/things/localized-text-system/messages.ts`, which holds the three old labels, with French for Saturn and Moon but `null` for Jupiter. Add the new status text in both languages and retire the old keys after the last use.
- `tools/eng-survey.mjs` and `tools/survey/sight.mjs`, `walk.mjs`, `clearance.mjs` and `deck-steps.mjs`, which must see the new doors, benches and unchanged seats.
- `tools/world/findings/physics-waste-facing-evidence/check.mjs`, `tests/racks.test.mjs`, `src/cycle-parking.ts`, `src/rack-pads.ts` and `src/rack-sites.ts`, which rely on the south piers. These do not move.
- `src/eng-three-halls.ts`, `src/eng-two-foyer.ts`, `src/eng-two-plan.ts`, `src/eng-earth.ts` and `src/eng-earth-shell.ts`, whose link boundaries do not move.
- `src/things/room-plates/campus.ts`, which checks the EIT link through the Physics joint.
- `src/things/door-handling/mounts.ts` and `district.ts`, which run the `porter` pair and must also mount the four laboratory doors.
- `src/buildings.ts`, `src/interiors.ts`, `src/physics.ts`, `src/eng-court.ts`, `src/eng-east-joins.ts`, `src/eng-east-plan.ts`, `src/m3-auditorium.ts`, `src/m3-spaces.ts` and `src/psychology-teaching.ts`, which use Physics code or its plan. None changes, and each must still pass its tests.

### Public service

Register one feature, `physics-building`, whose `setup(ctx)` returns a service holding `observatory` and `labs`. It uses `ctx.signal` and `ctx.onCleanup`. `observatory` offers:

- `targets(instant)` returns each target with altitude, bearing, size, availability and reason.
- `state()` returns the frozen dome bearing, shutter fraction, telescope angles, target, status and revision.
- `command(request)` takes select, stow, stop, open, close or changeEyepiece with a person, operation ID and expected revision, and returns accepted or a reason.
- `reserveEyepiece(person, seconds)` and `releaseEyepiece(token)` manage turns.
- `openHouse(session)` starts or ends a session.
- `anchors()` returns the volunteer place, 5 dome, 12 deck and 8 floor 4 guest places, the PHY 150 speaker place and the route between them.
- `subscribe(listener, signal)` reports stateChanged, targetLost, weatherClosed, viewed and fault. Listeners run inside a try block, after the state is final.

An unknown command, target or control returns a named refusal. `labs` offers `rooms()`, `stations(room)`, `reserve(station, person)`, `setControl(token, control, value)` and `reading(station)`.

### Services consumed

Built services go in this feature's `requires`, because `ctx.get` throws for any ID not listed there. A missing required ID stops the whole game, so list an unbuilt service only once it exists. The last column applies when a built service has no data or an unbuilt one is missing.

|Service|State|Use|Without its data|
|---|---|---|---|
|campus-building-registry|Built|Five entrances and levels|Fixed table of five doors|
|door-handling|Built|`porter` pair, laboratory and link doors|None|
|room-plates|Built|Numbered plates|Existing labels|
|navigation|Built|Four link edges and routes|None|
|level-of-detail|Built|Parts and openings|Static outline far|
|damage-model|Built|150 parts and repairs|Parts stay sound|
|sun-moon-ephemeris|Built|Sun and Moon position|Controller reads "No position"|
|environment-state|Built|Cloud and precipitation|Shutter stays shut|
|wind-field|Built|Gust at the dome|Shutter stays shut|
|events-calendar|Built|Observatory row|No sessions|
|uw-course-timetable|Built, no term|Class and laboratory sessions|Weekday fallback|
|interaction-arbitration|Built|One prompt per control|None|
|performance-budget|Built|`registerCost`|None|
|academic-corridor-kit|Spec|Nine fittings|Own plain fittings|
|lecture-hall-kit|Spec|Rooms 145 and 150|Existing furniture|
|classroom-kit|Spec|Room 235|Existing furniture|
|teaching-lab-kit|Wishlist|Benches|Own benches|
|moon-and-moonlight|Spec|Lunar face through `face()`|Plain shaded disc|
|light-pollution-skyglow|Spec|Faint star limit|Magnitude 9|
|building-access-hours|Spec|Door and laboratory hours|Building open|
|building-elevators|Spec|Physics and museum lifts|Existing lifts|

### Later items

event-observatory-open-house uses the session, anchors, target order and PHY 150. hobby-stargazing uses target availability, viewed events and the deck. stars-and-night-sky replaces the planet calculation behind `targets`. engineering-science-tunnels-bridges, engineering-2 and eit-building meet the present link boundaries. fire-extinguisher-use places laboratory units.

## Coverage

The final milestone covers every entry.

|Set|Exact members|Count|
|---|---|---|
|Entrances|`porter`, `lot-b1`, `rch`, `e2`, `east`|5|
|Floors|1, 2, 3, 4 and the roof level|5|
|Lecture rooms|145, 150, 235, 313|4, with 300 seats|
|Laboratories|Electronics, Intermediate Physics, Modern Physics, Advanced|4, with 20 benches and 60 places|
|Working instruments|Oscilloscope, pendulum, radiation counter, laser|4 types|
|Links|E2 on floor 3, EIT on floors 1, 2 and 3|4 crossings|
|Lifts|Physics with 4 landings, museum with 7|11 landings|
|Corridor fittings|Case, hose cabinet and board on floors 1 to 3|9|
|Observatory signs|Five route signs and the existing exit sign|6|
|Telescope targets|Moon, Saturn, Jupiter, Venus, Mars, Albireo|6|
|Refusal reasons|Too low, too high, daylight, near the Sun, cloud, rain, snow, wind, snow on shutter, no power, in use, broken|12|
|Item-owned damage parts|8 observatory, 40 laboratory, 102 in room 313|150|

Closed offices and service rooms stay closed. Their number plates come only from the campus room registry.

## Art direction

Physics is a practical 1960s teaching building with later repairs. Keep its red-brown brick, pale concrete, long corridor and strong pier shadows. Benches have black resin tops, oak-coloured fronts and steel legs. Mix the ages of instruments. Run cables to real sockets.

Morning light comes low across the laboratory benches from the east. By late afternoon the green trace and red laser spot are the strongest colours.

The deck floor is grey concrete, and its rail, steps and raised walks are cedar. The dome is matte silver outside with fine ribs and streaks below the shutter tracks. Inside, keep the reddish wood wall and dark ring. Under the red lamps, surfaces separate by brightness and gloss. The telescope is dark, worn brighter where hands touch it.

The eyepiece field is black with a soft edge. Saturn is small and pale gold. Do not enlarge it.

The observer bends from the hips, one hand near the pier and the other on the focus knob. The hands never pass through the tube. Reference assets come from the shared art reference set, and models from the asset pipeline.

## Milestones

```json
[
  {"title":"Porter entrance and a finished corridor","goal":"Five entrances have stable identities, the sliding pair is the main one, plates replace old labels wherever room-plates can show them, nine fittings and five route signs stand on clear walls, and a cost baseline is recorded."},
  {"title":"Four working lecture rooms","goal":"Rooms 145 and 150 change to the lecture hall kit when it exists, 235 and 313 keep their layouts, and exactly 300 seats have stable IDs, clear views and no doubled furniture."},
  {"title":"Four teaching laboratories with real instruments","goal":"Four closed rooms open with 20 benches, 60 places, clear east windows and a working oscilloscope, pendulum, radiation counter and diffraction laser."},
  {"title":"Continuous links to E2 and EIT","goal":"People walk through the Engineering 2 passage and three EIT connections without a stop or gap, fire doors cover a late neighbour, navigation knows all four crossings, and both lifts serve all eleven landings."},
  {"title":"A turning dome with a working shutter","goal":"One state turns the dome inside and out, two leaves open the slit, the telescope follows a bearing and altitude, and rain, wind, power loss and obstruction are handled."},
  {"title":"The real sky through the eyepiece","goal":"Six targets take their place, size and phase from the simulation instant, unavailable ones give the reason, and the observer and wall monitor share a truthful image at two powers."},
  {"title":"Climb to the deck and hold a viewing night","goal":"The signed route leads from lobby to dome, the deck shows campus in its true directions, and session, queue, eyepiece turn and red lighting hooks are ready for the open house."},
  {"title":"Damage, detail and complete coverage","goal":"All 150 owned parts break, save and repair, invisible detail levels keep the building inside its budgets, and every entrance, floor, room, link, lift, sign and target passes together."}
]
```

## Acceptance checks

### Common setup

No check has been run. Poses, floors, sightlines and existing objects were traced in code and movement simulation only. The shell, rooms, stairs, links, lifts, sliding pair and a static dome exist today. Everything else comes from the milestone each check names.

Use the capture harness on loopback with `?qa`, a 1440 by 900 view at scale 1 and seed 37. Unless a check changes it, `when` is `2026-10-06T13:00:00-04:00` and `sky` is Clear. `wait` lists game, fonts, terrain, pose and `physics-building/interior`. Poses are [east, south, yaw, pitch] in metres and radians, with `level` set to the stated floor. Yaw 0 looks north, positive yaw turns west and positive pitch looks down. The harness allows pitch from −0.38 to 1.22 and rejects a blocked pose. One case is one run with no reset or reload, so several setups are several cases, lettered from A. Second 1 is tick 60.

N is the `player` camera. W is a `fixed` camera in the same case, written as `at` [east, up, south] and `angles` [yaw, pitch], with the harness's 56 degree vertical lens. A cutaway hides one ceiling or near wall for every camera, so a cutaway W is a second case with the same inputs. A plan W is a cutaway W 14 m above the floor with angles [0.463, 1.57].

Milestone 1 registers the adapter with `registerCapture('physics-building', …)`, and later milestones extend its fixture. The adapter cannot press keys, so key and look inputs are case data. The fixture holds a `script` of `{tick, action}` rows that this item's own update carries out. Actions force the weather reading, instant, power, sessions, condition loss, asset release or failure, test bodies, objects and occupied wall spans. `dome: true` stands the player on the dome floor at 18.313, because `level` 4 alone gives 14.944. The `absent` list hides one service's data from this item. `observe` returns state, measurements and events. The harness replaces the clock, so it cannot measure real time.

Positions allow 0.01 m, angles 0.1 degrees and event times one tick unless stated.

1. Milestone 1, main entrance. N is [33.123,−45.310,0.463,0] at level 0. W is at [39.8,9.0,−31.9], angles [0.462,0.148]. The door line is 11.79 m ahead. In case A hold W from 0 to 8.0 s. At the 1.93 m/s walk the player covers about 15.4 m and stops near (26.22, −59.13) on floor 1. Require both leaves to start when the player is within 2.0 m, near 5.1 s, to be open 0.8 s later and to leave 3.267 m clear. In case B hold W until 6.1 s, stand in the doorway until 11.1 s, then hold W for 2.0 s. Require the leaves to stay open, then to start closing 2.0 s after the player leaves the 0.42 m strip and to take 1.2 s. Case C, the edge case, repeats A with a second body put in the closing path at half travel. The leaf must stop within 0.05 m of the body and reopen without moving it. Require the five registry entrance IDs and only `porter` marked main.

2. Milestone 1, plates and fittings. N is [18.441,−121.807,0.463,0] on floor 2, looking along the corridor. W is one cutaway case for each of floors 1 to 3, at [16.274, floor + 103, −89.430], angles [0.463,1.57]. The script holds the plate asset at 0 s and releases it at 1 s. Require the seven rooms' labels, including the new one for 235, to give way to their plates in one frame, with none doubled or missing. Without the `reviewed` hook, require the labels to remain and report that. Require 3 cases, 3 hose cabinets and 3 cork boards, each in a listed span, and five route signs. Edge case: mark both floor 2 case spans occupied and require 8 fittings, one report and an open corridor. Require no opening year and no laboratory room number in any new text.

3. Milestone 2, raked rooms. On floor 1, N for room 145 is [11.744,−68.950,0.463,0] and for room 150 is [5.518,−53.212,2.344,0]. W for 145 is at [6.339,6.46,−78.435], angles [−2.723,0.107]. W for 150 is at [5.518,6.46,−53.212], angles [2.344,0.2]. Case A runs while lecture-hall-kit is missing. Require 109 and 63 seats with unique IDs, one test person seated in each room at 1 s, and valid `describeHall` input for both. Run `tools/survey/sight.mjs` and require no blocked required ray. Case B applies once the kit exists. At 0 s switch to the new hall, and require the same counts, seat ID and seated position. Edge case: the script fails the kit load, and the original seats must remain usable.

4. Milestone 2, flat rooms. On floor 2, N is [32.819,−86.513,1.616,0] in room 235. On floor 3 it is [49.219,−65.975,−2.309,0] in room 313. W uses the same positions and yaws at heights 9.68 and 13.50, pitch 0.2. The script starts the room's presentation at 0 s, stops it at 2 s, seats the player at the nearest free seat at 3 s and stands them at 5 s. Require 48 and 80 seats, 20 table groups in 313, one owner per room, and 300 seats and 11 displays overall. Edge case: the script unloads and reloads 313 three times before its assets settle. Require 80 seats, not 160, and zero late mounts.

5. Milestone 3, laboratories in use. On floor 2, N is [15.586,−133.347,−0.531,0] for Electronics and [20.008,−124.489,−0.353,0] for Intermediate. On floor 3, N is [16.747,−131.020,−0.347,0] for Modern Physics and [31.219,−102.032,−1.997,0] for Advanced. W is a plan case for each room, centred on (17.869,−137.504), (21.755,−129.720), (18.495,−136.252) and (36.942,−99.300) in that order. Require 4, 6, 6 and 4 benches with 16, 24, 12 and 8 places. Move a 0.60 m wide probe body from each public door to each bench and out again with no contact. Edge case: hold back the Advanced assets. Its door must stay shut and dark while the other three open. Release them at 5 s and require one set of 4 tables.

6. Milestone 3, instrument truth. Run one case per room. The fixture's `station` option stands the player at the working station, and W is a `follow` camera 2.0 m behind and 0.6 m above the head. Press E at 0 s and set the control with the arrow keys from 1 s. The oscilloscope at 1 kHz and 0.2 ms must show 2 cycles. Ten swings of the 0.994 m pendulum must take 20.005 s within 0.02 s. The laser spot must lie 0.298 m from centre on a screen at 1.5 m within 0.002 m. Count the radiation source for 100 s at 5, 10 and 50 cm. Each count must lie within four standard deviations of its mean, namely 4,000 ± 253, 1,000 ± 127 and 40 ± 26. Edge case: press Escape in the tick before an arrow key and require no change to the control. In a last case the script moves the player out of the room at 200 s. Require power off at 320 s and not before.

7. Milestone 3, laboratory windows. Set `when` to 19:30 on 6 October 2026. N is [53.878,−150.675,2.034,−0.145] at level 0, on ground at 3.020. W is at [44.372,12.0,−145.090], angles [1.968,0.055]. At 0 s the script starts a session in Electronics and Modern Physics. From N the low roof between hides everything below about 8.1 m at the floor 2 glass, so N must show lit ceilings, lamps, heads and upper walls. W must show the lit bench tops at 8.19 m, people and the oscilloscope screen in their true positions. End the session at 3 s, and require only equipment lights once everyone has left. Edge case: close one blind and require it to hide the same area from both sides.

8. Milestone 4, Engineering 2 passage. On floor 3, N is [64.555,−61.001,−1.108,0]. W is a cutaway case at [69.044,13.0,−87.831], angles [0.463,0.499]. The ramp runs from (64.229, −90.334) to (69.276, −92.854). Walk by recorded inputs to 3.0 m inside Engineering 2 and back. Require foot heights 11.10 at the top of the ramp and 9.705 at the wall, no height step above 0.02 m, no camera cut and unchanged held item. Request a route from Physics floor 3 to Engineering 2 with `stepFree` and `maxGrade` 1/12, and require it to avoid this slope or report no route. Edge case: hold back Engineering 2 for 8 s. The link door must stay shut, then open, with no view of an empty space.

9. Milestone 4, EIT and lifts. N is [4.480,−144.400,−1.108,0] on floors 1, 2 and 3, one case each. W is a plan case centred on (12.331, −148.375). Walk each crossing out and back from 0 s. In further cases choose all 7 landings of the museum lift and 4 of the Physics lift. Require 11 different landings, foot heights matching each floor within 0.01 m, and a player facing out of the lift on an unblocked point. Edge case: choose the player's own floor, then one the lift does not serve, and require no move and no error. building-elevators checks door reversal and cancelled calls, which do not exist today.

10. Milestone 5, dome and shutter together. Set `when` to 21:00 on 20 October 2026. N is [46.253,−65.556,0.463,−0.38] on level 4 with `dome: true`. W is at [65.124,5.0,−27.755], angles [0.463,−0.34], with a second outside recorder at [55,24,−50], angles [0.508,0.178]. At 0 s open the shutter. Require the lower leaf to have moved 43 degrees at 4.78 s and both leaves parked at 10.0 s. At 10.0 s command bearing 122.26 and altitude 31.26. Require the telescope to arrive 13.40 s later and the dome 17.53 s later, with θ = −148.79 degrees. At each quarter of the turn the inside and outside slit directions must agree within 0.1 degrees, with no static slit left. Cast a 0.3048 m wide beam along the telescope and require it to clear the slit. Edge case: repeat at altitudes 30, 31, 85 and 86 and require refusal, clear, clear and refusal.

11. Milestone 5, weather, power and obstruction. Use check 10's poses. In case A start with the shutter open and force rain in this item's weather reading at 0 s. Require closing at the next reading and a shut slit 10.0 s later. Stop the rain at 15 s and require refusal until 315 s. Case B forces a 14.9 m/s gust, then 15.0, and only the second may close the shutter. Case C cuts power at 3.0 s during opening. The lower leaf must hold at 3.0 × 9 = 27 degrees, and the hand crank must close it within 40 s. Case D, the edge case, puts a 0.20 m ball in the track. Require contact, a 5 degree reversal, one fault and a successful retry after removal. Case E stands a test body in the telescope's path. Both must stop on contact, and the telescope must continue once clear. Case F presses the red button during a full-speed turn and requires rest within 0.5 s.

12. Milestone 6, Saturn and the Moon. Use 21:00 on 20 October 2026 with the shutter open and `dome: true`. N is the Saturn eyepiece stand, [44.718,−67.529,−2.134,0], clear once Milestone 5 has moved the monitor. W is at [46.253,20.113,−65.556], angles [0.661,0.198]. At 0 s choose Saturn, and look in when tracking is reported. At high power require a disc 26.7 pixels wide, rings 60.7 and a ring short axis of 7.3, each within 2 pixels with shimmer disabled. Choose the Moon and require a 7.10 s dome turn. At low power it must be 628 pixels wide within 4 and 72.0 percent lit within 1, its bright side facing the Sun after the left-right mirror. The monitor must match in the same frame. Edge case: look in during the turn. Require a dark field until dome error is at most 3 degrees, then the target without a jump.

13. Milestone 6, truthful refusals. Use check 12's poses, with one case for each `when`. At 20 October 2026 21:00 require Jupiter, Venus and Mars to read "Too low" and Albireo to be available near altitude 60.5. At 20:00 that day require Saturn at 21.45 and the Moon at 29.57 both to read "Too low". At 7 October 2026 20:00 require Albireo at 74.25, no Moon and Saturn at 12.07. At 2 June 2027 21:00 require Jupiter at 44.49 to wait because the Sun is at −1.29. Allow 0.2 degrees on each altitude. Edge case: force cloud 0.69, then 0.70, and require brightness 0.31, then refusal. A last case starts at 03:10 on 21 October 2026, with Saturn at 31.19 and in view. At 2 s the script moves this item's instant to 03:12, with Saturn at 30.89. Require a 2 s fade, the reason "Too low" and a holding dome.

14. Milestone 7, the climb and campus view. Case A begins at [33.123,−45.310,0.463,0] at level 0. N follows the player from 0 s along recorded key and look inputs that turn only where a sign points. Require foot heights 3.46, 7.28, 11.10, 14.944, 15.084 and 18.313 in order and no blocked step or loading gap. From each sign's point the next stair or door must be in view. Case B stands at [49.761,−59.875,2.566,−0.10] on level 4 and turns once round by look inputs. W is five cameras at [49.761,21.0,−59.875], pitch 0 and yaws 72 degrees apart, each seeing 80.8 degrees across. Require all eleven listed buildings within 2 degrees of their bearings, with Porter's top 11.7 degrees above the horizon within 1 degree. Name any building hidden by a nearer one. Edge case: run and jump at every rail section, and require the player to stay on the deck at 15.084.

15. Milestone 7, viewing night. Set `when` to 20:00 on 7 October 2026. N is on the deck at [50.743,−57.906,0.520,−0.278], level 4. W is at [60,23,−45], angles [0.607,0.164]. At 0 s the script calls `openHouse` for 20:00 to 22:00 with Albireo first and 25 test bodies, which belong to the adapter and are not residents. Require 5 guests and a volunteer in the dome, 12 on the deck and 8 on floor 4. The red level must be 0.5 lux within 0.05 and white light off. The player is the first guest from 300 s and releases the eyepiece at 345 s. Require the next reservation within 5 s and no overlapping bodies. Send the same session again and require no change. Edge case: force rain at 400 s. The shutter must close, the queue must receive one cancellation and the PHY 150 talk hook must stay active. A second case sends the calendar's observatory row and requires one session.

16. Milestone 8, damage, saving and repair. One case uses check 5's Electronics N and W, and one uses check 10's. At 0 s take 26 points of condition from a bench and an apparatus set, or from a leaf and the dome drive. Require the damaged stage at 74. At 2 s take 50 more, leaving 24, and require the failing stage and operation to stop. At 4 s take 24 and require 0, with authored pieces and separate fallen apparatus. A case cannot reload, so test saving on an ordinary loopback `?qa` page. Repeat the losses, save, reload, and require unchanged conditions, pieces and dome angle. Complete repairs with `replacement` and `clear` true, and require one replacement each at 100 points. Edge case: send the same damage twice under one operation ID, and a late repair from a cancelled job. Require one effect and no repair. Enumerate 150 unique parts.

17. Milestone 8, detail comparison. Use N at [65.124,−27.755,0.463,−0.329], level 0, for the dome and check 7's N for the laboratories. W is at [45.521,60,172.978], angles [0,0.163], 240 m south of the dome. At 0 s force full detail, then each reduced form in the same frozen step. Include the slit at bearings 333.47 and 122.26, open and closed, by day and at 21:00 with laboratory lights. At every switch distance the selector allows, each pixel may differ by at most 1/255 per channel. If a form fails, the selector must hold full detail there. Edge case: cross the switch distance and return in 10 s, with no visible change.

18. Milestone 8, performance. Measure busy Electronics and Intermediate at check 5's poses, a dome slew with six people at check 10's N and the deck at check 14's roof pose. W is check 10's outside recorder. The harness replaces `performance.now`, so add these views as cases to the tools in `tools/things/performance-budget/`, which time on and off pairs in a live page. After a 10 s warm-up, record 60 s with this item on, then off, three times. Require added 95th percentile costs of at most 1.0 ms processor and 1.5 ms graphics. Immediately after a render, require at most 70,000 near laboratory triangles, 24 laboratory draws, 30,000 observatory triangles and 14 observatory draws. Edge case: enter and leave 20 times. Geometries, textures, listeners and sounds must return to their count after the first exit.

19. Milestone 8, complete coverage. N starts 4 m outside each entrance at level 0, one case each, at [29.640,−52.289,0.463,0], [−7.588,−39.816,−1.108,0], [69.652,−54.640,2.034,0], [57.463,−91.427,−2.679,0] and [38.499,−117.045,2.034,0]. W is check 2's camera above each floor. From 0 s walk recorded inputs through the entrance to all four floors and the roof. Require every count in the Coverage table. Run the existing Physics tests, the changed activity test and the survey tools. Edge case: put each service with a fallback in turn in the fixture's `absent` list, and require that fallback with no error or empty doorway. Never make a service itself fail, which stops the game. Then fail each laboratory and telescope asset after setup, and require the map and other Physics parts to keep running.

## Out of scope

- The crowd, volunteer's words, talk and guest list belong to event-observatory-open-house.
- The night sky outside the eyepiece belongs to stars-and-night-sky, and the Moon's full appearance to moon-and-moonlight.
- Solar observing, astrophotography and remote control are not included.
- Building hours and locked doors belong to building-access-hours.
- Interiors of Engineering 2 and EIT, and new link finishes, belong to their own items.
- Research laboratories, private offices, basements and service rooms stay closed.
