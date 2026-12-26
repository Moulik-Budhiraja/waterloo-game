"""Count typed premises in the 19 December 2026 BBBike Waterloo extract.

Use Python 3.11, osmium 4.4 and Shapely 2.2 with the PBF as first argument.
Derived from OpenStreetMap contributors under ODbL 1.0.
https://www.openstreetmap.org/copyright
https://download.bbbike.org/osm/bbbike/Waterloo/Waterloo.osm.pbf
"""
from collections import Counter
from hashlib import sha256
from pathlib import Path
import sys

import osmium
from shapely import wkb
from shapely.geometry import Point, Polygon, LineString

cities = {2062154: 'Waterloo', 2062153: 'Kitchener'}
wanted = {'alcohol', 'cannabis', 'e-cigarette'}
factory = osmium.geom.WKBFactory()


class Survey(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.borders = {}
        self.rows = []

    def area(self, area):
        if not area.from_way() and area.orig_id() in cities:
            city = cities[area.orig_id()]
            assert area.tags['name'] == city
            self.borders[city] = wkb.loads(factory.create_multipolygon(area))

    def collect(self, kind, obj, p):
        name = obj.tags.get('name', '-')
        assert not set(name).intersection('\t\r\n')
        self.rows.append((obj.tags['shop'], f'{kind}/{obj.id}', p, name))

    def match(self, obj):
        tag = obj.tags.get('shop', '')
        if tag not in wanted and wanted.intersection(tag.split(';')):
            raise ValueError(f'Mixed trade needs review at {obj.id}')
        return tag in wanted

    def node(self, n):
        if self.match(n):
            self.collect('node', n, Point(n.location.lon, n.location.lat))

    def way(self, w):
        if self.match(w):
            coords = [(n.lon, n.lat) for n in w.nodes]
            g = Polygon(coords) if w.is_closed() else LineString(coords)
            self.collect('way', w, g.representative_point())

    def relation(self, r):
        if self.match(r):
            raise ValueError(f'Check relation geometry at {r.id}')

    def report(self):
        assert set(self.borders) == set(cities.values())
        assert all(g.is_valid for g in self.borders.values())
        counts = Counter()
        print('city', 'shop', 'osm', 'lon', 'lat', 'name', sep='\t')
        for tag, key, p, name in sorted(self.rows):
            hits = [k for k, g in self.borders.items() if g.covers(p)]
            assert len(hits) <= 1
            for city in hits:
                print(city, tag, key, f'{p.x:.7f}', f'{p.y:.7f}', name, sep='\t')
                counts[city, tag] += 1
        print(counts, counts.total(), file=sys.stderr)
        print('Whole extract', Counter(row[0] for row in self.rows), file=sys.stderr)


path = Path(sys.argv[1])
if sha256(path.read_bytes()).hexdigest() != 'e3bcd30ccf44cf07658b395c37b809cb9c4d8c628ec563b98b9e76538e4e009c':
    raise ValueError('Different extract. Use the dated candidate index for this comparison.')
survey = Survey()
survey.apply_file(str(path), locations=True, idx='flex_mem')
survey.report()
