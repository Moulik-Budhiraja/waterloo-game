"""Print class-2 ground summaries. Requires laspy[lazrs], numpy, pyproj."""
import json
import sys
import numpy as np
from laspy.copc import CopcReader, Bounds
from pyproj import Transformer

# Same zero-shift grid as tools/survey/laser.py, retaining sub-cm XY here.
projection = Transformer.from_crs(
    "+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs", "EPSG:4326", always_xy=True)
with CopcReader.open(sys.argv[1]) as reader:
    p = reader.query(Bounds(np.array([537040., 4813010.]), np.array([537140., 4813110.])))
    ground = p[p.classification == 2]
    lon, lat = projection.transform(np.asarray(ground.x), np.asarray(ground.y))
    x, z = (lon + 80.542) * 80920, (43.47 - lat) * 111110
    h, strip = np.asarray(ground.z) - 330, np.asarray(ground.point_source_id)


def sample(u, v):
    selected = (abs(x-u) < .5) & (abs(z-v) < .5)
    y = h[selected]
    def median(points):
        return round(float(np.median(points)), 4) if len(points) else None
    return [u, v, len(y), median(y), median(h[selected & (strip == 8405)]),
            median(h[selected & (strip == 38405)])]


points = [(45, 56), (45, 54), (47, 56), (45, 58), (43, 56), (44, 58),
          (45.5, 56.5), (44.5, 55.5), (44.5, 56.5), (45.5, 55.5),
          (55, 53), (64, 66), (30, 64), (39, 64), (25, 55),
          (17, 66), (21, 88), (50, 64), (52, 64), (54, 64), (56, 64), (58, 64)]
print(json.dumps([sample(*p) for p in points], indent=2))
