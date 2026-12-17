# Curved stone steps at Arts Lecture Hall

Built December 17, 2026. Run `blender --background --factory-startup --python-exit-code 1 --python tools/arts-steps.py` to rebuild `public/assets/arts-steps.glb`. The script reads the centre line from `src/arts-steps.ts`, so edit it there. `node --test tests/arts-steps.test.mjs` checks plan position, risers, kerbs, footing, old paint and four routes to the north door, each way.

## Sources

- [University photo, April 21, 2025](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/44/attachments/33), date from its EXIF. Three groups of three split-faced steps, flat dark strips between them, and a raised concrete walk along the building.
- [City of Waterloo aerial, spring 2026, 10 cm](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44). Centre lines, read by eye to about 0.3 m. See `../sector-0_1/plan.json`.

## Geometry

One flight is 1.5 m deep with three 0.5 m treads and three risers of 108.3 mm. It stands at 0, 2.47 and 5.04 m east of the first, each 0.325 m higher, from 4.300 to 5.275 m. The whole flight is one mesh shifted sideways. The largest miss against the aerial readings at z=100 to 110 is under 0.3 m.

The near model is 5,994 triangles per flight before trimming, 14,983 for all three. Beyond 38 m it is 960. Each is one draw call. The kerbs add 488 triangles to the site mesh. The stones do not move, break or burn.

Walking height is an even slope through each flight, within 64 mm of every tread. The drawn paving is a separate bed that climbs out of sight under the stones.

## Inferred

- Riser and tread sizes. The total climb is the game's, not a survey.
- Stone sizes, colours and bond. Joints are 9 mm.
- The south kerb stands 2.8 m from the wall. Roof shadow hides the real edge in every aerial.
- The north kerb at z=98.6 is not real. The stone steps continue north toward the library, where the game still has painted bands on a slope. The kerb closes the stone ends there. Remove it when those steps are built.

## Still different from the photo

- No benches, planters or ring racks stand at the foot of the raised walk.
- The raised walk is flush with its kerb but lower than the real one at its west end.
- A lawn patch west of the steps near (-12, 112) is paved in the 2026 aerial.
