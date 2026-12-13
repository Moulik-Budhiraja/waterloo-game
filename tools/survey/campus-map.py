"""Project the University's vector campus map to the walk's metre grid.
Run with Python 3, shapely 2 and mapbox-vector-tile. The first argument is
a scratch folder that will hold the downloaded map tiles and survey.json.
"""
import collections
import gzip
import json
import math
from pathlib import Path
import subprocess
import sys

import mapbox_vector_tile as mvt
import numpy as np
import shapely as shp

ROOT = 'https://tiles.arcgis.com/tiles/z87D0RdgTttiUQbV/arcgis/rest/services/campus_basemap/VectorTileServer'
ZOOM = 16
N = 2**ZOOM
LAT, LON = 43.47, -80.542


def get(file, url):
    if file.exists():
        return
    info = subprocess.check_output(['curl', '-sSL', '--retry', '2', '--compressed', '-o', str(file)+'.tmp', '-w', '%{http_code}', url])
    p = Path(str(file)+'.tmp')
    if info == b'404' or info == b'204':
        file.write_bytes(b'')
        p.unlink()
    elif info == b'200':
        p.rename(file)
    else:
        raise ValueError((url, info))


def project(xs, ys):
    lat = np.rad2deg(np.arctan(np.sinh(math.pi*(1-2*ys/N))))
    return np.column_stack((((xs/N-.5)*360-LON)*80920, (LAT-lat)*111110))


def rings(poly):
    def coords(line):
        return np.round(np.asarray(line.coords)[:-1], 3).tolist()
    return [coords(poly.exterior)] + [coords(r) for r in poly.interiors if len(r.coords) > 3]


def polys(poly):
    if poly.geom_type == 'Polygon':
        if poly.area > .025:
            yield poly
    elif hasattr(poly, 'geoms'):
        for item in poly.geoms:
            yield from polys(item)


def run(folder):
    folder.mkdir(exist_ok=True, parents=True)
    keys = collections.defaultdict(list)
    x0 = round((LON/360+.5)*N)
    y0 = round((1-math.asinh(math.tan(math.radians(LAT)))/math.pi)*N/2)
    for x in range(x0-3, x0+3):
        for y in range(y0-3, y0+3):
            f = folder/f'{x}-{y}.pbf'
            get(f, f'{ROOT}/tile/{ZOOM}/{y}/{x}.pbf')
            data = f.read_bytes()
            if not data or data.startswith(b'{'):
                continue
            if data[:2] == b'\x1f\x8b':
                data = gzip.decompress(data)
            for name, layer in mvt.decode(data, default_options={'y_coord_down': True}).items():
                if name not in ['dev_SIDEWALK', 'dev_DRIVE', 'dev_RINGROAD', 'dev_LINKS', 'dev_BUILDINGS']:
                    continue
                dim = layer['extent']
                def transform(p):
                    return project(x+p[:, 0]/dim, y+p[:, 1]/dim)
                boundary = shp.box(0, 0, dim, dim)
                for feature in layer['features']:
                    geom = shp.geometry.shape(feature['geometry'])
                    if not geom.is_valid:
                        geom = shp.make_valid(geom)
                    for poly in polys(geom.intersection(boundary)):
                        keys[name[4:].lower()].append(shp.transform(poly, transform))
    out = {}
    for name, input_shapes in keys.items():
        # Remove the tile buffer before joining, otherwise boundaries in
        # neighbouring tiles create false outlines through intersections.
        region = shp.union_all(input_shapes, grid_size=.005)
        out[name] = [rings(p) for p in polys(region.simplify(.024, preserve_topology=True))]
        print(name, len(input_shapes), 'parts', len(out[name]), 'regions', round(region.area), 'square metres')
    (folder/'survey.json').write_text(json.dumps(out, separators=(',', ':')))


if __name__ == '__main__':
    run(Path(sys.argv[1]))
