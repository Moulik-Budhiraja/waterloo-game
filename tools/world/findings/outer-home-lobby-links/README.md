# Outer door audit

Evidence only. From the source root with Node 24 and an existing output directory outside the checkout, run

    d=tools/world/findings/outer-home-lobby-links
    node "$d/audit.mjs" > "$OUT/results.json"
    node "$d/references.mjs" "$OUT"
    node "$d/table.mjs" "$OUT/results.json" > "$OUT/measured.csv"
    node --test --test-concurrency=1 tests/expanded-approaches.test.mjs tests/city.test.mjs

The second command downloads and caches City imagery. For matching in-game views use tools/world/views.mjs with the following arguments after the output directory (or the same poses with bundled Chromium).

    -46 1285 1.98 .24 -46 1276 2.53 .21
    1282 -102 3.14 .15 1286 -102 -2.65 .21
    -1268 343.5 -2.7 .2 -1252 328 2.43 .24
    595 -1103 2.96 .19

## Reading results.json

Rows enumerate every newly included non-garage opening from the expanded inventory. Use ID and point together. Missing path means no approach starting at the rounded door, even if existing pavement reaches it. World coordinates are east and south in metres. Surfaces are 1 grass, 2 woodland, 3 concrete, 4 paved, 5 asphalt. The 0.55 m stop lies on the outward normal. Wall checks use static game collision. The signed limit is radial headroom for the player centre, not perpendicular distance to a curved edge.

The historical QA run was unavailable locally. permissiveM2 reconstructs the described eight-neighbour non-grass test. coverM2 uses cardinal hard cover alone. accessM2 also rejects wet, colliding and out-of-bounds centres. All three use 0.5 m cells capped at 200 m², seeded at the stop cell. A zero can mean a rounded centre in a wall. Neither a large flood nor a zero proves access. The coordinates in routes.json constrain the walking trials. Endpoints start on mapped street or foot corridors with at least 100 m² of contiguous free hard cover. Nearest distances are to non-approach way centrelines from the door, without width subtraction. They differ from distances to pavement edges.

Routes include intermediate collision detours. Each chord passes a 5 cm static sweep using a 30 cm body radius, followed by independent 60 Hz Walker trials in both directions. Out and back are achieved endpoints. For excluded stops the last via is the turnaround. A further three-second attempt reaches the limit and walks back to the turnaround. The orange line joins attempt endpoints only. Survey numbers cover the repeatable route up to the turnaround. Wall is minimum centre-to-wall surface distance, subtract 0.30 m for body clearance. Survey midpoints are at most 3.34 cm apart. Segments and paintRuns report metres and transition coordinates along the polyline. Painted measures hard pixels in land tiles using paint-band thresholds at six pixels per metre. Mismatch measures length where hard status differs from cover, including edge quantization. This is a mask comparison, not a count of visible screen pixels. No dynamic traffic or private access rights are implied.

## Field interpretation by plate

[Waterloo archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) spring 2026 and summer 2025, layers 44 and 43. Use references.txt for exact UTM 17N exports. Roof displacement, canopy and approximate game registration limit real coordinates to roughly metre scale or worse. Precise game cutoffs below are along test lines. Cyan routes are simulation probes. Do not pave them wholesale.

* 0 · 1055860429. The existing McDougall lane turns into a much broader hard forecourt on the north side of the house in spring imagery. Preserve the lane and garden return. On this line the gap starts at (-47.50,1285.30) and runs through (-51,1286) to (-54.01,1288.61). Limit infill to the visible forecourt east of the house, stopping near (-51,1286) pending verification of the shaded final door turn. The [municipal plan and streetscape photos, printed pp. 40–43](https://www.waterloo.ca/media/ufkfyww4/2-residential-neighbourhoods.pdf#page=34) show the rural road without a continuous sidewalk. Individual photo dates and this private door are unverified.
* 1 · 766568221 and 140006470. The Ezra aisle ends across a vegetated divide. Approach from the south footway and lot instead. The south parking apron is visible north of the mapped service line. The conservative missing portion on x ≈ 1274 runs from z -67.16 to about -75 alongside the parked cars. Stop before the narrowing west shoulder. Grass, a small rear roof and shadows undermine any claim of a continuous north entrance walk. The eastern stop is outside play. Do not extend the boundary.
* 2 · 438272569. Balsam side parking is visible. Deep building shadow across the last bend hides the tie. No supported repair across the full 17.16 m unpainted interval.
* 3 · 556383032. Strongest visible omitted drive. Follow the east strip from (595.01,-1112.50) to (595.50,-1090) then the light spur west to (591,-1090). Keep the last turn to (587.01,-1089.03) provisional. The street end is close to the limit. Do not join the neighbouring drive with the red car.
* 4–5 · 965567743 and 965569317. Pool/deck and rear garden features. Milla Court is beyond play here. The Old Post test detours around barriers through lawns. No visible public hard connection. The second target is excluded even though its building origin qualifies.
* 6–7 · 1174907829 and 1174907833. The visible street drives serve larger neighbouring footprints. The game targets are behind them among trees and yard structures. No support for continuing those drives to the test stops.
* 8 · 1180361843. Hard driveway and pale patio at the larger Amos frontage, trees and garden at the small rear footprint. Leave the rear link unresolved.
* 9 · 1182761787. Garden outbuilding between opposing lots. A narrow strip among fences does not establish a public through walk. Additional 1182761789 has a 4.75 m² cardinal island near its front drive. Check the short return before infill.
* 10–12 · 222401115, 265137245, 965582322. Roslin sidewalk, Columbia drive and Old Post Crossing drive already carry the three unrecorded connections. The last has a short cover discrepancy despite continuous paint.
* 13 · 1182761757. Additional cardinal island by a driveway. The test crosses the street and lawn, so its full grass length is not a repair prescription.

The direct Street View image request required API authentication. No panorama or private construction drawing was verified. The classification concerns visible hardscape and simulated walking only.
