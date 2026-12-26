"""Count dated OSM candidates. Run with Python 3.11, osmium 4.4 and Shapely 2.2.

Pass the path to the 19 December 2026 Waterloo.osm.pbf from
https://download.bbbike.org/osm/bbbike/Waterloo/Waterloo.osm.pbf
and redirect stdout to compare with candidates.tsv. OpenStreetMap contributors,
ODbL 1.0, https://www.openstreetmap.org/copyright. No runtime data import.
"""
import hashlib
import sys
from collections import Counter
from pathlib import Path

import osmium
from shapely import wkb
from shapely.geometry import LineString, Point, Polygon

core = 'books sports bicycle pet jewelry optician florist gift toys craft music cosmetics tea chocolate'.split()
related = 'games model fabric wool musical_instrument watches perfumery outdoor art confectionery pet_grooming'.split()
names = {2062154: 'Waterloo', 2062153: 'Kitchener'}
factory = osmium.geom.WKBFactory()


class Survey(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.cities = {}
        self.shops = []

    def area(self, a):
        if not a.from_way() and a.orig_id() in names:
            city = names[a.orig_id()]
            assert a.tags['name'] == city
            self.cities[city] = wkb.loads(factory.create_multipolygon(a))

    def node(self, n):
        if 'shop' in n.tags:
            self.add('node', n, Point(n.location.lon, n.location.lat))

    def way(self, w):
        if 'shop' in w.tags:
            coords = [(n.lon, n.lat) for n in w.nodes]
            shape = Polygon(coords) if w.is_closed() else LineString(coords)
            self.add('way', w, shape.representative_point())

    def relation(self, r):
        if 'shop' in r.tags:
            raise ValueError(f'Needs relation geometry for {r.id}')

    def add(self, kind, entry, point):
        self.shops.append((entry.tags['shop'], f'{kind}/{entry.id}', point))

    def report(self):
        assert set(self.cities) == set(names.values())
        assert all(g.is_valid for g in self.cities.values())
        print('city\tshop\tosm')
        counts = {}
        for city, border in self.cities.items():
            rows = sorted((tag, key) for tag, key, p in self.shops if border.covers(p))
            counts[city] = Counter(tag for tag, key in rows)
            for tag, key in rows:
                if tag in core + related:
                    print(city, tag, key, sep='\t')
                elif set(tag.split(';')).intersection(core + related):
                    raise ValueError(f'Needs mixed shop review for {key}')
        counts['extract'] = Counter(tag for tag, key, p in self.shops)
        for scope, count in counts.items():
            print(scope, count.total(), [count[t] for t in core], sum(count[t] for t in core),
                  [count[t] for t in related], sum(count[t] for t in related), file=sys.stderr)


path = Path(sys.argv[1])
if hashlib.sha256(path.read_bytes()).hexdigest() != 'e3bcd30ccf44cf07658b395c37b809cb9c4d8c628ec563b98b9e76538e4e009c':
    raise ValueError('This survey requires the original extract')
survey = Survey()
survey.apply_file(str(path), locations=True, idx='flex_mem')
survey.report()
