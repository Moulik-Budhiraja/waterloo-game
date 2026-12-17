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
  is about 1 m higher, with brick and white bulkheads between.
- The game's outer vestibule glass also rises two storeys, so there is a second
  pane behind the upper glass. The soffit seen through it is darker than the real one.
- Window mullions sit up to .3 m from the photographed ones, and the transom heights differ.
- The left wall is tan brick in the photograph and white in the game.
- The DOFASCO Entrance Foyer plaque, hand sanitiser and wall socket are left out.
  The plaque's small second line cannot be read.
- The 2021 distancing notices are left out as temporary.

## Reuse

- `childadded` listeners share one event object in three.js. Adding to a room inside
  one clears `event.child` for the next listener. Defer with `queueMicrotask`.
- The `press` motion reaches a control .86 m up. Stand .46 m from the wall and
  .276 m to its left. The fingertips land within 5 mm of a face 28 mm proud.

Rebuild with `blender --background --factory-startup --python-exit-code 1 --python
tools/door-control.py`. Three parts, 1,936 triangles, 7 draws. Tests are in
`tests/door-control.test.mjs`, `tests/door-linkage.test.mjs` and `tests/domtar-lobby.test.mjs`.
