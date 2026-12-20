"""Read record.mjs on stdin. Python 3.9+, shapely 2.0.7 and numpy 1.26.4."""
import json, math, struct, sys
from pathlib import Path
import shapely as geo

data = json.load(sys.stdin)
target = Path(sys.argv[1])
target.mkdir(parents=True, exist_ok=True)
ops = sorted(data['ops'], key=lambda o:o['priority'])
shapes = []
for op in ops:
    p, w = op['p'], op['width']
    if w:
        r = w/2
        n = math.ceil(math.pi/(4*math.acos(1-min(1,.0018/r))))
        g = (geo.LineString(p) if len(p)>1 else geo.Point(p[0])).buffer(r, quad_segs=n, cap_style='flat' if op['cap']=='butt' else 'round')
    else:
        g = geo.Polygon(p, op['holes'])
        if not g.is_valid:
            g = geo.make_valid(g)
    if 'clip' in op:
        g = g.intersection(geo.box(*op['clip']))
    if 'limit' in op:
        g = g.intersection(geo.union_all([geo.Polygon(p).buffer(0) for p in op['limit']]))
    shapes.append(geo.set_precision(g,.00001))

# Subtract later claims only where they really intersect, before cutting tiles.
tree = geo.STRtree(shapes)
visible, ids = [], []
def collect(g,i):
    if g.is_empty or not g.area: return
    if g.geom_type=='Polygon':
        visible.append(g)
        ids.append(i)
    else:
        for part in g.geoms: collect(part,i)
for i,g in enumerate(shapes):
    for j in sorted(tree.query(g,predicate='intersects'),reverse=True):
        if j<=i or g.is_empty: break
        g = g.difference(shapes[j])
    collect(g,i)
tree = geo.STRtree(visible)
print(len(ops),'operations',len(visible),'visible pieces',flush=True)
for key in sorted(data['tiles']):
    x,z = [256*int(n) for n in key.split('_')]
    rows = sorted(tree.query(geo.box(x-.16,z-.16,x+256.16,z+256.16),predicate='intersects'))
    with (target/(key+'.bin')).open('wb') as f:
        f.write(struct.pack('<4siiI',b'GND3',x,z,len(rows)))
        for j in rows:
            p,op = visible[j],ops[ids[j]]
            name = op['id'].encode()
            f.write(struct.pack('<BBHI',op['code'],len(name),1+len(p.interiors),ids[j]))
            f.write(name)
            for ring in [p.exterior,*p.interiors]:
                coords = ring.coords[:-1]
                f.write(struct.pack('<I',len(coords)))
                for u,v in coords:
                    f.write(struct.pack('<ii',round(u*100000),round(v*100000)))

# Content integrity is checked by Fetch even if a cache returns an older sheet.
import base64, hashlib
digests = {}
for key in sorted(data['tiles']):
    digest = hashlib.sha256((target/(key+'.bin')).read_bytes()).digest()
    digests[key] = 'sha256-'+base64.b64encode(digest).decode()
(target/'manifest.json').write_text(json.dumps(dict(date=data['date'], pages=digests), indent=1)+'\n')
