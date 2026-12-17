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

- South of the crossing the real drive stays about 6.3 m wide. The game's is 3.8 m, so it narrows over 10 m. The drive, its west walk and the junction with the ring road need their own survey.
- The curved walk south-east of the lot is 1 to 2 m off the aerial.
- The limestone blocks, shrubs and small tree in the east bed are missing. Two lamps at the south crossing are missing.
