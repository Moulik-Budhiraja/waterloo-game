# UW building signs, campus maps and directional signs

## Summary

Charcoal slabs with sloped tops and gold triangle lattices tell people where they are at the University of Waterloo. One system covers the code sign beside a door, the tall map board by the ION tracks, the path junction signs, the parking lot markers and the small wheelchair route signs. This item builds that family at the sizes in the university's own drawings and corrects the lettering and map against a dated campus photograph. Every sign reads its building, path and lot from the shared records, so Pearl Sullivan Engineering reads PSE and nobody meets a stale E7. The hand-drawn signs now in the game are adopted one at a time, so no doorway ever shows two. The Health Sciences Campus in Kitchener gets the same family as finished records, labelled as inferred until a photograph of its installed signs is found. It lies outside the playable world today, so its signs are viewed on a test stand until a later item extends the map.

## References

I checked these sources on 24 December 2026. I read still images and data only, and ran no game capture.

- The university's [exterior design system](https://uwaterloo.ca/wayfinding/exterior-design-system) shows every sign type with a type code and dimensions. The image names end in 10_20_18, so the drawings date from about 20 October 2018, before fabrication. Take sizes from the [pedestrian signs](https://uwaterloo.ca/wayfinding/sites/default/files/uploads/images/pedestrian_directional_hr_10_20_18.png), [parking and vehicle signs](https://uwaterloo.ca/wayfinding/sites/default/files/uploads/images/parking_vehicular_hr_10_20_18.png), [entrance signs](https://uwaterloo.ca/wayfinding/sites/default/files/uploads/images/entrance_signs_a_hr_10_20_18-450x194.png), [East Campus and residence signs](https://uwaterloo.ca/wayfinding/sites/default/files/uploads/images/entrance_signs_b_hr_10_20_18-225x162.png), [path markers](https://uwaterloo.ca/wayfinding/sites/default/files/uploads/images/path_markers_hr_10_20_18-300x191.png) and [site signs](https://uwaterloo.ca/wayfinding/sites/default/files/uploads/images/primary_site_id_hr_10_20_18-450x305.png). The files are 350 to 500 px wide. The parking digits are the hardest to read and could be 10 mm out.
- Figure 50 of the [Campus Plan, 7 January 2026](https://uwaterloo.ca/campus-plan/sites/default/files/uploads/documents/2026-01-07-uw-campus-plan_-final.pdf), PDF page 62, photographs an installed map sign in front of the rail fence. This is the newest evidence and the main visual control. It corrects the 2018 drawing: the map is a white sheet with a printed index, with no yellow legend strip, and the lower gold band is shorter. The same page says directional signage along pathways is inconsistent and that the wayfinding project is still under way.
- [Project updates](https://uwaterloo.ca/wayfinding/project-updates) record new building signs on 17 February 2020, pedestrian, parking and residence signs from 1 April 2020, and removal of old signs from August 2020. In March 2023 the main campus exterior was complete and Phase 4 was approved, covering exteriors in Cambridge, Kitchener and Stratford. I found no page confirming that Kitchener's signs are installed.
- [Questions and answers](https://uwaterloo.ca/wayfinding/questions-and-answers) say the signs meet AODA, use ambient or spot lighting and are not lit from inside.
- The [Daily Bulletin of 6 October 2020](https://uwaterloo.ca/daily-bulletin/2020-10-06) describes the welcome sign at the University Avenue entrance as a towering three-piece structure of aluminum and glass, by Entro Communications.
- The [2026 campus map](https://uwaterloo.ca/about/sites/default/files/uploads/documents/fp3990_campusmap_2026_tour-lr-1-final-ua.pdf) gives current codes, lots and symbols. It lists PSE, EXP, BMH and LHI, and no E7.
- Accessible doors come from the [building accessibility directory](https://uwaterloo.ca/accessibility/getting-around/building-accessibility), undated. It says the [RCH](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/jr-coutts-engineering-lecture-hall-rch) entrance closest to DWE is automatic and ramped. It says the [TC](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/william-m-tatham-centre-tc) double doors in front of Arts Lecture Hall and those facing South Campus Hall are automated.
- In the project, use the [building registry](campus-building-registry.md), [sign faces](sign-face-generator.md), [mounting hardware](sign-posts-and-hardware.md) (a written spec only, not built), [placement data](placement-data.md), the [campus survey](../../public/assets/campus.json) of 13 December 2026 and the registry's [directory](../../tools/things/campus-building-registry/directory.json) of 19 December 2026.

The 2018 location plan linked by the project site returned page not found at every address I tried. Positions therefore come from the survey, as described in Coverage.

## Player experience

You get off the train at the University of Waterloo stop with a first lecture in a building you have never seen. A dark slab stands by the path, twice your height, with a ringed question mark near the top. An arrow points ahead to East and Path 3. Another points right to the train and Lot B. Below, a white map shows the ring of buildings and a marked dot where you stand. You turn round, walk in, and at the next junction a matching slab carries on with the same path number.

Closer in, the signs shrink. A narrow marker about head height says you are still on Path 1. Beside the door a gold code, TC, sits over the building's full name in white. Someone who cannot take the stairs finds a narrow sign with a blue wheelchair symbol, an arrow and the name of the entrance that has a ramp.

Drivers get their own signs. At Ring Road a wide low panel splits west from east. At the lot, a green P means visitors can park, and a grey ringed P means permits only.

Look closely and the slabs are objects. Light comes through the gold lattice, the triangles stand in front of a pane, the joints show, and the back of a two-sided sign tells you about the way you came. At night they are lit only by nearby lamps. Hit one with a car and it leans, comes off its base and stays that way.

## Behaviour and numbers

### Sign types

Give each type a profile keyed by the university's own code. Sizes are width by overall height in millimetres, from the drawings above. Height is measured from grade to the higher top corner, except for wall and header signs, where it is the panel height. Depths are not drawn. Use 150 mm for freestanding slabs, from the 147 mm slab already fitted at EXP in [the health site](../../src/health-site.ts), 60 mm for wall and header signs and 80 mm for A5.1 and B2.1. The last two are chosen as the thinnest box that hides an 8 mm anchor and a 12 mm stand-off.

| Profile | Use | Size (mm) | Faces |
|---|---|---:|---|
| A1.1, A1.2, A1.3 | Welcome sign, three slabs | 2,222 × 5,613, 1,778 × 4,800, 1,421 × 4,100 | 2 |
| A1.4, A1.5, A1.6 | Secondary, East Campus and residence site signs | 1,421 × 2,282 | 2 |
| A2.1 | Location sign with one or two codes | 684 × 3,170 | 2 |
| A3.1 | Entrance sign on a wall | 589 × 1,665 | 1 |
| A3.2 | Entrance sign, freestanding | 589 × 2,438 | 2 |
| A3.3 | Entrance sign above a door | 1,955 × 397 | 1 |
| A3.4, A3.5 | East Campus and residence entrances | 684 × 2,438 | 2 |
| A4.1 | Main path sign | 416 × 2,535 | 2 |
| A5.1 | Path marker | 320 × 1,814 | 2 |
| A7.1 | Visitor lot | 937 × 3,148 | 2 |
| A8.1 | Permit lot, on two legs | 2,340 × 1,830 | 2 |
| A9.1 | Pick-up and drop-off plate on a post | 406 × 612 | 1 |
| B1.1 | Path directions | 684 × 3,170 | 2 |
| B2.1 | Accessible or secondary directions | 320 × 1,814 | 2 |
| B5.1, B5.2 | Road directions, wide and narrow, on two legs | 2,340 × 1,830, 1,372 × 1,830 | 2 |
| C1.1 | Directory and map | 684 × 3,170 | 2 |

The A7.1 and A8.1 signs already in [the lots](../../src/streets-lots.ts) are 1,028 mm wide and 3,419 mm high, and 2,548 mm wide and 1,995 mm high. Those are 1.097, 1.086, 1.089 and 1.090 times the drawn sizes. A uniform error near 9 percent points to a photo scale fault, so use the drawn sizes and keep the measured positions.

If a dated photograph with a known scale contradicts a drawn size by more than 5 percent, the photograph wins for that sign. Five percent is chosen because it exceeds the reading error of the small drawings. Until then keep the drawn size. The PSE slab in [the engineering court](../../src/eng-court.ts), 1,012 mm wide with its top at 2,764 mm, and the EXP slab, 669 mm wide with its top at 2,773 mm, match no drawn type. Keep both as named special profiles, `special-pse` and `special-exp`, with their present size and text.

### Slab shape

The top of a slab slopes. Rise divided by width is 0.254, measured from the 684 mm drawing as 174 ÷ 684. Seen from the front, the right corner is higher. The slope belongs to the slab, so from the back the left corner is higher, as Figure 50 shows. For a 684 mm slab the low corner is 3,170 − 174 = 2,996 mm. For 320 mm the rise is 81 mm. For 2,222 mm it is 564 mm. A3.3, A7.1, A8.1, A9.1, B5.1 and B5.2 have level tops.

A dark frame 30 mm wide runs round the slab, with a 25 mm rebate behind it. The base is a plain dark plinth 200 mm high. Gold bands sit in the frame:

- Every sloped slab has a cap band 340 mm deep on 684 mm signs, measured from Figure 50. Scale it by width on narrower signs, with a minimum of 150 mm. For 320 mm the scaled value is 159 mm.
- C1.1 has a foot band from the plinth to a sloped edge 436 mm high at the low side and 610 mm at the high side, from Figure 50.
- B1.1 and A2.1 have taller foot bands, 1,037 to 1,198 mm and 1,246 to 1,408 mm, from the drawings.
- A7.1 has a foot band whose sloped top runs from 690 to 910 mm, from the drawing.
- A3.3 has one band 240 mm wide at its right end. A8.1, B5.1, B5.2 and A9.1 have none.

Each band is an amber pane at the middle of the depth with a 3 mm dark aluminum triangle lattice 20 mm in front of it on each face. The triangles have 76 mm sides and 6 mm bars. Figure 50 shows about eight triangles across the clear width: (684 − 60) ÷ 8 = 78 mm, and 76 mm is already used at EXP. The pane lets through 35 percent of light, chosen so that sky brightens the cap and grass darkens the foot as in the photograph. The Daily Bulletin confirms aluminum and glass for the welcome sign only, so the pane on smaller signs is inferred from the photograph.

### Text and colour

Ask the sign-face generator for every printed face. Use its charcoal `#202327`, yellow `#FFD447` and Inter. The drawings print the slabs as `#333334` and the visitor disc as about `#00A650`, but the installed slab in Figure 50 is close to black, so the generator's charcoal stands. Use `#00A650` for the visitor disc, `#595B5C` for the permit disc and `#0066BC` for the accessible symbol, the last read from a few blue pixels in the entrance drawing. White text is `#F4F4F0`, chosen to stay below pure white in sunlight. Inter stands in for the drawn geometric sans, whose licence I could not confirm.

| Element | Cap height | Rule |
|---|---:|---|
| Building code on 589 and 684 mm signs | 130 mm | Yellow, right-aligned |
| Building code on A3.3 | 120 mm | Yellow, left block |
| Building name | 38 mm | White, right-aligned, line pitch 58 mm |
| Direction word | 63 mm | White, with a 63 mm yellow arrow |
| Destination line | 34 mm | White, line pitch 63 mm |
| Lot name on A7.1 | 105 mm | Yellow |
| Visitor Parking, Permit Parking | 80 mm | White |
| B5.1 and B5.2 lines | 90 mm | White, line pitch 145 mm |
| Path number on A4.1 and A5.1 | 130 and 60 mm | Yellow |
| Street address | 16 mm | White at 70 percent strength |

The direction and destination values come from Figure 50 at 6.3 mm per pixel, calibrated by the 684 mm width and 3,170 mm height. The others are read from the drawings, with an error of about 15 percent. If the generator's fit report says a line is too wide, wrap it at a word boundary, then reduce that element in 2 mm steps to a floor of 75 percent of its cap height. Never squeeze letters. The longest name, William M. Tatham Centre for Co-operative and Experiential Education, takes up to six lines at 589 mm: 6 × 58 = 348 mm. If the text still does not fit, fail the build and name the sign.

Codes and names come from the registry's `display` call at build time. It returns `id`, `name`, `short` and `code` only. Neither the registry nor its directory holds a street address, so this item keeps its own small address table with a source and date for each row, and leaves the line out where there is none. The want line's E7 is a former code. Its sign reads PSE and Pearl Sullivan Engineering, which is the registry's `short`; its full `name` adds Building. Use `short` only where a control photograph or an existing sign prints it, and record that choice. A sign with several codes stacks them in registry order. A sign for a building with no code shows its name only.

### Directions

A direction block has a heading, one to three destinations and a row of symbols. The heading is a campus compass word. Campus north is not true north: Figure 50 calls the way along Path 3 across the tracks East, and that way is 61 degrees clockwise from true north in the survey. The campus grid, as the DC and MC walls record it, is turned 0.466 radians, which is 26.7 degrees. Work out each heading like this:

```
bearing = degrees(atan2(dEast, -dSouth))     // point 40 m along the route
campus  = (bearing + 26.7) mod 360
word    = North 315–45, East 45–135, South 135–225, West 225–315
turn    = campus bearing of route − campus bearing the reader faces
ahead |turn| ≤ 45, right 45–135, left −135–−45, behind otherwise
```

Upper limits belong to the next word clockwise. The 40 m point is chosen to get past the short bends at junctions. The survey cuts one path into several segments, so first join segments of the same name that share an end point. The first segment of Path 1 East, for example, is only 16 m long. If the joined route is still shorter, use its end. Routes behind the reader appear on the other face. List ahead first, then right, then left, as in Figure 50. Right blocks align right. Left and ahead blocks align left.

For destinations take the path name first, then the nearest road or gate the path reaches, then building codes within 60 m of the route in order of distance, to a total of three. The symbols in order are train, bus, green P with lot letters and grey P with lot letters. Show a train or bus only when a stop lies within 300 m along the route, and a lot within 250 m. The distances are chosen so that the control sign lists the ION stop, Lot B and Lot Q as photographed. The observed control text overrides the rule wherever they differ.

### Map boards

The C1.1 map is a 540 by 800 mm white sheet with its bottom edge at 860 mm and top at 1,660 mm, from Figure 50. Its centre is 1,260 mm above the ground. The upper 600 mm is the map and the lower 200 mm is an index of codes and names. Draw it from registry outlines, survey paths and roads, and directory lots, with campus north up.

On main campus use a scale of 1:1,700. The sheet covers 0.540 × 1,700 = 918 m by 0.600 × 1,700 = 1,020 m. In the campus grid Ring Road spans 620 by 923 m, so it fits with 97 m or less to spare on the tighter axis. In Kitchener use 1:600, giving 324 by 360 m around a campus 297 by 124 m. Buildings are dark grey, routes gold and lots lettered. A yellow dot 9 mm across with a dark ring marks this sign's exact position. Names smaller than 5 mm are left out of the map and kept in the index.

A map never shows a building the registry marks as planned as if it were open. Draw it as an outline.

### Accessible routes

B2.1 shows an arrow, the wheelchair symbol, a code and up to three short lines naming the entrance. Place one only where the accessibility directory names a specific accessible door and a step-free route to it exists in the survey. A route is step-free when no part of it has type `steps`. State it as a direction to the door. Never print a slope, width or door state. The registry's own step-free field is empty for every exterior door I checked, so the directory text is the evidence and the matched door is interpreted.

Begin with two. For RCH, stand the sign at (78.0, −14.0) m, pointing to the door at (103.10, −8.41) m, the mapped door closest to DWE. For TC, stand it on the approach to the door at (46.58, 104.99) m, which faces Arts Lecture Hall, clear of the wall sign at (45.76, 103.28) m. Report every other listed building as unresolved until its door is matched.

### Contact and damage

The [hardware spec](sign-posts-and-hardware.md) is not built, so nothing in the game supplies sockets, breakaway bases or a result table yet. Milestone 1 supplies the C1.1 base and the behaviour below itself, behind one small support module that the hardware item can replace later.

**Walking.** The collider is the slab's plan rectangle, 684 by 150 mm for C1.1, added with `physics.outdoor.box`. That call makes four sides, each with a radius of 0.010 m. The player has a radius of 0.300 m, so contact with the front face happens at 0.075 + 0.010 + 0.300 = 0.385 m from the centre plane. On contact the player stops or slides along the face and the sign does not move. Moving residents are not stopped by outdoor boxes: they are pushed out of vehicles only, and their walkways avoid boxes when the paths are built. The placement rule must therefore keep every sign off resident paths, and the coverage script must report any sign whose rectangle comes within 0.3 m of one. A bicycle already stops at an outdoor box.

**Vehicles.** Today a car hits an outdoor box as a fixed wall that never moves. For a sign that can move, register a body with the physics service, hide its static sides from cars with `replaceWorld` and keep the release for each. When the sign has moved, mark the four sides `breached` for walkers and add new ones where the slab comes to rest.

**Results.** Take `impulse` from the physics service's `impact` event. Only record it in the listener and move the sign on the next update, because listeners run one after another in the physics step. These bands are chosen, not measured, and the builder must tune them against the car test:

| Impulse on a freestanding slab | Result |
|---|---|
| Under 800 N·s | Marked, no movement |
| 800 to 4,000 N·s | Leans 2 to 15 degrees in proportion and stays |
| Over 4,000 N·s | Leaves its base plate and falls |

A family 0 car of 1,480 kg at 20 m/s carries 1,480 × 20 = 29,600 kg·m/s, so a square hit is far into the last band.

**Condition and save.** Register the slab, the lattice and the pane with the damage model as `prop` or `glass` parts, using its `metal` and `laminated` profiles. An unknown profile name is treated as masonry with only a warning, so check the names at build time. The damage model saves each part's condition. It does not know about leaning or falling, so this item saves the sign's pose and whether it has left its base under the same sign ID.

Text travels with its slab. Lattices bend with the frame. The pane breaks before the frame does. Two-legged signs lose support one leg at a time. Wall signs detach by their anchors and fall outward. The old building plates and wall markers have no collider, so an adopted wall sign adds one only if it projects more than 100 mm, a chosen limit.

## States and edge cases

- **Startup.** One feature that throws in `setup` stops every feature and the map, and one that throws in `update` is released with everything that requires it. So `setup` must not wait for sign files or throw on a bad record. Load signs afterwards, catch each sign's failure on its own and report it.
- **Loading.** Show nothing new until the slab, both faces and the support are ready, then swap in one frame. The old sign stays visible until that frame. If any part fails, keep the old sign or, where there was none, leave the spot empty and record the failure under the sign's ID. The generator gives up on a face after 8 s.
- **Swapping an old sign.** The old signs are baked into merged geometry and have no switch today. A building marker needs a new `refresh(layout)` on `Architecture` in `src/buildings.ts`, which rebuilds that whole building in one frame. A lot sign or special slab must be drawn through `addOwned` in `src/site.ts`, whose release rebuilds its 56 m cell at the next `updateCells`. Show the new sign in the same frame as the rebuild. The cost of either rebuild has not been measured, so swap at most one building or cell per frame and measure it first.
- **Late results.** Each request carries the page visit number and record revision. If the player has left or the record has changed, release the result without showing it. Retry a failed load once when the page is next entered.
- **Restart.** On stopping the item, release every handle and collider, return each adopted panel to its old owner in the same frame, and keep saved damage. Starting again gives the same signs from the same IDs.
- **Renamed building.** Faces cannot be compiled while the game runs. A new registry revision needs an offline build of the faces that use it, published with a higher record revision. The build must read the current revision of every row before it writes. The slab stays in place, and until the new faces are ready the old text remains.
- **Uncertain door.** If two doors claim the same sign, use the lower ID and report the other.
- **Blocked position.** Keep 0.6 m clear between a slab and any path edge, 1.2 m from a door swing, 0.6 m from a road edge and 1.5 m from a rail edge. These are chosen to leave the mapped route free. If the first position fails, move along the path edge in 0.5 m steps up to 6 m each way. If none works, publish no sign and report it. Wall and header signs are exempt from the door distance but must stay at least 0.15 m clear of the opening. The ten existing lot signs keep their measured positions and are exempt from the edge rule.
- **Sloping ground.** Take the height at the centre and extend the plinth down to the lowest corner, up to 300 mm. Beyond that, use the blocked position rule.
- **Snow and rain.** Give the slab body materials from the material library, because that is where the surface weather layer's wetness and snow appear. The generated faces already respond to both. Snow settles on the top edge and plinth and never hides text. Rain darkens and sharpens reflections on the slab only.
- **Night.** No part gives off light. Lamps, headlights and the moon light it. The pane passes that light through at the same 35 percent.
- **Walls, glass and floors.** A sign belongs to one level and one outdoor area. It cannot be read, focused or hit through a wall, floor or closed door. A clear window lets the player see it but not touch it. A sign under a link bridge uses the ground below, never the bridge deck.
- **Two signs at one spot.** If a C1.1 and a B1.1 fall within 8 m, keep the C1.1, which carries the same directions.
- **Vandalism and removal.** A sign removed by damage leaves its base plate. The game does not repair it unless a later maintenance item asks for that. No such item or hardware interface exists today.
- **Construction.** An active closure from another item can cover a sign. This item offers a `covered` state with a plain dark cloth and does not invent closures.
- **Reduced motion and text size.** Signs do not animate. Focusing a sign uses the close view the game already has, `CloseView.look` in `src/close-view.ts`, which `src/life.ts` opens for an action that carries `inspect`. No sign has such an action today, so milestone 1 adds one for the map sign and later milestones for theirs. The accessible text for a focused sign is its full wording in reading order, through the localized text system. Printed English on the sign itself never changes with the interface language.

## Interfaces

Put runtime code in `src/things/campus-wayfinding-signs/`, scripts in `tools/things/campus-wayfinding-signs/` and exports in `public/assets/things/campus-wayfinding-signs/`.

**Provided**

- `CampusSigns.query(rect)` returns sign records with ID, profile, position, yaw, place ID, faces and state.
- `CampusSigns.read(id)` returns the wording as ordered text, for focus and captions. It does not make residents read signs. No sign is known to perception today. If a later item needs that, it must register a `print` detail, which perception reads within 5 m times its quality and within 60 degrees of the face's normal.
- `CampusSigns.nearest(point, kind)` returns the nearest standing map, entrance or accessible sign on the same level. The room finder, campus tours and quests can use it.
- `CampusSigns.setCovered(id, owner, covered)` takes one owner at a time and rejects a second.
- `CampusSigns.qa` holds the test controls: turn the item off and on, force a full or reduced level, force a load failure, delay a face, switch to a test catalogue, set a damage state, hold residents, vehicles and trains away, list legacy owners, select one sign and, in milestone 4, stand any record at check 1's position. For the clock and weather use what `window.walk` already offers: `freeze`, `step`, `weatherQA`, `environmentQA` and `surfaceWeatherQA`.
- Every method that takes an ID, kind or owner returns a stated failure for one it does not know. None silently does nothing.

**Used from dependencies**

- `requires` lists `campus-building-registry`, `sign-face-generator`, `placement-data`, `material-library`, `level-of-detail`, `world-streaming`, `physics-and-ragdoll`, `damage-model` and `save-state`. All nine exist. The test adapter imports `registerCapture` from `src/things/capture-harness/thing.ts` directly, as other features do, and releases it through `ctx.onCleanup`. `ctx.get` works only for IDs in this list. `sign-posts-and-hardware`, `breakable-street-props` and `street-prop-instancing` do not exist, so do not require them.
- Registry: `display`, `entrances`, `inArea` and place IDs. Never copy a name into this item's data.
- Faces: `compileFace` runs offline only. `acquireFace(request, signal)` loads a compiled face, and its request must match a catalogue layout and carry an `adoption` record with owner, ID, revision of at least 1, visibility and damage from 0 to 1. The owner record `campus-wayfinding-signs` in [owners](../../src/things/sign-face-generator/owners.ts) already has the fields `campus`, `code`, `map`, `accessibleRoute` and `roomOrLot`; the last holds the lot. The generator's present campus panels are 900 × 360 and 600 × 1,800 mm test faces. They are not drawn types. Add this item's profiles as new catalogue entries beside them and leave the four fixtures `uw-dc`, `map-dc`, `uw-phr` and `map-phr` alone. The generator's `campus-map` recipe paints a blank white sheet and takes no vector artwork, so bake the map in this item's own build and fit it as a separate 3 mm panel.
- Hardware: none yet. Use this item's own flat base plate with four anchors for slabs and four anchors for wall signs. Keep the socket names `entrance wall`, `map frame`, `lot` and `path` from the hardware spec in the records, so that item can take over later.
- Placement data: owner `campus-wayfinding-signs`, family `signs`. Inputs go in `tools/things/campus-wayfinding-signs/placements/signs/` and outputs in `public/assets/things/campus-wayfinding-signs/placements/signs/`. Run `node tools/things/placement-data/cli.mjs inspect`, `check` or `build`, followed by the owner and family.

**Existing signs and their new owner**

| Now drawn by | What it draws | Result |
|---|---|---|
| `src/building-plates.ts`, called from `needles-shell.ts`, `science-shell.ts`, `stc-shell.ts` | Sloped plate with code | Adopt as A3.1 |
| `marker` in `src/arts-skin.ts`, called from `arts-skin.ts`, `coutts-skin.ts`, `environment-skin.ts`, `languages-skin.ts`, `optometry-skin.ts`, `psychology-skin.ts` | Wall sign for AL, RCH, EV, ML, OPT, PAS | Adopt as A3.1 |
| `src/eng-court.ts` | PSE slab | Adopt as `special-pse` |
| `marker` in `src/health-site.ts` | EXP, BMH and LHI slab, on main campus | Adopt as `special-exp` |
| `lotSign` in `src/streets-lots.ts`, positions in `tools/streets-lot-details.mjs` | Four permit and six visitor signs | Adopt as A8.1 and A7.1 |
| Lettering on MC, M3, QNC, RCH, PAC and other walls | Large building letters | Keep with the building's own item |
| `src/stations.ts` | Shelter and platform signs | Keep with the station |
| Markers in `src/ec-three.ts` | Interior signs | Keep with the interior |
| `src/park-pavilions.ts` | Park marker | Keep with the park |

Give each old call a stable panel key and a guard that asks whether that key is adopted. The guard must default to the old sign, because `tests/exterior-signs.test.mjs` builds `Architecture` with no features running. Do not delete the old functions in this item, because they are the fallback. Some markers are drawn only in a building's near version, so count owners with the building near.

Colliders differ. The building plates and the skin markers have none. These do, and their callers throw away the four sides that `physics.outdoor.box` returns, so adoption must keep them:

| Sign | Collider today |
|---|---|
| PSE slab | 0.273 × 1.071 m, 2.66 m high |
| EXP, BMH and LHI slab | 0.67 × 0.149 m |
| Visitor lot | 1.039 × 0.219 m, 3.668 m high |
| Permit lot | 2.55 × 0.145 m, 2.24 m high |

`Bounds` has no remove call. Setting `breached` on a side turns it off for walkers and the camera but not for cars, so also hide it from cars with `replaceWorld`. The PSE slab also prints E5, RoboHub and IDEAs Clinic, and several marker titles and part of the EXP text are written in the code and not taken from the registry. Compare each with the registry before adoption and report any difference.

Keep the poster atlas entries, including the `blade` keys in `public/assets/signs.json`. The tests that touch this code, all in `tests/` and ending in `.test.mjs`, are `exterior-signs`, `engineering`, `health`, `streets`, `stations`, `ec-three`, `arts`, `coutts`, `environment`, `languages`, `optometry`, `psychology`, `psychology-survey`, `science`, `stc` and `needles`. Also run `tools/things/sign-face-generator/milestone.test.mjs` and `tools/things/campus-building-registry/registry.test.mjs`. They must pass with the item off and on. `tools/streets-lots.mjs` and `tools/streets-lot-details.mjs` keep writing lot positions into the campus survey, and this item reads them from there.

**Works with later items.** Parking rules, tickets and gates belong to the parking items. Traffic regulation signs on Ring Road belong to the traffic sign items. The four colleges keep their own sign styles with their building items. Laurier's signs belong to `laurier-campus-grounds`.

## Coverage

I queried the registry, directory and survey files with a short script on 24 December 2026. The output that matters was:

```
doors 197 codes 52 groups 179
densest outdoor 150 m: 41 groups, centred on (-138, -186) by QNC
health-sciences coded UW buildings 3: IA IHB PHR
numbered paths m: 1W 317, 1E 340, 2W 100, 2E 635, 3W 295, 3E 567
lot posts: permit A B R L, visitor H N X M HV C
```

The 197 doors are mapped exterior doors of coded university buildings, including SLC. Doors of one building on the same wall within 12 m share a sign, which gives 179 entrance positions. Leave out a position if its door is locked to staff, a service door or an exit. Report that reduction. Do not guess doors for coded buildings with no mapped exterior door.

| Set | Count | Rule |
|---|---:|---|
| Entrance signs, Waterloo | 179 | Door groups above, as an upper limit |
| Entrance signs, Kitchener | 3 | PHR, IHB, IA, one each |
| Map boards, C1.1 | 8 | Path 3 at the tracks, Alumni Lane at (−221.6, −308.2), Two Row Path at (163.2, 134.0), the south end of the ION stop near (98, −316), East Gate at (−612.9, −530.6), West Gate at (−669.5, −502.3), Path 2 East at (384, −361), one in Kitchener |
| Path directions, B1.1 | 6 | (19.8, 5.6), (−174.6, −184.5), (−153.7, −176.7), (287.8, −78.7), (139.1, −226.4), (−293.7, −463.5) |
| Main path signs, A4.1 | 6 | Outer ends of the six numbered path halves |
| Path markers, A5.1 | 17 | Every 100 m, at least 40 m from the far end: 2 + 3 + 0 + 5 + 2 + 5 |
| Road directions, B5.1 or B5.2 | 6 | Two approaches at each Ring Road junction: University Avenue (232.0, 141.6), Transit Plaza Road (7.6, −396.4), North Campus Road (−316.0, −452.3) |
| Lot signs | 30 | 10 existing, 6 more visitor, 11 more permit, 3 in Kitchener |
| Welcome sign | 1 | Three slabs, near (225.5, 115.0) by University Avenue, `inferred` |
| Secondary site signs, A1.4 | 2 | East Gate and West Gate |
| Accessible signs, B2.1 | 2 | RCH and TC |

The sum is 179 + 3 + 8 + 6 + 6 + 17 + 6 + 30 + 1 + 2 + 2 = 260 sites and 262 slabs, since the welcome sign has three.

The positions listed for map boards, path directions and road directions are points on a path, road or gate, not places for a slab. The clearance rule in States and edge cases moves each sign beside its point. Worked out for the junction at (19.8, 5.6), it gives (15.84, 6.99). The point (222, 132) first chosen for the welcome sign lies 5.2 m inside Ring Road; (225.5, 115.0) is the nearest place I found with about 3.6 m of clearance.

The further visitor lots are A, B, Q, W, D and OV. The further permit lots are K, O, T, CLV, UWP, J, S, V, ECH, E and CIF. Lots A and B keep their permit sign and gain a visitor sign, because the directory lists both uses. The existing HV sign has no matching lot in the directory. Keep its text as already modelled and list it for review. The four college lots and the School of Architecture lot in Cambridge are left out. In Kitchener use Lot 1, Lot 3 and the Innovation Arena lot.

Label each position. `observed` needs a dated photograph or an existing measured sign. `interpreted` means the sign type and place are supported but the exact spot is fitted. `inferred` means the rule placed it. Only the Path 3 map sign and the adopted signs start above `inferred`. The Path 3 sign is `interpreted`. Its photograph shows the text, the fence and the rails, and I fitted (17.5, −410.5) m from them.

I found no photograph of these signs at the Health Sciences Campus. All seven sites there (3 entrances, 1 map, 3 lots) are `inferred` from the approved Phase 4. They are published as records only, because that campus is about 4 km from the centre of the playable circle and outside it. If a dated photograph shows a different sign, build what it shows. The hardware spec asks for separate Kitchener evidence, and this label meets that request openly.

Supply A2.1, A1.5, A1.6, A3.3 and A9.1 as finished profiles with no placement until evidence names a site.

## Art direction

Model the slabs in Blender from a script and export GLB. Folded aluminum has 2 mm bends, visible seams at the two edges, countersunk screws on the service side and a 4 mm shadow gap above the plinth. The frame, plinth, lattice, pane, printed face and map sheet are separate materials, so each can bend, break and weather by itself. Bodies have a satin powder coat with roughness 0.55, chosen to give the soft edge highlight visible in Figure 50.

Match Figure 50 first: near-black slab, bright cap, darker olive foot, thin white type, and a map that reads as paper at a distance and as real buildings up close. Render the C1.1 slab beside the approved STOP comparison panel from the sign-face generator and beside the existing PSE slab under the same light.

Wear is light. The signs date from 2020. Use the generator's wear buckets, plus splash dirt on the lowest 300 mm and slight fading on south faces.

**Budgets.** Follow the hardware limits of 8,000, 2,000 and 500 triangles for a whole sign at the full, middle and far levels. Change level at 25 m and 70 m. With the player's 55 degree outdoor lens and 900 px height the focal length is 450 ÷ tan(27.5°) = 864 px. A 3,170 mm sign is therefore 110 px tall at 25 m and 39 px at 70 m, and the 76 mm lattice cell is 2.6 px and 0.9 px. The lens widens when the player runs, which only makes signs smaller. The generator allows a face with its support 8,000, 2,000 and 500 triangles when its longest side is over 500 mm, so the slab must share that limit with its faces.

All the limits below are chosen, and none has been timed. The generator draws each face as its own mesh and material and always keeps its full level, so it does not meet them by itself. Merging the far signs and building the far atlas are work for this item. Measure one sign in milestone 1 and the worst view in milestone 4 before relying on them.

Allow 6 full, 14 middle and 27 far signs in the worst view. That is 47, covering the 41 densest entrance groups and six others. Triangles are 48,000 + 28,000 + 13,500 = 89,500. Count the welcome sign as three.

Colour draws are 6 × 2 for near bodies and faces, 14 for middle signs and 8 for far signs merged by map cell: 12 + 14 + 8 = 34. Allow the same again for shadows. Panes at the near level add up to 6 transparent draws, giving 40.

Hold at most 12 near face masks of 1,024 px, 12 × 1.398 = 16.8 MB. Give each 256 m map cell one 1,024 px far atlas of 64 tiles, each 64 × 256 px: 64 × 64 × 256 = 1,048,576 = 1,024². Four cells take 5.6 MB. The total is 22.4 MB. If a cell needs more than 64 faces, start a second atlas and count it. A far tile gives 256 px for a middle or far sign, which is at most 110 px tall. Unused near masks are released after 10 s.

## Milestones

```json
[
  {
    "title": "The Path 3 map sign, exact and solid",
    "goal": "Build the slab, lattice, pane, face and baked map pipeline and stand one finished C1.1 sign beside Path 3 at the tracks, with the photographed wording, contact, its own lean, fall and save, night light, full and reduced levels, load failure handling, the focus action, the QA controls and the capture harness adapter with its ready gate and contact event."
  },
  {
    "title": "Building entrance signs and adoption of the old markers",
    "goal": "Build the A3 profiles and the two special slabs from registry names, deliver the building refresh and the owned site drawing that swap signs without doubles, adopt the existing building markers including PSE and AL, and add a new sign at TC, which has none today."
  },
  {
    "title": "Paths, accessible routes, Ring Road and lots",
    "goal": "Build the direction rule and the path, accessible, road and lot profiles, adopt the ten lot signs, and place the junction at Two Row Path, the RCH and TC accessible signs and the Ring Road and lot sets."
  },
  {
    "title": "Every campus site, including Kitchener",
    "goal": "Publish and show all remaining entrances, maps, gates, path signs and lots on main, north and east campus, publish the seven Health Sciences Campus sites as records with a QA stand to view them because Kitchener is outside the playable world, and deliver evidence labels, a reported list of gaps, and the worst view inside a measured budget."
  }
]
```

## Acceptance checks

Run the game on Ralph in local Chrome at 1,440 × 900, scale 1, with new storage, muted audio and the default avatar. Unless a check says otherwise, set 6 October 2026 at 13:00 Toronto time, clear weather, seed 1, with residents, vehicles and trains held away through the milestone 1 QA controls. Positions are metres east and south. `walk.go` takes east, south, yaw and downward pitch. Set date, weather and randomness through the capture harness case fields `when`, `sky` and `seed`; replacing `Date.now` alone does not set the game clock. Milestone 1 registers a harness adapter, `campus-wayfinding-signs`. Its `ready('ready')` serves the wait gate `campus-wayfinding-signs/ready`, which passes only when the fixture's listed sign IDs are shown. Time 0 starts after that gate. Its `observe` returns a `contact` event with the sign ID. Neither exists today, and no other feature supplies them. Player views use the game's own lens, 55 degrees outdoors. The harness's fixed cameras are independent and have a 56 degree vertical field of view. Heights below are above the ground beneath the target unless a check says world heights; the harness takes world heights, so add the ground height when writing the case. The author could not run these on the writing computer. The builder must confirm each view before relying on it and correct any pose that is blocked.

1. **Milestone 1, normal view.** Use `walk.go(14.41,-407.79,-1.071,0.06)`. The sign centre is (17.5, −410.5) with yaw −1.071, so the way it faces the reader is (−0.88, 0.48). The pose is 4 m back and 0.9 m to the reader's right: 17.5 − 3.52 + 0.43 = 14.41 and −410.5 + 1.92 + 0.79 = −407.79. At 0 s capture the player camera. Require, from top to bottom, the ringed question mark, an up arrow with East, Path 3, Phillip St. and a bus, then South with a right arrow, a train and grey P with B, then a left arrow with North, East Campus and green P with Q, then the map. Compare with Figure 50. Require width 684 mm, corners 3,170 and 2,996 mm, and map edges 860 and 1,660 mm, all within 5 mm, read from the exported mesh.

2. **Milestone 1, wide view.** At 1 s put the camera at (5, −400), 4 m up, looking at (17.5, −410.5), 1.6 m up. Show the slab, path, fence line and tracks together. Require the plinth in contact with the ground at all four corners, at least 0.6 m to the path edge and 1.5 m to the rail edge. The survey query gives a nearest path edge of 1.6 m from the centre. Then move the camera to the opposite side and require a mirrored slope with the left corner higher.

3. **Milestone 1, edge case.** From rest at the pose moved to 4 m directly in front, (13.98, −408.58), hold W until the event `contact` or 6 s. Require the player centre to stop 0.385 m from the slab's centre plane, within 0.02 m, with no damage. Repeat from check 1's pose. The path passes 0.900 − (0.342 + 0.010 + 0.300) = 0.248 m clear, so require no contact. Then force a face load failure, reload the page and require an empty spot, one recorded failure, no console exception, and every other feature and the map still running. The forced failure must be a harness fixture or a stored QA setting that is read at setup, because a value set on the page is lost on reload. Delay the face, leave the page, let it finish and require zero visible or retained parts.

4. **Milestone 1, damage and light.** The hardware spec's vehicle fixture and result table are not built. Use the existing car test in `walk.bodyLab` (`src/things/physics-and-ragdoll/car-lab.ts`) with a free car of family 0, 1,480 kg, at 20 m/s against the slab, centred. The lab places cars relative to the player's position when it opens, so open it 15 m to the side of the car's path and give the car a clear run-up. Require a slower vehicle, a sign that is bent or released as this item's own result bands in Contact and damage give, both faces still attached, and the same state after save and reload. Reset, set 21:00 and rain, and require no light from the sign itself: with every lamp, the sky and the moon turned off, its pixels are black to within 1/255.

5. **Milestone 1, detail levels.** At distances of 25 and 70 m along the reader's line from the sign, capture the automatic level and forced full detail from the same frozen pose, plus one 60 m high view looking down. The 25 m line is clear in the survey. At 70 m a tree at (−30.15, −385.67) and a bench at (−11.58, −395.70) lie within 1.5 m of the line, so add a second 70 m view on a bearing where the builder confirms the whole sign is visible. Exclude nothing. Require a difference of at most 2/255 per channel at every pixel and no change in outline coverage. If it fails, move the changeover distance outward and recompute the budget.

6. **Milestone 2, normal view.** Use `walk.go(42.78,106.31,-1.1255,0.06)` for the TC doors that face Arts Lecture Hall. The door is (46.58, 104.99) with yaw −1.1255 and is 2.85 m wide. The sign centre is 1.90 m to the reader's left of the door centre at (45.76, 103.28), which leaves 1.90 − 1.425 − 0.295 = 0.18 m between the sign and the opening. At 0 s require a gold TC, the full registry name in white over at most six lines, the street address only if this item's address data has a sourced one, a sloped cap and one sign only. Letters must be right-aligned within 2 mm. The builder must confirm that this stretch of wall is solid; if it is glass, use A3.2 beside the approach and record the change.

7. **Milestone 2, wide view.** Use the registry spec's pose `walk.go(161.7463,-362.6071,-2.645226,-0.04)` and its wide camera from (151, 24, −383) to (178, 14, −340), given as east, height, south in world heights. Require the slab to read PSE, with no E7 anywhere on this item's records. Turn the item off and on through the QA controls, using `walk.freeze` and `walk.step` to capture each side of the swap on consecutive frames. Require one slab in every frame and one active collider after each swap. This needs the owned site drawing that milestone 2 delivers. Record the time of the frame that rebuilds the site cell.

8. **Milestone 2, edge case.** List all legacy panel keys. The list must include the callers in Interfaces and every key must have exactly one visible owner. Force one adopted sign to fail and require its old version to stay. Faces are compiled offline, so build a test catalogue in advance with one changed name and a higher record revision, switch to it through the QA controls, delay the new face by 2 s and require the old text until the swap. Run every test file named in Interfaces with the item off and on.

9. **Milestone 3, normal view.** Use `walk.go(18.44,10.16,0.466,0.06)` for the B1.1 sign at (15.84, 6.99), yaw 0.466. That centre is 1.08 m from the edge of the nearest path, and the slab's end is 0.74 m from it. Bearings are taken from the junction point (19.8, 5.6), not from the sign. The reader faces (−0.449, −0.893), campus north. Two Row Path has a 40 m bearing near −40 degrees: −40 + 26.7 = −13.3, North, ahead. Path 1 East runs from (19.8, 5.6) towards (42.8, −18.7): atan2(23.0, 24.3) = 43.4, and 43.4 + 26.7 = 70.1, East, right. Path 1 West first runs to (24.7, 46.1): atan2(4.9, −40.5) = 173.1, and 173.1 + 26.7 = 199.8, South, behind. Require North and East blocks on the front and South, naming Path 1 West, on the back.

10. **Milestone 3, wide view.** For Lot H use `walk.go(83.10,354.63,-1.913,0.06)` with the sign at (88.11, 355.46), yaw 4.37. Add a wide camera at (76, 346), 5 m up, looking at the sign. Require a green P, H-Lot, Visitor Parking, a width of 937 mm, a height of 3,148 mm, unchanged position and a single collider. Then view permit Lot A at (382.71, 151.52), yaw −0.7, and require the grey ringed P, Permit Parking and two legs.

11. **Milestone 3, edge case.** At RCH place a camera 4 m in front of the B2.1 sign at (78.0, −14.0), 1.6 m up. Require the wheelchair symbol, RCH and an arrow that matches the rule for the door at (103.10, −8.41). Check that the route has no `steps` segment. In the survey it runs along Path 1 East to (100.8, −2.9) and then by a connector to (101.67, −7.54); the `steps` part of Path 1 East starts at (109.07, −6.46), past the door. If it has one, the sign must be missing and reported, and that counts as a pass. At TC require the arrow to lead to the door in check 6. Block a B5.1 position with a test box and require a move of at most 6 m or a reported gap.

12. **Milestone 4, Kitchener records and signs.** The Kitchener campus lies outside the playable circle today: `insideWorld` in `src/geo.ts` reaches at most about 1,520 m from (−21.24, 30.51), so `walk.go(3465.80,1988.95,…)` is refused and no ground loads there. Check it in two parts. First, read the published records with the placement tool and require all seven sites, each `inferred`, with IHB at (3466.63, 1984.93), yaw −0.425, linked to the registry's candidate door at (3470.89, 1985.21), and the reported gap that this door's level and yaw are unknown. Second, use the milestone 4 QA stand, which shows any record on the main campus at check 1's sign position with the Path 3 sign hidden. From check 1's pose, show IHB, PHR, IA and the Kitchener map in turn. Require IHB with Integrated Health Building, the full slab, and a map dot at the record's own Kitchener position, not at the stand. Require that the game spawns no Kitchener sign geometry. Viewing them in place waits for a later item that extends the playable world.

13. **Milestone 4, coverage.** Run the coverage script over every published cell in both orders. Require the counts in Coverage or a listed reason for each missing site, at most 260 sites, unique IDs, a registry or directory link on every sign, no closed door signed, no pair of slabs overlapping and no slab on a road, rail or path. The ten adopted lot signs are exempt from the last rule and are listed with their clearance, because the measured Lot H and Lot X signs stand 0.15 m and 1.19 m inside the nominal width of a service drive. No text may contain E7, HLTH or a planned building shown as open.

14. **Milestone 4, performance.** Stand at (−138, −186), an outdoor point near QNC, 0.95 m from Path 2 East, where 41 entrance groups lie within 150 m. Look in eight directions 45 degrees apart. At each, compare the item off and on over 30 frames after 10 warm frames, using the frame time, calls and triangles measured directly around one render with a pixel readback. `walk.info()` already gives `ms`, `calls` and `triangles`; the readback timing and the off switch come from this item's QA controls. Require at most 40 extra colour draws, 34 extra shadow draws, 89,500 extra triangles per pass, 22.4 MB of textures and a rise of at most 0.8 ms in the median. The time limit is chosen as 5 percent of a 16.7 ms frame. None of these limits has been measured, so record the figures without the item first, and if a limit fails, report the measured value before changing it. Repeat the detail comparison of check 5 in the busiest direction with all signs at once. Leave the area and require every handle released within 10 s.

## Out of scope

- Room plates, indoor directories and floor maps belong to `room-plates` and `indoor-floor-maps`.
- Large wall lettering and donor names belong to each building's item.
- ION and GRT signs belong to the station and stop items. Street name and traffic signs belong to their own families.
- Pay stations, gates, permits and enforcement belong to the parking items.
- Digital displays belong to `campus-digital-displays`. The university's design begins with static signs.
- Temporary event signs, which the design system also shows, wait for the event items. The profile list leaves room for them.
- The Stratford and Cambridge campuses are outside the map area of this item.
- The Two Row Path's artwork and Indigenous place naming are not redrawn here. Signs print the path name and nothing more.
