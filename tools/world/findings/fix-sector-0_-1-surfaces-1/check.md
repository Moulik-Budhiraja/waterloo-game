# Engineering 3 ground coverage

[Waterloo spring 2026, 10 cm](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536914,4813171,537194,4813451&bboxSR=26917&imageSR=26917&size=2800,2800&layers=show:44&format=jpg&f=image)
shows hard landings on both sides of the service crossing and continuous paving across the T. Use UTM 17N GRS80 with longitude −80.542 + x/80920 and latitude 43.47 − z/111110. The inferred returns in tools/surfaces.mjs follow the existing kerbs and paint. Asphalt and concrete match neighbouring game materials. The photo looks lighter and cannot establish joint spacing or the shaded verge near x 40. That verge is unchanged.

Run repaint.mjs from the source root with --write to apply just the changed pixels and footstep cells. Run node --test tests/e3-returns.test.mjs to check all seven bars, the nearest stripe of each neighbouring crossing, both landings, both apron gaps and the preserved verge.

Each camera stores east, south, target east, target south in metres. The optional fifth value is height above terrain for overheads looking one metre north. Otherwise use 1.62 m and aim down 0.22 m per horizontal metre. Use vertical FOV 64°, 1000 × 620, overcast at 12:40. Views 18–20 cover Ring Road, 13 and 27–28 the T, 21–24 the next rail crossing. Follow path.json in both directions at steps of at most 0.1 m using physics.move and terrain height with traffic frozen. This does not test moving vehicles.
