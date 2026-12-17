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
| Beam soffit above landing | 2.81 m | 2.78 m |
| Red station | 84 x 117 mm, centre 1.09 m | the same |

This replaces the 130 mm estimate in sector-0_-1-model-placement, which scaled
across the foreshortened direction only.

## Inferred

Projection (28 mm), 2 mm travel, finish, pier depth, the red station's depth and
type, arm lengths, opening (3 s), hold (5 s) and closing times. The marking on the
control cannot be read. Only its pale band and dark line are modelled, with no
lettering. Both leaves open under power; the photograph shows arms on both. They
swing into the vestibule because the scissor arms are on the museum side.

## Known differences

The photograph has glazing over the beam and dark block on the right wall. The game
has plain white panels there. It also shows a low heater under the tall window.
The 2021 distancing notices on the doors are left out as temporary.

## Reuse

- `childadded` listeners share one event object in three.js. Adding to a room inside
  one clears `event.child` for the next listener. Defer with `queueMicrotask`.
- The `press` motion reaches a control .86 m up. Stand .46 m from the wall and
  .276 m to its left. The fingertips land within 5 mm of a face 28 mm proud.

Rebuild with `blender --background --factory-startup --python-exit-code 1 --python
tools/door-control.py`. Three parts, 1,936 triangles, 7 draws. Tests are in
`tests/door-control.test.mjs`.
