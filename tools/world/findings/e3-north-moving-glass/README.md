# E3 north glass

The walker can stand inside either fully open leaf and walk through both. I found no strike while the leaves rotated. Check collision against the open panes first. Keep the centre route clear when adding collision.

## Repeat

From the synchronized source directory, run

```sh
E3_TRACE=../e3.csv node --test tools/world/findings/e3-north-moving-glass/replay.test.mjs
```

This measurement test expects the current pass-through at 1.21 m. A repair that blocks the crossing should change that expectation. Each CSV row records one frame after movement and door animation. Left and right angles are signed radians from closed. The gap is the horizontal distance to the closest point on the transformed glass segment minus the 0.30 m walking radius. The test checks vertical overlap before measuring. A negative gap means penetration. The frame, handles and avatar clothing are excluded. The separate probe at the centre of a closed pane reads −0.30 m and a probe 0.50 m off it reads +0.20 m.

Face E3 from Davis. The origin is the centre of the threshold at world (64.95456, −237.33446), yaw −2.67857 radians. Positive u goes right and positive v goes out toward Davis. The [13 November 2025 campus photo](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/119/attachments/398) shows the glazed pair under the canopy beside the broad brick pier. I measured the offsets from the game’s glazing edges at u = −1.733 and +1.582 m. The photo gives no motion timing.

## Free roam

Trigger. Start at (1.082, 4.30646) in door coordinates, hold W for two seconds, then release for one second. The walker stops 0.50 m out and 0.50 m in from the narrow return. The right pane overlaps the capsule by 110 mm. Directly beside a hinge at u = ±0.90 m, the overlap reaches 292 mm.

Alternative. Repeat at u = −1.233 m, 0.50 m in from the broad brick pier. The left pane clears by 41 mm. At u = −2.233 m the clearance exceeds 1.04 m. Walking down the centre into E3 and back leaves at least 585 mm.

Aftermath. Hold S for two seconds to withdraw. Both leaves close without pushing the walker. Starting at (−4.30, 0.75), hold D for 4.5 seconds, or mirror the start and hold A. Both leaves pass through the walker without slowing the crossing. At v = 1.21 m the overlap is about 2 mm. At 1.22 m the gap is about 8 mm.

## Checks

I replayed 85 routes per detail level and frame rate, including a sprint, a pause near the trigger and stops from 0.50 to 2.00 m out. The two shell detail levels gave identical traces. The local game normally streams the near shell here. I selected the far shell separately in the test. The visible moving leaves replace the distant closed bank in both cases.

Across 89,956 frames the smallest opening gaps were 0.838 m at 30 fps and 0.846 m at 60 fps. Closing gaps stayed above 2.21 m and 2.14 m respectively. Only the fully open position at ±1.554 radians produced contact. The deepest sampled overlaps were 0.2988 m and 0.2986 m during the sideways crossing. These are sampled frame results.

I repeated the narrow return stop with keyboard input in the rendered game at both rates. At 60 fps I also checked the brick side, the left hinge and both lateral crossings. The avatar stood through the left frame and crossed both leaves. The controlled replay uses the game walker, site obstacles, room transitions and door meshes without passing pedestrians.
