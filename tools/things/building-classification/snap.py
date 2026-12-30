"""Repair centimetre-grid artifacts only, keeping holes and disconnected pieces."""
import json, sys
from functools import reduce
import shapely as s
from shapely.geometry import Polygon, mapping

rings = json.load(sys.stdin)
pieces = [s.make_valid(Polygon(r)) for r in rings]
area = sum((-1 if s.is_ccw(Polygon(r).exterior) else 1) * p.area for r,p in zip(rings,pieces))
shape = reduce(s.symmetric_difference,pieces)
fixed = s.set_precision(s.buffer(shape,0),1)
ok = (fixed.geom_type in ('Polygon','MultiPolygon') and fixed.is_valid and
      fixed.area > 0 and abs(fixed.area - abs(area)) <= 0.001 * fixed.area)
print(json.dumps(mapping(fixed) if ok else None))
