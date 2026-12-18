# Metal surround at the SLC's BMH Green doors

`tools/door-surround.py` builds the charcoal portal around the first-floor atrium doors, one entrance north of the MC bridge. `src/door-surround.ts` places it. To fit the same model at another door, add that door's edge to `fitted` after checking a photograph of it.

## Sources

* [Rack 132, attachment 424](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/132/attachments/424), 13 November 2025. Whole surround and the north return.
* [Rack 133, attachment 370](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/133/attachments/370), 5 November 2025. South half, joints, sidelight and hinges.
* [Rack 132, attachment 369](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/132/attachments/369), 5 November 2025. North half with a leaf open.

The survey in `../sector--1_-1/plan.json` has the position, the approach and the remaining sources.

## Read from the photographs

* The joints around each return are 21 and 68 per cent of the way down. Photographs 370 and 424 agree within one per cent.
* Three equal fascia panels butt against the returns. The fascia is 9 to 11 per cent of the total height, so it is 0.30 m here. The survey had allowed 0.26 m.
* Five hinges on each jamb, a nearly black soffit, and a small pale plate high on the south return. Nothing shows what the plate does.

## Estimated

Width 3.35 m, height 3.10 m and depth 0.90 m come from the survey and may be off by about 0.25 m. The 10 mm joints, fold radius, hinge size and backing are inferred. No fixings can be seen, so none are modelled.

## Differences from the photographs

* The shared leaves are 2.69 m tall, taller than the real pair against this surround. The recessed head above them shows about 0.1 m where the photographs show nearly 0.3 m.
* The head stands at the surveyed 2.740 m, so 47 mm of the room shows over the 2.693 m leaves when they are shut. The real leaves meet their frame. Closing it means changing the shared leaf, which the survey asks to leave until an as-built section is measured.
* The shared leaves turn about the end of their centre line, not about a knuckle on the outside face. Each barrel therefore stands 49.5 mm to the side of that pivot, where the photographs show it against the leaf edge.
* The shared leaves keep their black frames, short pulls and glass bar. The real ones have charcoal frames and nearly full-height pulls.
* The sidelight keeps the facade's bottom rail, which is deeper than the real one.
* The paving is level with the real sill. Here it is 77 mm lower. A plain plinth closes the gap that used to show the room below.

## Fit

Open leaves and their pulls reach 1.080 m from the centre, so the jambs start at 1.090 m. The head starts at 2.740 m in both meshes, the height in the survey, over the whole 2.057 m opening and on both sides of the glass. The leaves stop at 2.693 m.

Each leaf turns about (1.0285, 0.012), measured from the live door. Its open face stands 37.5 mm to the side of that point, so the 9 mm hinge barrels sit at 1.078 m, level with the pivot, and clear the leaf by 2.9 mm through the swing. A plate ties each one to the jamb. A frame rebate behind the hinge edge closes the 59 mm slot that used to show between leaf and jamb. The leaf turns away from it. All of this is tested through the whole swing.

Near mesh 1,208 triangles, far mesh 108 from 42 m. One copy shows at a time, as one draw plus its shadow. All of it is fixed metal. The moving leaves and breakable glass still belong to the building, and nothing here burns.
