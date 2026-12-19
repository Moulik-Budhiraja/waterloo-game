# Campus path lights, repair

Checked 17 December 2026 against the City of Waterloo aerials: [spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Current/MapServer) (layer 9) and the [archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) (44 spring 2026, 43 summer 2025, 42 spring 2025, 8 August 2023, 9 2022). Positions are x, z in game metres, good to about 0.2 m.

## Trees by the letters

The mapped trees at (36, 38) and (28, 38), 15.8 m and 18.8 m tall, do not exist. Both points are bare bed in spring 2026 with no trunk shadow. They were replaced in place by the two young trees that stand in pale mulch rings, at (28.6, 39.6) and (29.9, 31). Heights of 5.4 m and 4.9 m are estimates from the August 2023 shadows. Summer images before 2026 show a third small plant near (35, 36.5). It is absent in spring 2026, so it is not modelled. A height cap in src/trees.ts that only hid the size of the phantom pair was removed.

## Pride route

The route ran 2.4 m east of the stripes, through the lamp pier and tables. It now follows the stripe centre line and carries straight on north between the beds of the next court to the diagonal walk at (15.31, 54.2). It stays more than 0.6 m from every bed.

## Court north of the stripes

The game had three flower beds here 1 to 2.5 m out of place, one of them across the route, and two people seated where no furniture was built. Rebuilt from spring 2026, checked against spring and summer 2025:

- One concrete slab between a west bed and an L-shaped east bed. One table with a bench on each side, one single bench by the west bed and one young tree.
- All are measured from the painted path, as the main court is. The 2026 image sits 0.45 m east and 0.2 m south of the game's paint.
- The single bench casts one line of shadow in spring 2025. The backed bench by the stripes casts two, so this one is taken as backless.
- A band of striped pavers crossed the court and the umbrella terrace. The 2026 aerial shows plain paving at both, so it was removed. The striped north-south and diagonal walks are real and unchanged.
- Six more people sat in midair round the umbrella masts. They now use the loungers.

Inferred: yellow frames, hedge height of 1 m, low plant heights, tree height of 4.2 m and species. Three or four small dark squares along the east edge of the west bed show in every image and are not identified or modelled. The feet of the table set have packing up to 27 mm thick because the ground grid twists there.

## Two Row Path by the letters

The pier at (37.10, 36.70) stood 78% on paving. The lamp was right and the ground was wrong. A painted strip for the walk began beside the bed, and its round end pushed the edge up to 0.9 m too far west. It now starts past the bench wall.

Edges were read from the brightness of the aerials every 2 m, as distances from the mapped centre line:

| Image | West edge | East edge |
| --- | --- | --- |
| Spring 2026 | 3.20 to 3.30 m | 3.00 to 3.15 m |
| Spring 2025 | 2.95 to 3.05 m | 3.20 to 3.30 m |
| Summer 2025 | 2.75 to 2.95 m | 3.25 to 3.45 m |

All three give a walk 6.2 to 6.3 m wide. The whole image shifts by 0.2 to 0.4 m between years, and the piers shift with it. The lamps came from spring 2026, so the edges do too. Allow 0.2 m.

- West edge: 3.22 m out, from the wedge seat to the bench wall. Paving is now 0.62 m from the pier centre. The aerial shows 0.5 to 0.6 m.
- East edge: the mapped lawn began 1.5 to 2 m too far back. It now meets the edge of the route from (23, 4) to the cross walk at (67, 62).
- The striped pavers were painted about 1 m west of the walk. They now cover it edge to edge.

Not changed: the bench wall and nearest wedge seat sit about 0.7 m southeast of the aerial, because the library survey frame does.

## East edge through the crossing, 18 December 2026

Stations run from (21.34, 9.60) toward (43.16, 38.32) and offsets are normal to that line. `transects.mjs` here prints the aerial, the land map and the drawn edge at each station. An aerial edge is the steepest fall in brightness over 1 m of walk.

