"""Decode survey rasters without resampling them.

Run with python -I: raster.py OUT FILE_OR_URL [LEFT BOTTOM RIGHT TOP]
The optional window is in the raster's own map units and grows to whole source
cells. A URL must have one, so a national mosaic is never read whole. It writes
OUT.f32, little-endian 32-bit metres in row order, and OUT.json with the grid
the file itself declares. Cells the publisher marked as missing become NaN.
"""
import json
import math
import os
import sys
import warnings

os.environ.update(GDAL_HTTP_USERAGENT='survey-import/1.0', GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',
                  GDAL_HTTP_TIMEOUT='60', GDAL_HTTP_MAX_RETRY='2')
warnings.filterwarnings('ignore', category=DeprecationWarning)
import numpy as np
import rasterio
from rasterio.windows import Window

LIMIT = 25_000_000  # cells, 100 MB decoded


def decode(out, source, box=None):
    remote = source.startswith('https://')
    if remote and not box:
        raise SystemExit('A remote raster needs a window')
    with rasterio.open('/vsicurl/' + source if remote else source) as r:
        t = r.transform
        left, top, width, height = 0, 0, r.width, r.height
        if box:
            left, top = math.floor((box[0] - t.c) / t.a), math.floor((box[3] - t.f) / t.e)
            width, height = math.ceil((box[2] - t.c) / t.a) - left, math.ceil((box[1] - t.f) / t.e) - top
        if left < 0 or top < 0 or width < 1 or height < 1 or left + width > r.width or top + height > r.height:
            raise SystemExit('Window outside the source raster')
        if width * height > LIMIT:
            raise SystemExit(f'{width} x {height} cells is over the {LIMIT} cell limit')
        z = r.read(1, window=Window(left, top, width, height)).astype('<f4')
        if r.nodata is not None:
            z[z == np.float32(r.nodata)] = np.nan
        o = t * t.translation(left, top)
        meta = {'width': width, 'height': height, 'nodata': r.nodata, 'missing': int((~np.isfinite(z)).sum()),
                'origin': [o.c, o.f], 'step': [o.a, o.e], 'rotation': [o.b, o.d],
                'name': r.crs.to_dict(projjson=True)['name'], 'proj': r.crs.to_proj4(),
                'units': r.units[0]}
    z.tofile(out + '.f32')
    with open(out + '.json', 'w') as f:
        json.dump(meta, f, indent=1)


if __name__ == '__main__':
    args = sys.argv[1:]
    if len(args) not in (2, 6):
        raise SystemExit(__doc__)
    decode(args[0], args[1], tuple(map(float, args[2:])) or None)
