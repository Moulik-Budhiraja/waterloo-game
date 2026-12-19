# Waste station corner at Tatham Centre

The station sits where a pale concrete strip turns round a lawn corner. Everything is in
`src/tatham-court.ts`: the ground, eight ring racks and four benches.

## Sources

- [Ground photo, 21 April 2025](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/43/attachments/32), bike rack inventory 43: "Raised Circle", 16 places.
- [City aerials](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44 (spring 2026) and 43 (summer 2025).

## Measured

`fit.py` solves the camera of the ground photo from the station's published size and the strip
width in the aerial. It fits 44 points to 1.2 px RMS, 4.1 px at worst, with a focal length
of 896 px. A 24 mm equivalent lens, used as a loose starting value, would give 887. Use the same method for other inventory photos with a known object in view.

| Item | Value | Source |
|---|---|---|
| Outer corner of the concrete | 88.27, 126.22 | aerial |
| Strip width | 1.73 m | aerial, photo fit 1.734 |
| Panels | 1.52 m (5 ft) | photo |
| Rings | 0.64 m across, 0.695 m high, 42 mm tube, legs 0.139 m apart | photo |
| Ring spacing | 1.365 m, about 0.95 m in from the pavers | photo and aerial, 0.2 m apart at most |
| Pavers | 0.152 m courses, squares with some half units | photo, flattened |

Five rings stand on the east arm and three on the north arm. The station fits 0.25 m nearer the
outer corner in the 2025 photo than in the 2026 aerial. It can be moved, so it was left between them.

The benches are the yellow MultipliCITY model already in the game. The north pair shows in the
photo, backed bench farthest from the corner. The east pair is read from its shadows, so which
of those two has a back is inferred. The mapped benches at 96.42, 115.79 and 98.81, 114.5 are
replaced: both aerials show bare lawn and path there.

Four lamps come from their piers in the 2026 aerial. The first is also in the photo. They replace
lamps the game had spaced evenly along the paths.

## Inferred

- The joint between these pavers and the concrete walk to the north. The aerial shows one tone.
- The pavers' edge beside the building, which is in shadow in both aerials.
- The panel joints on the north arm beyond the first.

## Still different from the photo

- The glass front, the WELCOME lettering, the hedges, the shrub bed on the lawn, the bottle filler and the green
  grit bin are missing. The building's entrance needs its own survey.
- The soil bed at the south-west corner of the building is up to 2 m off the aerial.
- Rings are empty. The 2026 aerial may show one or two bicycles on the north arm.

# Service lot beside it

`src/tatham-lot.ts` draws the whole lot from its own survey: surfaces, kerbs, stalls, plates, posts and
which stalls hold cars. The mapped bank, kerb lines and lawn patches there are no longer used.

## Sources

- [City aerials](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44 (spring 2026) for positions, layer 43 (summer 2025) as a check. Layer 43 sits about 0.44 m east of layer 44 here.
- [University stall survey, 2025](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/2025MasterParking_Stalls/FeatureServer/0), LotName TATHAM CENTRE. Useful for any campus lot: it has a polygon and a type for each stall. This lot's polygons sit about 0.4 m east and 0.5 m north of the aerial, so use it for widths.
- [Accessible parking point](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/ParkingView/FeatureServer/0), object 66: accessible parking beside this entrance.

## Measured, in metres from the corner at 85.78, 130.28

u runs along the paver edge (25.9 degrees north of east), v into the lot.

| Item | Aerial | Stall survey |
|---|---|---|
| West accessible bay, width | 3.40 | 3.62 |
| Striped aisle | 1.52 wide, 5.9 long | 1.60 |
| East accessible bay | 3.58 | 3.62 |
| Two service stalls | 3.08, 3.14 | 2.93, 3.02 |
| Plate at the aisle | 1.33 x 0.70 at u 4.18, v -0.43 | |
| Plates at the south crossing | 1.33 x 0.70 at u -0.36 and 7.05, v 27.3 | |
| South stall lines | u 7.68, 10.42, 13.2 | |
| Drive at the crossing | 6.6 wide | |

## Inferred

- Kerb height, the 1.1 m tapers beside each flush run, and the stud pattern on the plates.
- The sign faces. Both aerials show five short posts. The two at the accessible bays carry the symbol, the other three are plain because no dated source shows them. Height is 2 m.
- Which service stalls hold a car. The accessible bays stay empty, as elsewhere in the game.

## Still different

- The curved walk south-east of the lot is 1 to 2 m off the aerial.
- The limestone blocks, shrubs and small tree in the east bed are missing. Two lamps at the south crossing are missing.

# Drive, bend and junction to the south

`src/tatham-drive.ts` takes over at v=33 with the same axes. Only ground inside its `surveyed` rings is
replaced. Inside them every point is asphalt, concrete, pavers, mulch or lawn, so nothing mapped shows through.

## Source

[City aerials](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44 (spring 2026), with
layer 43 (summer 2025) as a check. Straight edges come from brightness steps averaged over 1.2 m of drive. The
returns were read by eye from crops at 40 to 80 px per metre.

## Measured, u in metres

| v | Walk, outer edge | West kerb face | East kerb, back | Kerb to kerb |
|---|---|---|---|---|
| 33 | -2.65 | 0.00 | 6.55 | 6.36 |
| 38 | -2.60 | 0.10 | 6.60 | 6.32 |
| 44 | -2.50 | 0.20 | 6.70 | 6.28 |
| 48 | -2.40 | 0.30 | 6.70 | 6.22 |
| 58 | -2.25 | 0.40 | 6.90 | 6.27 |
| 66 | -2.10 | 0.60 | 7.05 | 6.23 |

The last column is what the game uses. The west walk turns west at v 73.5 to 75.9. The bend is 6.2 to 6.5 m wide.
The Ring Road walk stops at each side of the mouth. The map ran it straight across.

## Where it joins the map

- Ring Road keeps its mapped line. Its north kerb is about 1.5 m nearer the campus in the game than in the aerial north-east of the junction, so that return eases onto it over 8 m.
- West of u=-28 the road runs on into the fork below.
- The way into lot HV eases to the mapped drive at the gate, about 1 m south-west of the aerial.

## Inferred

- Kerb height, as in the lot. Kerbs are flush where the bright kerb line fades in the aerial: the west corner and both ends of the Ring Road walk. The flush runs at the steps and at the side path are for access and have no such evidence.
- Both stop signs. The mapped ones stood in the road at its true width, so they moved to the lawn beside their stop bars.
- Pavers on the bend and Ring Road walks come from the map's surface tag. The aerial shows only a warmer tone than the west walk.
- Lamp models. Their positions are piers in the aerial, except the saucer (disc hides the footing) and the one at the crossing, moved 1.1 m off the mapped walk.

## Still different

- The west side of the loop walk east of the drive is about 2 m off. So is the lamp inside it.
- The campus sign, its limestone blocks and the two stone rows on the west lawn are missing, and the trees are not at their real places.
- Asphalt is darker and paint is fresher than in the aerial.

# Fork and Hagey Hall yard west of the bend

`src/tatham-fork.ts`, in world metres. The drive opens into the yard behind Hagey Hall, and a second arm runs south.

## Source

Layer 44 (spring 2026), checked against layer 43 (summer 2025), which sits about 0.45 m east here. The service returns an
extent slightly larger than the one asked for and turned 0.3 degrees, so each crop was placed from the extent it reports.
Kerb lines are the brightest ridge across the line, averaged over 0.7 m, every metre or so.

## Measured, in metres from the given point along (0.8, 0.6)

| Point | Aerial, middle of both kerbs | Game, the same |
|---|---|---|
| 94.4, 223 | -3.82, 3.93 | -3.84, 3.93 |
| 95, 222.2 | -3.61, 3.77 | -3.63, 3.79 |
| 95.6, 221.4 | -3.45, 3.60 | -3.45, 3.64 |
| 97.5, 219 | -3.31, 3.18 | -3.27, 3.16 |

The south arm is 6.2 m between kerb faces at 88, 238. The loop walk is 2.55 m wide.

## The loop walk's stub

The stub at 118, 168.5 was a piece of the real walk. The university outline of the walk is right there. A mapped path up to
2 m north of it had been drawn over it, and the rest of the outline was covered by lawn. The south side now follows the
aerial. The lot's crossing walk and the way to the bus shelter on the east side are real and unchanged.

## Where it joins the map

- The south arm keeps its surveyed kerbs to the next fork (see below). The west kerb ends on the mapped road west of the fork at 53.6, 268.2 and the east kerb on the mapped road south of it at 63.8, 281.2. Neither mapped road has kerbs, so each end sinks flush over its last 1.1 m.
- The yard runs to the walls of Hagey Hall and takes in the mapped stalls, which used to be cut off by a strip of lawn.
- The loop walk starts on the wider mapped slab, because a mapped tree at 112.8, 163.3 stands where the real walk runs.

## South arm to the next fork

Offsets in metres from each point, square to the road, to the middle of the bright kerb line. The face is 0.1 m nearer.
West is layer 44, the same within 0.1 m in layer 43 wherever it shows. Layer 43 was first moved 0.45 m west and 0.1 m south:
the yard registers it 0.5 m east and the opposite walk 0.3 m east of layer 44.

| Point | Normal | West kerb | East kerb | East kerb seen in | Game faces | Width, was |
|---|---|---|---|---|---|---|
| 88, 238 | 0.904, 0.427 | 3.15 | 3.24 | 44 | 3.04, 3.14 | 6.18, 6.17 |
| 85.4, 243.5 | 0.904, 0.427 | 3.05 | 2.96 | 44 | 2.95, 3.01 | 5.96, 5.37 |
| 82.2, 248.9 | 0.777, 0.63 | 2.90 | 3.03 | 44 and 43 | 2.79, 2.93 | 5.72, 4.17 |
| 80.9, 250.6 | 0.777, 0.63 | 2.75 | 3.06 | 44 and 43 | 2.65, 2.97 | 5.62, 4.03 |
| 79.4, 252.4 | 0.777, 0.63 | 2.45 | 3.20 | 44 and 43 | 2.34, 3.11 | 5.45, 3.55 |
| 77.4, 254.6 | 0.75, 0.66 | 2.15 | 3.62 | hidden | 2.04, 3.45 | 5.49, 3.98 |
| 75.3, 256.9 | 0.74, 0.67 | 2.00 | 4.03 | hidden | 1.89, 3.81 | 5.70, 3.72 |
| 73.3, 259.1 | 0.74, 0.67 | 2.05 | 4.03 | hidden, one weak point | 1.94, 4.17 | 6.11, 4.00 |
| 71.8, 260.8 | 0.74, 0.67 | 2.30 | 4.38 | hidden | 2.19, 4.40 | 6.59, 3.55 |
| 70, 263 | 0.74, 0.67 | 2.85 | 4.30 | 44 | 2.82, 4.22 | 7.04, 3.51 |

The arm is 6.2 m at the top and 5.45 m at its narrowest, not a constant 6 m. Trees cover the east kerb from z=255 to 263 in
both aerials. That stretch is the straight line between the clear kerb at 81.7, 254.6 and at 74.7, 264.3, so it could be up to
0.3 m out. The west kerb is clear all the way to 60, 263.4. West of that a tree hides it in spring, and summer 2025 shows only the
edge of the asphalt.

## Inferred

- The yard's edge north of z=215.5 and the west edge of the paved corner. Trees hide both in both aerials.
- Kerb height, as before.

## Still different

- The island between the two roads at the next fork (55 to 61, 270 to 283) keeps its mapped outline. The aerial has a kerbed lawn corner there. Both mapped roads beyond the fork are about 3.5 m wide, where the aerial has 5 to 6 m.
- The yard's bins, their enclosure, the stall lines and the short wall at 72 to 75, 233 are missing.
- The building's corner at 66 to 71, 230 to 234 is notched in the game. Both aerials show a roof there.
- Short strips of pavers edge the mapped parts of the loop walk. The real walk is all concrete.
