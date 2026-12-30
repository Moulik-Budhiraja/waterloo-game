"""Reproduce the October survey with Python 3 and curl. Run from the source root."""
import json
import math
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).parent
URL = 'https://di-lawimagery1.img.arcgis.com/arcgis/rest/services/NighttimeLightsMDNB/ImageServer/getSamples'
WIDTH, HEIGHT = 96, 72


def sample(points, raster):
    geometry = dict(points=points, spatialReference=dict(wkid=4326))
    rule = dict(mosaicMethod='esriMosaicLockRaster', lockRasterIds=[raster])
    args = ['curl', '--retry', '2', '--max-time', '22', '-fsSG', URL,
            '--data-urlencode', 'geometry=' + json.dumps(geometry, separators=(',', ':')),
            '--data-urlencode', 'mosaicRule=' + json.dumps(rule),
            '--data', 'geometryType=esriGeometryMultipoint&returnFirstValueOnly=true&f=json']
    rows = sorted(json.loads(subprocess.check_output(args))['samples'], key=lambda r: r['locationId'])
    assert len(rows) == len(points)
    values = []
    for i, row in enumerate(rows):
        assert row['rasterId'] == raster and row['locationId'] == i
        value, days = map(float, row['value'].split())
        assert days.is_integer() and value >= 0 and math.isfinite(value)
        values.append((round(100 * value), int(days)))
    return values


def fetch():
    rows = []
    for start in range(0, HEIGHT, 4):
        pts = [[round(-80.70 + (i + .5) / 240, 7), round(43.60 - (j + .5) / 240, 7)]
               for j in range(start, start + 4) for i in range(WIDTH)]
        rows.extend(sample(pts, 141))
    assert len(rows) == WIDTH * HEIGHT
    return dict(raster=141, radianceHundredths=[r[0] for r in rows], observations=[r[1] for r in rows])


if __name__ == '__main__' and '--fetch' in sys.argv:
    print(json.dumps(fetch(), separators=(',', ':')))


def report():
    grid = json.loads((HERE / 'october.json').read_text())
    counts = grid['observations']
    pixels = grid['radianceHundredths']
    assert len(counts) == len(pixels) == WIDTH * HEIGHT and min(counts) > 0
    print('pixels, days, range', len(pixels), min(counts), max(counts), min(pixels)/100, max(pixels)/100)

    def value(i, j):
        return pixels[j * WIDTH + i] / 100

    def filtered(i, j):
        return sum(value(i+a-1, j+b-1)*u*v for a, u in enumerate([1, 2, 1])
                   for b, v in enumerate([1, 2, 1])) / 16

    sites = json.loads((HERE / 'sites.json').read_text())
    print('sites, retail controls', len(sites), len(sites[7:-2]))
    if '--compare' in sys.argv:
        points = [[round(x / 80920 - 80.542, 7), round(43.47 - z / 111110, 7)] for _, x, z, *_ in sites]
        for raster in [141, 142]:
            print('Direct site queries', raster, sample(points, raster))
    peaks = []
    for name, x, z, *_ in sites[7:-2]:
        i = math.floor((x / 80920 + .158)*240)
        j = math.floor((z / 111110 + .13)*240)
        peak = max(value(m, n) for m in range(i-1, i+2) for n in range(j-1, j+2))
        peaks.append((x, z, peak))
    print('site, metres east and south, filtered, corrected, isolated index')
    for name, x, z, *_ in sites:
        if name.endswith('City Hall'):
            dx, dz = x - 57.8, z - 58.1
            print(name, math.hypot(dx, dz), math.degrees(math.atan2(dx, -dz)), math.atan2(-dx, -dz))
            continue
        u = (x / 80920 + .158)*240 - .5
        v = (z / 111110 + .13)*240 - .5
        i, j = math.floor(u), math.floor(v)
        assert 1 <= i < WIDTH - 2 and 1 <= j < HEIGHT - 2
        a, b = u-i, v-j
        result = sum(filtered(i+di, j+dj)*p*q for di, p in enumerate([1-a, a])
                     for dj, q in enumerate([1-b, b]))
        corrected = result
        for east, south, peak in peaks:
            t = min(1, math.hypot(x-east, z-south)/650)
            corrected = max(corrected, peak*(1-t*t*(3-2*t)))
        index = .9*min(1, corrected/100)
        print(name, x, z, round(result, 4), round(corrected, 4), round(index, 6))

    # Check the full municipal tile envelopes, including unstreamed ground.
    rows = json.loads(pathlib.Path('tools/world/findings/spec-city-terrain-elevation/readings.json').read_text())
    keys = {(x, z) for city in rows['rowSpans'].values() for z, a, b in city for x in range(a, b+1)}
    corners = [(256*(i+a), 256*(j+b)) for i, j in keys for a in (0, 1) for b in (0, 1)]
    print('tile count and extrema', len(keys), [(min(axis), max(axis)) for axis in zip(*corners)])


if __name__ == '__main__' and '--fetch' not in sys.argv:
    report()
