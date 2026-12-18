# Finn sign, Letson terrace and the two game entrances

**A misregistered approach in the model is demonstrable. A shared vestibule in the building is not established.** Looking along the glass wall toward the signed assembly takes the game camera inside Letson. The game opens south into separate rooms at two grades. The terrace evidence supports an entrance facing locally west. Moving a south-facing opening sideways cannot explain this.

![Local plan of the two routes, camera and image-derived frame](terrace.svg)

## What the sources establish

* The [2017 SJU and DSAI site drawing, p. 9](https://oappa.ca/wp-content/uploads/2017/06/04-1110-IPD-St-Jeromes-University-DSAI-and-SJU-Copy.pdf#page=9) puts the transverse covered walk against a short return between the Letson and Finn masses. The nominal sign lands at pixel (972,641), near that return. The model Finn door projects to (1133,653) further along the bar. Pages 2 and 13 give massing and courtyard context. The diagram lacks door swings and levels at this junction. The [official map](https://uwaterloo.ca/st-jeromes/location-and-maps) colours the narrow return as Letson. Its Residence Entry arrow points toward Ryan and Siegfried. Neither map traces the interior behind the sign.
* The [Finn tour](https://www.youtube.com/watch?v=Z0E56xq6szA&t=17s), published 2022-08-30, shows the JRF / J.R. Finn transom, round button, brick wall and paving, glass blocks, red soffit, pier, benches and rail. At 96 s the presenters and exposure change. The same framing remains. A near-wall homography predicts 54 of 65 matches on the bench and rail within 3 px (median 1.54 px at 1920×1080, near median 0.56 px). Count one station. The edit to a bedroom and corridor supplies no threshold crossing.
* The [campus film](https://www.youtube.com/watch?v=1hU1-bsZ3rM&t=72s), published 2018-12-14, pans from the high residence behind the low wing to the circular planter, lawn, picnic furniture and long covered path at 70–77 s. Compare 14–15 s, the courtyard photo on p. 13 and the plan. This fits the Sweeney court west of the north-south arcade. The raised paved terrace has a drop and benches beyond its pier. Reject the court shot as a second view of the signed door. At 46–69 s the library and descending rail give context looking away. At 166 s the dining room has a rail and a long centre aisle. The [Ryan and Siegfried film](https://www.youtube.com/watch?v=bMbGWqxLcQM&t=120s), published 2022-08-30, independently shows a railed descent by a brick wall to that aisle at 120.9 s, then glazing and side exits at 122 s. No shot joins that landing to the JRF sign. Dates are publications, not survey dates.
* [Waterloo accessibility](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/st-jeromes-university) lists a south automatic opener for each building, 1101/1102 in the Finn first-floor lobby and a cafeteria in Letson. It gives no coordinates or route between them. [SJU residence rules](https://uwaterloo.ca/st-jeromes/living-residence) require registered, accompanied guests and control fobs. The sign establishes naming only. A button cannot establish permission or a step-free route. [Facilities access](https://uwaterloo.ca/accessibility/getting-around) restricts residence plans. The [campus map](https://uwaterloo.ca/map/) uses point labels (BuildingsView 307 and FoodView 30), not sill locations. Game entries marked official also provide no independent evidence. tools/west-jerome.mjs generates them from the same door list.
* **Missing observation:** a dated, publicly releasable dimensioned entry plan and section, or a continuous authorised ground survey from the terrace showing both labelled frames, sill elevations on one datum, landings, level transitions and access boundaries through to the dining room and Finn lobby. Include the lower south facade around u 61. The existence of an exterior door there remains unconfirmed. A vestibule, separate actual doors or an internal stair branch cannot be selected from these cuts.

## Registration and uncertainty

Coordinates use src/west-jerome-plan.ts. Local u is approximately east, v approximately south, rotated 0.140637 radians from game axes. Heights are metres above the game datum (330 m). The prior private study was unavailable. The [earlier public result](https://world.moulik.dev/#finn-louis-connector-clearance) and this brief supply the **prior** (34.271,14.291) and glass corner (34.27,12.43). All other checks below were recomputed. Prior bench residuals are not reused.

Run registration.py with NumPy. The manual roof and rim targets are approximate intersections of the outer 2018 laser envelopes, rounded to centimetres for repeatability. Pixels use upper left origin.

* 2017 embedded JPEG 1313×1055, page 9 image 34. Fit one similarity on Sweeney south wing SE, Letson NE and Finn SE. RMS 1.66 m. Withhold Finn SW (1.23 m or 7.4 px), Finn NE (2.44 m) and Louis upper NW (1.48 m). Schematic massing can separate the two approaches but cannot decide ownership to a metre.
* [City archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) layers 44, 43 and 8. Rectify separately, then translate on the NW reentrant corner of the transverse canopy, the opposite return toward the library and the south Letson roof at Finn. Spring 2026 shift (+0.47,+1.10) m, RMS 0.50 m. Withhold the SE rim of the raised terrace (0.51 m, 10.2 output pixels) and SW high Finn eave (0.67 m). Summer 2025 RMS 0.52 m, rim obscured. August 2023 layer RMS 0.51 m, held rim 1.01 m, high eave 0.96 m. Use layer name for August, its generic service description references 2022. Roof relief and seasonal shadows matter. Spring shows paired benches on two edges, a diagonal descent and lower lawn. No continuous paved walk to the model Finn opening can be read. Do not transfer a roof offset to a sill as exact ground truth.
* The 17 s glass courses, base and beam edges converge near (1088,534). Approximate square glass modules suggest a focal length near 1600 px. Assume a vertical 2.06 m leaf from y 245 to 910 and a level deck. Fit the outer assembly, including possible sidelights. Left edge x 560, right x 1420 projected down from header past partial occlusion. Anchored jambs (34.27,12.93) and (34.27,15.60), glass corner (34.27,12.37), pier base (34.02,15.84). Width about 2.67 m, clear leaf width unknown. Approaching along +u gives outward −u. Sweeping 2.00–2.13 m, f 1450–1750, vanishing x 1040–1140 and y 514–554 gives jamb v ranges 12.85–12.98 and 15.54–15.65 before global translation. These are assumption tests, not confidence limits.
* The 2018 elevated bench clusters give approximate proxies for the near end and far pair. Nominal foot-to-cluster misses 0.59 and 1.08 m. Discarding the prior and aligning only the near bench leaves a 1.32 m far residual versus 7.22 m for the south-facing alternative. The mean of the two separate midpoint estimates is (34.82,14.45). Foot versus seat offsets and moved furniture limit accuracy. The spring far seam proxy (39.12,19.55) agrees with the older cluster. Rotating the approach 90° to enter north while keeping the prior gives a far miss of at least 7.97 m across sampled parameter extremes and a 0.52 m translation, versus at most 2.38 m along the arcade.
* Prior to game centre distances are 0.86 m to Letson and 26.77 m to Finn. A translation of up to 0.52 m gives 0.34–1.38 and 26.25–27.29 m. The midpoint stays at least 0.147 m inside Letson under that shift alone. The outer frame straddles its wall. The larger independent registration errors prevent exact attribution.

## Levels, replay and falsification

The 2018 returns in (33–35,15.5–17) below 3 m give 26 hits with median +1.490 m (10–90% +1.48 to +1.53). At (59.8–62.1,16.2–17.8), 30 give −0.295 m (−0.321 to −0.280). Strip medians differ by 0.030 and 0.015 m. Translating windows 0.52 m every 5° gives median ranges +1.48 to +1.51 and −0.31 to −0.29, or a 1.77–1.82 m drop. These sample exterior surfaces. The nominal frame strips have 15 and 14 roof hits, zero below 3 m. No real sill heights or elevation change inside can be inferred precisely.

Run from the checkout root with Node 24. No gameplay changes are needed.

    node tools/world/findings/finn-terrace-door-registration/replay.mjs
    node --test --test-concurrency=1 tests/west-jerome.test.mjs

The replay uses the actual Walker, Physics, site collisions and Interiors.scan with the test room loader. Only the terrace start is placed. Forward input at 90 Hz steers each loop continuously. Log fields are u, v, foot y, building, level and zone. Changes record transitions and sample records positions every third of a second.

| Opening | Game jambs (u range at v) | Base → interior y | Observed return |
|---|---|---|---|
| Letson | 32.347–35.115 at 14.958 | 1.598 → 1.623 | From (33.731,19) at 1.542 via level 1 to Dining hall on the u 35.24 aisle, back outside at 1.543 |
| Finn | 59.8345–62.1035 at 16.190 | 0.043 → 0.068 | Across v 19 to the lower approach near y 0, through the lobby to Residence corridor at (68,9), back outside at 1.542 |

The outdoor shortcut crosses the real rim alignment. It is game-only. A second round trip via the two stair flights also works (landings around 1.461, 1.013 and 0.46 m). Going straight down the dining centreline stalls near (33.895,10.281) in the table row. A parallel approach at u 37 stops outside at v 15.36. Enter at the prior and aim east for (42,14.291) and collision stops at u 38.40 in Letson. Neither opening passes the position and outward-normal test. A synthetic rotated normal at Letson does. These checks reject a position-only match and a through-wall route.

To compare visually in the local QA build use normal chase at (33.731,18) and (60.969,19), yaw −0.140637, pitch 0.11 and 0.10. For the matched diagnostic, load Letson at (33.731,13) and place only the camera at sjWorld(29.323,14.594), y 2.655, yaw −π/2 − 0.140637 + atan(128/1600), pitch 0 and vertical FOV 2 atan(540/1600) at 16:9. The real frame contains the transom. The corresponding view in game contains dining furniture, a solid end wall and the inside of the glazed facade. This camera is a diagnostic, separate from both ordinary walks.

## Regenerate the primary data checks

Run these commands in a scratch directory outside the checkout. Set F to the absolute directory containing this file. Use Python with numpy, laspy, lazrs, pyproj and opencv-python-headless. The video check expects the public Finn tour at 1920×1080 saved as Finn.mp4. Different video encodes can change feature counts.

    for n in 4813 4812; do
      curl -fLsS "https://canelevation-lidar-point-clouds.s3.ca-central-1.amazonaws.com/pointclouds_nuagespoints/ON/Lake_Erie_2018/1km175360${n}02018LLAKEERIE.copc.laz" -o "$n.laz"
    done
    for n in 44 43 8; do
      curl -fLsS "https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536720,4812980,536820,4813060&bboxSR=26917&imageSR=26917&size=2000,1600&format=png&layers=show:$n&f=image" -o "$n.png"
    done
    python "$F/survey.py"
    python "$F/registration.py"
    for t in 17 96; do
      ffmpeg -ss "$t" -i Finn.mp4 -frames:v 1 -q:v 1 "$t.jpg"
    done
    python "$F/repeat.py"

survey.py writes local imagery at 20 px/m with (8,−8) at the origin. Inspect its output against the manual samples in registration.py. Laser heights use the unrounded conversion in tools/survey/laser.py before its final centimetre quantisation.
