"""Keep corners and flared landings from the University's sidewalk polygons.
Inputs in the directory come from path-source, path-model and path-adjust.
All the operations use the same metric grid, before the land tile bake.
"""
import json
from pathlib import Path
import sys

import numpy as np
import scipy.ndimage as nd
import shapely as shp

ROOT = Path(sys.argv[1])


def read(name):
    return json.loads((ROOT/(name+'.json')).read_text())


def poly(item):
    p = shp.Polygon(item['p'], item.get('holes', []))
    return p if p.is_valid else p.buffer(0)


def join(geoms):
    return shp.union_all(list(geoms), grid_size=.005)


def pieces(region, minimum=1.5):
    if region.geom_type == 'Polygon':
        if region.area >= minimum:
            yield region
    elif hasattr(region, 'geoms'):
        for child in region.geoms:
            yield from pieces(child, minimum)


def model(poly):
    # Intersect at quarter-metre resolution. Ignore verges outside the
    # curved outline when accumulating the fraction of paved pixels.
    side = 2048
    total = np.zeros((side, side, 3), dtype=np.float32)
    shp.prepare(poly)
    x0, z0, x1, z1 = poly.bounds
    for f in sorted(ROOT.glob('path_*.bin')):
        a, b = [int(i) for i in f.stem.split('_')[1:]]
        x, z = -1040 + a*256, -992 + b*256
        if x > x1 or x+256 < x0 or z > z1 or z+256 < z0:
            continue
        if not shp.intersects(poly, shp.box(x,z,x+256,z+256)):
            continue
        d = np.fromfile(f, dtype='uint8').reshape((1024, 1024, 2))
        i = np.arange(1024)/4+.125
        mask = shp.contains_xy(poly, x+i[None,:], z+i[:,None])
        def block(a):
            return a.reshape(256,4,256,4).sum(axis=(1,3))
        values = [block(mask)] + [block(d[:,:,k]*mask)/255.0 for k in [0,1]]
        total[256*b:256*b+256,256*a:256*a+256,:] = np.stack(values, axis=2)
    n = total[:,:,0]
    vote = [nd.uniform_filter(total[:,:,i], 3)/np.maximum(nd.uniform_filter(n, 3),.25) for i in (1,2)]
    veto = (n>=2) & ((vote[0]<.28) | (vote[1]<.31) | (vote[0]+vote[1]<.732))
    supported = (n>=2) & (vote[0]>.54) & (vote[1]>.53) & (vote[0]+vote[1]>1.21)
    def mask(a, grow):
        y, x = np.nonzero(a)
        x -= 1040
        y -= 992
        cells = shp.box(x,y,x+1,y+1)
        cover = shp.coverage_union_all(cells)
        return cover.buffer(grow+1.25, quad_segs=2).buffer(-1.25,quad_segs=2).simplify(.12)
    print('visible square metres', round(n.sum()/16), 'supported', np.count_nonzero(supported), 'vetoed', np.count_nonzero(veto), flush=True)
    return mask(supported,1.52),mask(nd.binary_opening(veto, structure=np.ones((2,2))),.26)


game, survey = read('aligned'),read('survey-registered')
bounds = shp.Point(-21.24,30.51).buffer(1004,quad_segs=64)
park = next(poly(a) for a in game['areas'] if a.get('name')=='Waterloo Park')
recent = join([park,shp.box(-867,-369,-478,-44),shp.box(-154,-377,-51,-300)])
region = join(poly(p) for p in survey['sidewalk']).intersection(bounds).difference(recent)
good, stale = model(region)
walks = [s for s in game['streets'] if not s.get('sky') and not s.get('cross') and s['type'] in ('foot','steps','bike')]
traces = [shp.LineString(s['p']) for s in walks]
check = region.buffer(8)
shp.prepare(check)
near = join(path.buffer(3.64,quad_segs=3) for path in traces if check.intersects(path))
candidate = region.intersection(near.union(good)).difference(stale)
# Paving defined for the new crossings, parks, sports areas and transit
# platforms takes precedence at the later composition step.
obstacles = join(poly(a) for a in game['areas'] if a['type'] in ('pitch','garden','water'))
candidate = candidate.difference(obstacles)
# Keep islands connected to a mapped way, or confirmed paved on two dates.
hits = [p for p in pieces(candidate,4) if p.intersects(near) or p.intersection(good).area>p.area*.62]
candidate = join(hits)
print('survey',round(region.area),'accepted',round(candidate.area),flush=True)
inset = candidate.buffer(.25)
shp.prepare(inset)
markers = [(s,path) for s,path in zip(walks,traces) if inset.intersects(path)]
bands = {'asphalt':[],'paving_stones':[],'concrete':[]}
for s,path in markers:
    key = s.get('surface','')
    if key in ('concrete','concrete:plates',''):
        key = 'concrete'
    elif key in ('paving_stones','sett'):
        key = 'paving_stones'
    elif key not in ('paved','asphalt'):
        continue
    else:
        key = 'asphalt'
    bands[key].append(path.buffer(s['w']*.5+.84,quad_segs=4))
selected = {}
for label in ['paving_stones','asphalt']:
    mask = join(bands[label])
    selected[label] = candidate.intersection(mask)
    candidate = candidate.difference(mask)
selected['concrete'] = candidate
patches=[]
for label, shape in selected.items():
    def loop(p):
        return np.round(np.array(p.coords)[:-1],2).tolist()
    clean = shape.buffer(-.13,quad_segs=2).buffer(.13,quad_segs=2).simplify(.088)
    for p in pieces(clean,2.26):
        item={'p':loop(p.exterior),'surface':label}
        holes = [loop(r) for r in p.interiors if shp.Polygon(r).area>.78]
        if holes:
            item['holes']=holes
        if len(item['p'])>=3:
            patches.append(item)
    print(label,round(shape.area),sum(1 for i in patches if i['surface']==label))
(ROOT/'aprons.json').write_text(json.dumps(patches,separators=(',',':')))
