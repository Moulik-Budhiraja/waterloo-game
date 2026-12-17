# Coutts 325, rack 75

Both half-metre strips are exposed paving. A player can walk straight across each in either direction. The fall toward the court starts well before the first stair visible in aerial imagery. The rise toward the entrance ends before the grass in the game. Neither strip warrants a stair exemption.

## Survey and registration

[Waterloo inventory photo 187, 5 May 2025](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/75/attachments/187) shows cracked exposed aggregate from the rack to the yellow nosing and black rail. The planter interrupts the edge at the brick wall. Grass flanks the lower walk. The audit frame coutts.jpg and fresh side and overhead frames show rectangular pavers, a pale vertical face and no corresponding rail or tread lines at this entrance. The separate Path 1 East stair is across the building.

Use the building plan axes X along the north wall toward the court and Z across it. The wall is Z = -19.622 and the tower return X = -5.801. The [city archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) spring 2025 layer 42 resolves the first nosing from (3.38,-28.55) to (3.07,-21.48). Spring 2026 layer 44 has a faint line from (3.39,-27.58) to (3.12,-22.52), consistent within 0.1 m over their overlap. Summer 2025 has tree cover. August 2023 layer 8 also shows repeated treads. The spring 2026 tower roof edge differs from the return by 0.26 to 0.30 m along X. Across the three dated roof readings the largest X residual is 0.41 m and the corner Z residual reaches 0.95 m. Allow at least 0.5 m along the wall and 1 m across it for registration, roof parallax and shadow. The end beside the planter is obscured. Do not extrapolate a tread through it.

The photo fit uses eight hoop feet and four crowns at game scale. RMS reprojection error is 1.26 pixels at the feet and 2.59 overall. Assuming a locally planar slab, three wall base picks give 1.46 to 1.69 m from rack centre along its length. The yellow edge and rail foot give 3.18 to 3.36 m across it. Thus the long channels point roughly into the wall. In game they run within 1.6 degrees of parallel to it. The movable rack pin at (-1.64,-20.92) is about 4.8 m along X from the first nosing, roughly 1.5 m more than the photo estimate. The photo cannot establish grade or a permanent rack position.

## Profiles

Rack coordinates use centre (92.44,-48.33), yaw -2.71 radians. At v = 0.50 the court strip spans building X 0.37 to 0.87, Z about -21.36. The entrance strip spans X -3.63 to -4.13, Z about -21.48. Overhead rays at pixels (364,240) and (367,310) hit the pale vertical face at X 1.22 and 1.21, about u -2.84 at the section. Both strips are on its rack side. Even this face lies nearly two metres short of the aerial stair. At v = 0.50 the game grass starts at u 3.10. The real bank boundary behind the camera is unresolved.

Outward height changes in mm from |u| 2 to 2.5. Last column is the maximum absolute difference between a visible triangle and walking height over the eleven points.

| v | End | Raw | Graded | Visible | Walk | Max gap |
|---|---|---:|---:|---:|---:|---:|
| 0.50 | court | -211 | -353 | -341 | -353 | 14.0 |
| 0.50 | entrance | 71 | 170 | 163 | 170 | 4.3 |
| 1.00 | court | -41 | -222 | -212 | -222 | 7.4 |
| 1.00 | entrance | 70 | 162 | 158 | 162 | 5.1 |
| 2.00 | court | -42 | -42 | -45 | -42 | 2.3 |
| 2.00 | entrance | 47 | 48 | 48 | 48 | 0.3 |

The current walk changes are 5 and 8 mm smaller in magnitude than the earlier estimates. The pad transition adds 142 mm of fall and 99 mm of rise to the survey at v = 0.50. Its full support ends at |u| 1.568 and its influence ends at 2.568 there. A local landing surface should carry through both measured strips and tie into the surveyed stair head and bank independently. Changing mesh density alone leaves the walking grade intact. Obtain spot heights at the threshold, first nosing and entrance-side edge plus an unobstructed planter view before specifying a slope or cutting the bank.

Both directions from |u| 1.65 to 3 at v = 0.50 finished within 56 mm with zero lateral drift. Peak vertical change per 60 Hz frame was 25 mm courtward and 12.1 mm on the entrance side. Approaches along u = ±2.25 from v 3 to 0.35 and back finished within 37 mm. The full traverse at v 0.50 deflects 119 mm around the hoops. At v 1 it clears straight through. The earlier (87.5,-49.5) to (91,-52.5) control finished within 35 mm both ways and peaked at 6.2 mm per frame.

## Replay from source

Set F=tools/world/findings/coutts-landing-profile and OUT to an absolute scratch directory outside source. Use installed Chrome and Python with NumPy.

    node "$F/profile.mjs" "$OUT"
    node "$F/check.mjs" "$OUT/sections.csv"
    python3 -B "$F/register.py"
    for pair in 44:800 42:720 43:720 8:720; do
      SRC="$PWD" node "$F/../fix-model-campus-rack-1/survey/aerial.mjs" 92 -48 10 "${pair#*:}" "${pair%:*}" "$OUT/${pair%:*}.jpg"
    done

The saved CSV covers u -4 to 4 every 5 cm. Heights are metres. Mesh is the terrain ray hit, top the highest static hit below 5.35 m, push the horizontal collision correction and cover the game material code. Walk logs give closest distance, lateral drift, maximum frame change and final x,z. The check compares the known flat upper landing and first designed walking flight at Path 1 East against independent level and pitch calculations, injecting a 100 mm hump on the flat control. The 50 mm detection threshold is a test parameter.
