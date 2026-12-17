# Bicycle cage between Environment 3 and Modern Languages

`tools/bike-cage.py` builds the enclosure and `src/bike-cage.ts` places it. It replaces the four-storey brick block that the importer guessed for OSM way 996674217. `surveyCage` corrects the map record and the spur, and `tools/map.mjs` calls it. `apply.mjs` here makes the same change to the built map without a full build. Run it again after any merge that replaces `campus.json`, `land/-1_0.png` or `cover.bin`.

## Sources

* [Opening photograph](https://uwaterloo.ca/sustainability/sites/default/files/uploads/images/0920bikecage_1.png), University of Waterloo, published 23 September 2021. South and west sides.
* [City orthophoto, spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44). Roof, rafters and spur.
* [OSM way 996674217](https://www.openstreetmap.org/way/996674217). Outline.

`../sector--1_1` has the survey, routes and boundary crossings.

## Read from the sources

* The roof falls away from the gate. In the photograph the capped beam ends converge faster than the slats below them. That gives about 0.6 m over the length of the wall, so 0.072 m per metre here.
* Rafters run from the gate to the back and stick out past the roof at both ends. The photograph shows 13 over the gate. The aerial shows the ones at the back.
* Slats stop on the posts and lap on a stud in mid bay, where the two halves sit half a pitch apart.
* Four beams cross the roof with pale metal caps. The dark sheet has seams across it.
* The spur is pale concrete. About 3.1 m of it shows in the aerial, 0.6 m more than the mapped distance from the outline to the path.

So the mapped outline is taken as the rafter tips, 7.10 by 9.68 m. The walls are 6.70 by 8.28 m and the slab 7.10 by 8.68 m. The gate face stands 0.70 m inside the point given in the survey. This also keeps the roof off the service lane.

## Estimated

Beam underside 3.0 m at the gate, 3.46 m overall, 0.15 m slat pitch, 1.28 m between gate posts, gate 2.1 m. The slab is level at 1.36 m. The lawn around it moves by up to 0.3 m to meet it and is back on the survey 1.1 m out.

The back wall and east side are inferred from the two sides in the photograph. So are the racks and bicycles inside. The university gives 62 bicycles in one place and 48 spaces in another, and no plan was found. Nothing here states a capacity.

## Differences from the photograph

* The notice has a plain heading bar and no words, since the print cannot be read.
* Timber is evenly weathered. The real beams have darker streaks under the rafters.
* The strip of concrete and the pad east of the cage in the aerial are not in the map. They are outside this change.

## Fit

Near mesh 8,704 triangles, far mesh 3,662 from 42 m, gate 316. One draw for the cage, one for the gate and one for the wire mesh, which is drawn only within 42 m. The gate is a separate part on its hinge line and stays locked. Timber, galvanised steel, concrete and painted parts keep separate material names in the GLB for later damage or fire.