The courses of `src/two-row-path.ts` had since replaced the old stripes. They start at the fork joint near (20, 6), as the aerial does, and the mapped east edge was already within 0.15 m of the audit at stations 50 to 62. What remained was the drawn edge. The shader lays courses to 3.2 m either side of the fitted line whatever the map says, so the east edge was drawn at 3.31 to 3.38 m past station 35.

| Spring 2026, stations 36 to 68 | East | West |
| --- | --- | --- |
| Aerial | 2.84 to 3.12 m, median 3.02 m | 3.16 to 3.20 m at 42 to 56 |
| Drawn before | 3.31 to 3.38 m | 3.20 to 3.26 m |
| Drawn now | 3.00 to 3.07 m | 3.20 to 3.26 m |
| Read off overhead renders | 3.02 to 3.08 m | 3.24 to 3.30 m |

- Along the whole straight the spring 2026 walk is 6.1 to 6.3 m wide and lies 0.23 m west of the fitted line: east edge 2.86 m from it, west 3.33 m. Summer 2025 lies 0.22 m east of it. The piers were surveyed on spring 2026, so this stretch follows that image.
- The courses are laid two rows narrower on the east, 0.305 m, from the fork to the cross walk. The step back to full width is taken over 5.5 m inside the crossing, where no lawn meets that edge. The pattern keeps its pale border on both sides. The lawn starts 0.12 m under the new edge, as elsewhere.
- The audit read 3.30 m at station 58. Stations 56 to 60 read 2.84, 3.28 and 3.38 m here. A straightened close-up shows a straight paver edge with a worn soil track joining it there, so the edge was kept straight. It is drawn 0.25 m inside that one reading.
- The east cross walk met the path 1.2 m too far north. Its north edge is at z 63.1 to 63.6 in the aerial and was mapped at 62.0. Lawn now runs down to z 63.2 to 63.5.
- West edge between the wedge seats: unchanged. The aerial narrows to 2.9 m at stations 58 to 62 beside the yellow wedge, so the drawn edge is up to 0.35 m wide there.

Not done: south of the cross walk the same 0.23 m offset from spring 2026 continues to Ring Road. That part belongs to the South Campus repair and was left at full width. The cross walk is drawn in pavers and its south edge is 0.4 m short; the aerial shows concrete 3.6 to 3.8 m wide. Footstep cells are 0.5 m, so a few lawn cells reach 0.45 m inside the east edge.

## Physics pole

- Pier at (-36.15, -58.3), read from three images. The old map point was about 2.3 m away.
- August 2023 shows a white saucer here. Spring 2025 and later show a small dark head on a round pale pier like the single shade's. So the fixture was replaced between those dates.
- Shadow lengths, corrected for ground slope and compared with the single shade and the saucer in the same image, put the head between 6.2 and 7.1 m. It is modelled at 6.68 m overall, as a 20 ft pole. The shadow is about 0.5 to 0.6 m across and close to round. It is modelled at 0.60 m.
- No ground photograph was found. The drum profile, struts, lens and light output are inferred. A photo would settle them.
- The west edge of Two Row Path in the game sat about 0.8 m too far west beside the pole, so the pier overlapped it. One point was added to bring that edge to the photographed line. The ground image was not repainted at first, so pavers still showed under the pier. It is now.

Compact model: 1,642 near triangles and 223 far. Lamps now draw as at most eight instanced meshes.

## For a map rebuild

The Pride and Two Row Path corners are in `tools/survey/walks.json` and the young tree in `tools/arts-quad.mjs`, so a full build keeps them. The walk edges by the letters are in `tools/arts-quad.mjs`, the narrower east edge in `src/two-row-path.ts` and `tools/surfaces.mjs`. The trees by the letters and the lamp moves are only in `campus.json`. After a merge that replaces `campus.json`, a land tile or `cover.bin`, run `apply.mjs --write` here. It is safe to repeat.

Other seated people with no seat within 0.6 m remain elsewhere, for example near (350.65, 860.12) and (-350.37, 220.44). They were listed, not checked.
