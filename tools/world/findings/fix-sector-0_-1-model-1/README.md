# Round door control at the EIT north entrance

Installed on the museum side of the inner north doors in the Domtar foyer. The
earlier square plate was proposed for Engineering 3 and is not used.

**Engineering 3 stays unknown.** Waterloo lists an automatic entrance there, but
no photograph of its control or wall has been found. Nothing is placed in E3.

## Sources

- Earth Sciences Museum virtual tour, 2021 edition, capture day unknown.
  <https://uwaterloo.ca/earth-sciences-museum/programs-and-tours/virtual-tour-earth-sciences-museum>
  Panorama R0010048, front face:
  <https://storage.net-fs.com/hosting/6282594/0/media/panorama_D27AB276_C732_3024_41D3_AE2086DD61E8_0/f/0/2_2.jpg>
- Waterloo's EIT accessibility page confirms the entrance facing DC, not the hardware.
  <https://uwaterloo.ca/accessibility/getting-around/building-accessibility/centre-environmental-information-technology-eit>
- No newer view of this doorway was found on 2026-12-17. Camden's CM-60 sheet
  and manual returned 410, so no maker or catalogue section is claimed.

## Measurements

The 90 degree cube face was solved for camera height (1.26 m) and wall angle. A
2.1 m leaf height gives a pair 1.70 m wide against 1.71 m on the plan, so the two
scales agree.

| Item | Photograph | Built |
| --- | --- | --- |
| Control diameter | 143 to 149 mm | 152 mm, nearest common size (6 inch) |
| Control centre above landing | 0.86 m | 0.86 m |
| Pier width | 0.267 m | 0.269 m |
| Pier face ahead of the doors | about 0.16 m | 0.16 m |
| Beam soffit above landing | 2.78 to 2.80 m | 2.785 m |
| Red station | 84 x 117 mm, centre 1.09 m | the same |

This replaces the 130 mm estimate in sector-0_-1-model-placement, which scaled
across the foreshortened direction only.

## Door operator

The first version chose the elbow's side from a sign that flips when the shoe
passes the spindle, so both arms snapped across at about 50 degrees. Each elbow
now stays on its hinge side for the whole swing. In the closed photograph the
left arm lies flat under the housing, from about .18 to .37 m from the hinge.
Putting spindle and shoe both .38 m from the hinge reproduces that fold.

| 60 fps, powered cycle | Before | Now |
| --- | --- | --- |
| Largest elbow step | 451 mm | 1.32 mm |
| Bend changes sides | yes | never, 733 frames on both leaves |
| Nearest solid: housing, door | not checked | 8.8 mm, 7.8 mm |
| Lowest arm above the landing | not checked | 2.01 m |

`motion.csv` has every frame and `clearance.json` every gap. Recreate both with
`TRACE=/some/dir/trace.csv node --test tests/door-linkage.test.mjs`. Hand opening
starts earlier (1.72 m and 2.62 m away) so a runner never reaches a moving leaf.

## Lobby details from the same panorama

The front, right and back faces were solved together. Window feet, plan line and
pier agree within 3 cm.

| Item | Photograph | Built |
| --- | --- | --- |
| Beam face above landing | 2.78 to 2.99 m | 2.785 to 2.985 m, was .34 m deep |
| EXIT sign | .31 x .22 m, centre 2.875 m | the same |
| Upper glass | z 57.16, x -21.78 to -18.69 | plan line z 57.16, x -21.67 to -18.49 |
| Block wall face | x -19.86 | x -19.862, plan shows -19.69 |
| Block course | about 83 mm | 83 mm |
| Heater | top .385 m, front z 57.54, six feet | the same |
| Step lights | .215 m across, .29 m up | the same |

The landing had no floor for 1.1 m in front of the window. It is now drawn.

## Tall window, soffit and brick return

Measured in the same panorama from the same solved camera. The two upright bars
come out 1.658 m apart against 1.656 m for three equal panes on the plan. Their
absolute position is up to 8 cm left of the plan, which is the size of the error
to expect at this end of the picture.

| Item | Photograph | Built |
| --- | --- | --- |
| Lower divider above landing | 2.11 to 2.14 m | 2.12 m |
| Middle divider | 3.22 to 3.29 m | 3.25 m |
| Upper divider | 4.37 to 4.43 m | 4.39 m |
| Divider span | wall to pier, behind it at the right | -26.945 to -21.977, the whole bay |
| Divider face and depth | 56 to 83 mm, about .13 to .25 m | 62 mm, .19 m |
| Window head | 5.67 to 5.78 m | 5.785 m, unchanged |
| Soffit light | .64 to .74 by .63 m, centre -24.5, 56.15 | .65 m square, the same |
| Brick return ends | 59.72 at the floor, 59.85 higher up | 59.722, the plan's wall end |
| Brick | 63 mm courses, 198 mm bricks | 63 by 200 mm |

