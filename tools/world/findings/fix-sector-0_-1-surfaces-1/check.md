# Engineering 3 ground coverage

[Waterloo spring 2026, 10 cm](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536914,4813171,537194,4813451&bboxSR=26917&imageSR=26917&size=2800,2800&layers=show:44&format=jpg&f=image)
shows hard landings on both sides of the service crossing and continuous paving across the T. Use UTM 17N GRS80 with longitude −80.542 + x/80920 and latitude 43.47 − z/111110. The inferred returns in tools/surfaces.mjs follow the existing kerbs and paint. Asphalt and concrete match neighbouring game materials. The photo looks lighter and cannot establish joint spacing or the shaded verge near x 40. That verge is unchanged.

Run repaint.mjs from the source root with --write to apply just the changed pixels and footstep cells. Run node --test tests/e3-returns.test.mjs to check all seven bars, the nearest stripe of each neighbouring crossing, both landings, both apron gaps and the preserved verge.

Each camera stores east, south, target east, target south in metres. The optional fifth value is height above terrain for overheads looking one metre north. Otherwise use 1.62 m and aim down 0.22 m per horizontal metre. Use vertical FOV 64°, 1000 × 620, overcast at 12:40. Views 18–20 cover Ring Road, 13 and 27–28 the T, 21–24 the next rail crossing. Follow path.json in both directions at steps of at most 0.1 m using physics.move and terrain height with traffic frozen. This does not test moving vehicles.

## Footstep replay

The review snapshot's cover file (SHA-1 54ee003e269429b7dd80430d1e57ff040de0ebeb) reproduces all ten reported failures. The first 20 entries in each group in walks.json are those steps, east then west. The next six are the two hard controls and the shaded grass strip. The repaired run adds nine other changed centres and a mostly grass edge at (102.75, −257.75). Both ground images are byte-identical to the synchronized input. Rebuilding both tiles through tools/cover.mjs agrees at all 524,288 centres. A second local repaint changes zero cells.

In free roam with QA simulation frozen, turn on audio, await engine.ready and record the offset passed to AudioBufferSourceNode.start when the buffer is engine.steps. Offsets below 3 seconds play hard samples. Start 0.81 × (2 − fractional part of player phase divided by π) metres before each target, yaw −π/2 east or π/2 west, pitch 0.33. Hold W for three footsteps at 60 updates per second. Check that the second step falls inside the target cell. Both Web Audio contexts were running. The output device was muted.

Each route in walks.json runs forward then backward. Use path.json for main and these waypoints in metres for the other six, with traffic frozen and the same physics settings as above.

    apron   (11,-224) (16,-219) (16,-215)
    spur    (7.4,-215.1) (9,-214.3) (18,-219) (22,-221)
    cross   (87.78,-269.61) (91.405,-266.645) (96,-260.82) (97.37,-259.36)
    north   (90,-270.55) (91.82,-272.06) (97.57,-276.64) (100,-278.6)
    south   (100,-257.5) (102.325,-259.505) (109.44,-265.655) (111,-267)
    rail    (105,-275) (113,-282) (119,-287) (126,-292)

No route hit a barrier or water. The rail heads and gaps continue across the concrete panels. The city photo shows lighter paving and yellow pads at the crossings. The game still has a green tint between some hard materials and rounded asphalt ends on the E3 pavers. No texture or paint changed in this audio repair.
