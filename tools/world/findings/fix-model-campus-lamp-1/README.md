# Campus path lights, repair

Checked 17 December 2026 against the City of Waterloo aerials: [spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Current/MapServer) (layer 9) and the [archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) (44 spring 2026, 43 summer 2025, 42 spring 2025, 8 August 2023, 9 2022). Positions are x, z in game metres, good to about 0.2 m.

## Trees by the letters

The mapped trees at (36, 38) and (28, 38), 15.8 m and 18.8 m tall, do not exist. Both points are bare bed in spring 2026 with no trunk shadow. They were replaced in place by the two young trees that stand in pale mulch rings, at (28.6, 39.6) and (29.9, 31). Heights of 5.4 m and 4.9 m are estimates from the August 2023 shadows. Summer images before 2026 show a third small plant near (35, 36.5). It is absent in spring 2026, so it is not modelled. A height cap in src/trees.ts that only hid the size of the phantom pair was removed.

## Pride route

The route ran 2.4 m east of the stripes, through the lamp pier and tables. It now follows the stripe centre line, then rejoins the same two end points. The north leg passes between the benches on the pad.

## Physics pole

- Pier at (-36.15, -58.3), read from three images. The old map point was about 2.3 m away.
- August 2023 shows a white saucer here. Spring 2025 and later show a small dark head on a round pale pier like the single shade's. So the fixture was replaced between those dates.
- Shadow lengths, corrected for ground slope and compared with the single shade and the saucer in the same image, put the head between 6.2 and 7.1 m. It is modelled at 6.68 m overall, as a 20 ft pole. The shadow is about 0.5 to 0.6 m across and close to round. It is modelled at 0.60 m.
- No ground photograph was found. The drum profile, struts, lens and light output are inferred. A photo would settle them.
- The west edge of Two Row Path in the game sat about 0.8 m too far west beside the pole, so the pier overlapped it. One point was added to bring that edge to the photographed line.

Compact model: 1,642 near triangles and 223 far. Lamps now draw as at most eight instanced meshes.

## For a map rebuild

These edits are in public/assets/campus.json. tools/map.mjs would undo them, as it would the earlier lamp moves.