Before this the bay had one divider at 2.06 m. The dark line near 3.24 m was the
skirting of the floor above, drawn across the glass. That skirting, the floor edge
behind it and 2.4 m of guard panel in front of the brick are gone. An invisible
stop keeps the guard's old line.

The soffit outside was bare stone and rendered dark. It is now pale plaster at
5.855 m. Average colours: photographed soffit 160,180,189 and drawn 170,172,171.
Photographed return 159,153,145 and drawn 158,147,130.

A white column beside the ramp was the end post of a low block wall. The photograph
puts the wall's ledge .98 m above the landing, so the post stops there and the
block is grey.

## Inferred

Control: projection (28 mm), 2 mm travel, finish, pier depth, the red station's
depth and type, and opening, hold and close times. The marking cannot be read, so
only its pale band and dark line are modelled. Both leaves open under power; the
photograph shows arms on both. They swing into the vestibule because the arms are
on the museum side.

Operator: equal 300 mm links, shoe bracket, spindle depth and everything about
the open pose. The photograph only shows the doors shut. Heater: depth, slot
pattern and right end, hidden by the pier. EXIT: case depth, single face, wall
mount. Third step light and the block wall's thickness.

## Known differences

- The photographed right arm is paler, with its spindle nearer the jamb. Both are
  built as a mirrored pair.
- The real foyer ceiling meets the top of the windows, about 5.8 m up. The game's
  is about 1 m higher, with a white step down to the window.
- Mat: the photograph has a dark runner 1.70 m wide from the doors back to about
  z 64.06, 4.7 m long. The game's mat reaches z 60.34, 1 m past the doors. The tour
  was taken in snow, so the runner may be seasonal. Left as it was.
- The periodic table runs from z 61.9 to 67.9 in the photograph and 59.45 to 65.79
  in the game. It hides the last .28 m of the brick. The timber panel between
  z 59.9 and 60.95 is missing. Moving both affects the ramp, so they are left.
- The same brick outside is drawn larger and more orange than the return, because
  it uses the shared wall finish for the whole building.
- The game's outer vestibule glass also rises two storeys, so there is a second
  pane behind the upper glass over the doors.
- The plaque and sanitiser on the block wall, the louvred box on the brick return
  and the wall socket are left out. The plaque's small second line cannot be read.
- The 2021 distancing notices are left out as temporary.

## Outside the doors

Grass is visible across the opening in both walking directions. The north sector
walk repair already records the 1.29 m gap in the EIT paving. It belongs there and
nothing outside was changed here. Exterior doors and sills are untouched too.

## Reuse

- `elevation` in `eng-earth-shell.ts` takes a list of divider heights for one bay.
  Other bays keep the generic transom rule.
- `perimeter` takes a test for edges that should have no skirting, for glass that
  runs past a floor.
- The shared brick image draws 80 by 257 mm bricks. Scale its coordinates to suit.
- `childadded` listeners share one event object in three.js. Adding to a room inside
  one clears `event.child` for the next listener. Defer with `queueMicrotask`.
- The `press` motion reaches a control .86 m up. Stand .46 m from the wall and
  .276 m to its left. The fingertips land within 5 mm of a face 28 mm proud.

Rebuild with `blender --background --factory-startup --python-exit-code 1 --python
tools/door-control.py`. Three parts, 1,936 triangles, 7 draws. Tests are in
`tests/door-control.test.mjs`, `tests/door-linkage.test.mjs` and `tests/domtar-lobby.test.mjs`.

## Upper floor edge at the tall window

The opening over the lobby stopped at z 57.140, 8 mm inside the glass plane at
57.132. That left a strip of the level 1 ceiling (2.986 m above the landing) and
of the level 2 floor (3.191 m) across all three panes, seen as a thin line when
looking up from the heater and back in through the canopy. The museum panorama
shows clear glass between the first and second dividers at that height.

The opening now ends on the glass plane from the brick return (x -26.94) to the
east jamb, and the brick starts on the same plane. Because an opening that
touches the outline does not triangulate cleanly as a hole, it is cut into the
edge of both plates instead. Plate areas match outline minus openings on both
levels (2768.2 and 2796.4 m2). The 5 mm of plate west of x -26.94 sits inside
the brick. The vestibule plate east of x -21.811 is unchanged.

`tests/domtar-lobby.test.mjs` samples the generated plaster and tile triangles
every 21 mm across the bay at five depths, both jambs included, and requires
intact plate at eight points beside the opening and over the vestibule.

Not part of this: a faint horizontal line sits at a fixed screen row (about
three quarters down) in captures of any view. It does not move with the camera.
