"""Grow the rest trees: blender -b --factory-startup --python-exit-code 1 --python grow.py -- recipes.json OUT

Metres, Y up, origin at grade. Every vertex carries its address on the fork
graph: _AXIS is the limb, _ARC the place along it and _RING the place around it.
The game reads those addresses to pose the same mesh at another size, so the
rest pose here and src/things/tree-framework/growth.ts use the same rules.
Without Blender the script still writes the meshes as JSON for a dry run.
"""
import json, math, pathlib, sys
from math import cos, sin, pi, radians, sqrt, hypot, floor

def add(a, b, s=1): return (a[0]+s*b[0], a[1]+s*b[1], a[2]+s*b[2])
def dot(a, b): return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def mul(a, s): return (a[0]*s, a[1]*s, a[2]*s)
def unit(a): return mul(a, 1/(sqrt(dot(a, a)) or 1))
def clamp(x, a, b): return min(b, max(a, x))
def chance(a, b, c):
    n = ((a+1)*73856093 ^ (b+1)*19349663 ^ (c+1)*83492791) & 0xffffffff
    return ((n ^ n >> 15) * 0x9e3779b1 & 0xffffffff) / 4294967296

def graph(a):
    """Number the leader, then each arm with everything it carries, then the roots."""
    rows, whorl, b = a['rows'], a['whorl'], a['variant']
    axes, shoots = [[-1, 0, 0]], []
    def grow(parent, t, heading):
        axes.append([parent, round(t, 6), round(heading % (2*pi), 6)])
        return len(axes)-1
    for i in range(rows):
        t = (i+.5+b*.1*(-1)**i)/rows
        for s in range(whorl):
            heading = radians(137.5*i+90*s+23*b)
            arm = grow(0, t, heading)
            for u, turn in ((.4, -60), (.65, 60), (.9, 0)):
                side = heading+radians(turn)
                lateral = grow(arm, u, side)
                for v, twist in ((.6, -35), (.9, 35)):
                    shoots.append(grow(lateral, v, side+radians(twist)))
    for i in range(5): grow(0, -1, 2*pi*(i+.5*chance(i, b, 7))/5+.6*b)
    return axes, shoots

class Tree:
    def __init__(self, a):
        self.a = a
        h = self.h = a['height']
        self.axes, self.shoots = graph(a)
        self.ring, self.base = 1.3, a['base']*h
        self.r = (h-2.36)/.332/200
        self.foot, self.R = 1.3*self.r, a['crown']*h
        self.limbs, self.roots = [], []
        for axis in self.axes: self.limbs.append(self.limb(*axis))
    def girth(self, y):
        if y < self.ring: return self.r+(self.foot-self.r)*(1-clamp(y/self.ring, 0, 1))
        return self.r*(1-.94*(y-self.ring)/(self.h-self.ring))
    def sway(self, y):
        u = clamp((y-self.ring)/(self.h-self.ring), 0, 1)
        s, v = .014*self.h*sin(pi*u), 2.4*self.a['variant']
        return (s*sin(6.9*u+v), y, s*cos(5.3*u+v))
    def swell(self, y, angle):
        k = clamp(1-y/(1.7*self.foot), 0, 1)
        return k and .5*self.foot*k*k*max(0, *(max(0, cos(angle-a))**5 for a in self.roots))
    def outline(self, t):
        p, i = self.a['profile'], min(3, floor(4*t))
        return p[i]+(4*t-i)*(p[i+1]-p[i])
    def limb(self, parent, t, a):
        h, base, foot, d = self.h, self.base, self.foot, (cos(a), 0, sin(a))
        if parent < 0: return dict(p=(0,0,0), c=(0,h/2,0), q=(0,h,0), r=self.r, depth=0, parent=parent, reach=0, spray=0)
        if t < 0:
            reach, at = 3*foot+.05, lambda s, y: (s*d[0], y, s*d[2])
            self.roots.append(a)
            return dict(p=at(.53*foot, min(1.9*foot, .7*self.ring)), c=at(.66*foot, -.28*foot), q=at(reach, -.5*foot), r=.66*foot, depth=-1, parent=parent, reach=0, spray=0)
        up = self.limbs[parent]
        depth, reach, spray = up['depth']+1, up['reach'], up['spray']
        if depth == 1:
            y, share = base+t*(h-base), self.outline(t)
            reach = share*self.R
            spray = max(self.a['blade']['length'], .18*self.R)
            reach *= clamp((reach-spray)/(1.025*reach or 1), .3, 1)
            radius = self.girth(y)
            p, span = add(self.sway(y), d, radius), .75*reach
            rise, bend = .25*(h-base)/self.a['rows'], self.a['bend']*span
        else:
            n, radius, along = len(self.limbs), up['r']*(1-.8*t), heading(up, t)
            pitch = self.a['pitch'][depth-2]+self.a['stray']*(.35+.65*chance(n, depth, 9))*(1 if n%2 else -1)
            aim = unit((d[0], pitch, d[2]))
            side = add(aim, along, -dot(aim, along))
            if sqrt(dot(side, side)) <= .15: side = cross(cross(along, (0,1,0)), along)
            p, span = add(point(up, t), unit(side), .8*radius), self.a['limb'][depth-2]*reach
            rise, bend = pitch*span, .05*span
        q = add(p, d, span)
        q = (q[0], min(h, p[1]+rise), q[2])
        middle = clamp(.5*(p[1]+q[1])+bend, min(base, p[1]), h)
        return dict(p=p, c=(.5*(p[0]+q[0]), 2*middle-.5*(p[1]+q[1]), .5*(p[2]+q[2])), q=q, r=.35*radius, depth=depth, parent=parent, reach=reach, spray=spray)
    def wood(self, i, t, u):
        h, ring, limb = self.h, self.ring, self.limbs[i]
        angle = 2*pi*(u%1)
        co, si = cos(angle), sin(angle)
        if not i:
            y = 0 if t < 0 else t*ring if t <= 1 else ring+(t-1)*(h-ring)
            extra, c = self.swell(y, angle), self.sway(y)
            radius = self.girth(y)+extra
            turn, fall = (self.swell(y, angle+.01)-self.swell(y, angle-.01))/.02/radius, (extra-self.swell(y+.001, angle))/.001
            n = unit((co+turn*si, ((self.foot-self.r)/ring if 0 <= t < 1 else .94*self.r/(h-ring))+fall, si-turn*co))
            return (c[0]+radius*co, y-(.065 if t < 0 else 0), c[2]+radius*si), n
        aim, c = heading(limb, t), point(limb, t)
        side = unit(cross(aim, (0,1,0)))
        other = cross(side, aim)
        root = limb['depth'] < 0
        radius = limb['r']*(1-.8*t)*(min(1, .35+2.2*t) if root else 1.55 if t == 0 else 1.12 if t < .1 else 1)
        n = add(mul(side, co), other, si)
        v = add(c, n, radius)
        if t == 0 and not root:
            up = self.limbs[limb['parent']]
            if not limb['parent']:
                y = clamp(v[1], 0, h)
                axis, thick = self.sway(y), self.girth(y)
                axis = (axis[0], v[1], axis[2])
            else:
                near = min(range(41), key=lambda k: dot(*[add(v, point(up, k/40), -1)]*2))/40
                axis, thick, f = point(up, near), up['r']*(1-.8*near), heading(up, near)
                axis = add(axis, f, dot(add(v, axis, -1), f))
            out = unit(add(v, axis, -1))
            v, n = add(axis, out, .96*thick), unit(add(n, out, 4))
        return v, n
    def mass(self, n):
        arm, R, h, base = self.limbs[n], self.R, self.h, self.base
        x, y, z = point(arm, .9)
        wide = (.43+.15*chance(n, 1, 12))*R*min(1, .5+.9*arm['reach']/R)
        tall = (.72+.2*chance(n, 2, 12))*wide
        k = min(1, (1.04-wide/R)/(hypot(x/R, z/R) or 1))
        return (x*k, clamp(y+.25*tall, base+.9*tall, h-tall), z*k), wide, tall
    def sprig(self, i, slot):
        rnd, needle = lambda k: chance(i, slot, k), self.a['blade']['form'] == 'needle'
        cluster, part, sizes = slot//8, slot%8, self.a['sprigs']
        shoot, inner = self.limbs[i], not needle and part > 4
        lateral = self.limbs[shoot['parent']]
        limb = shoot if not inner else lateral if part < 7 else self.limbs[lateral['parent']]
        full = 1.6 if needle else 19.5*self.a['blade']['length']
        least, most = (2.8, 3.8) if needle else (1.15, 2.3)
        room = (least+(most-least)*rnd(6))*limb['spray']
        w = next((v for v in sizes if v*full <= room+1e-9), sizes[-1])*full
        long, t = sqrt(2)*w, (cluster+1)/4 if not inner else .15+.8*rnd(9) if part < 7 else .1+.7*rnd(9)
        aim = heading(limb, t)
        side = unit(cross(aim, (0,1,0)))
        other = cross(side, aim)
        roll = 2*pi*rnd(0) if inner else cluster*pi/2+(rnd(0)-.5)*.5
        S = add(mul(side, cos(roll)), other, sin(roll))
        face = cross(aim, S)
        fan = (0 if needle else 1.1 if inner else (part-2)*.8)+(rnd(1)-.5)*.5
        vein = add((cos(fan)*aim[0], cos(fan)*aim[1]-(0 if needle else .12), cos(fan)*aim[2]), S, sin(fan))
        vein = unit(add(vein, face, (rnd(2)-.5)*(.2 if needle else .9)))
        across = unit(cross(face, vein))
        out, fold = cross(vein, across), .16+.14*rnd(5)
        half = sqrt(.5-fold*fold)*w
        root = add(point(limb, t), vein, (-.5 if needle else -.06)*long)
        middle = add(add(root, vein, .5*long), out, -fold*w)
        corner = [root, add(middle, across, -half), add(root, vein, long), add(middle, across, half)]
        R, h, base = self.R, self.h, self.base
        # No two sprigs stop at one height, and the leaves of each arm form one mass.
        low, tip, loose = base+(.08 if needle else .1)*(h-base)*rnd(7), (.08 if needle else .04)*rnd(8), 1+.4*rnd(10)**3
        at, wide, tall = ((0, 0, 0), 1, 1) if needle else self.mass(lateral['parent'])
        for _ in range(4):
            if not needle and part < 7:
                gaps = [add(v, at, -1) for v in corner]
                far = max(gaps, key=lambda o: hypot(o[0]/wide, o[1]/tall, o[2]/wide))
                k = hypot(far[0]/wide, far[1]/tall, far[2]/wide)
                if k > loose: corner = [add(v, far, loose/k-1) for v in corner]
            over, edge = 1, corner[0]
            for v in corner:
                e = hypot(v[0]/R, v[2]/R)
                if e > over: over, edge = e, v
            lift = max(0, *(low-v[1] for v in corner))
            drop = max(0, *(v[1]-h+(h-base)*(tip+.2*min(1, (v[0]*v[0]+v[2]*v[2])/R/R)) for v in corner))
            if over > 1 or lift or drop:
                shift = (edge[0]*(1/over-1), -drop if drop else lift, edge[2]*(1/over-1))
                corner = [add(v, shift, 1.0005) for v in corner]
        rest = []
        for v in corner:
            e = max(1, hypot(v[0]/R, v[2]/R))
            v = (v[0]/e, v[1], v[2]/e)
            swell = unit((v[0]/R, 1.1*(v[1]-base)/(h-base)-.25, v[2]/R))
            if not needle: swell = unit(add(swell, unit(add(v, at, -1)), 1.1))
            # A millimetre grid keeps the file small. Posing restores the exact corner.
            rest.append((tuple(round(x*1024)/1024 for x in v), unit(add(swell, out, -.45 if dot(out, swell) < 0 else .45))))
        return rest

def point(l, t):
    a, b, c = (1-t)**2, 2*t*(1-t), t*t
    return tuple(a*l['p'][i]+b*l['c'][i]+c*l['q'][i] for i in range(3))
def heading(l, t): return unit(tuple(2*(1-t)*(l['c'][i]-l['p'][i])+2*t*(l['q'][i]-l['c'][i]) for i in range(3)))

class Mesh:
    def __init__(self): self.points, self.normals, self.address, self.faces = [], [], [], []
    def vertex(self, v, n, *address):
        self.points.append(v); self.normals.append(n); self.address.append(address)
        return len(self.points)-1
    def tube(self, tree, i, arcs, sides):
        # The first and last vertex of a ring coincide, one on each side of the bark seam.
        rings = [[self.vertex(*tree.wood(i, t, k/sides), i, t, k/sides) for k in range(sides+1)] for t in arcs]
        for low, high in zip(rings, rings[1:]):
            for k in range(sides): self.faces += [(low[k], high[k], high[k+1]), (low[k], high[k+1], low[k+1])]
        # Closed ends: the underside of the stem, the cut face of a limb, and its tip.
        for ring, tip in ((rings[0], False), (rings[-1], True)):
            for k in range(1, sides-1): self.faces.append((ring[0], ring[k+1], ring[k]) if tip else (ring[0], ring[k], ring[k+1]))
    def sheet(self, corners, i, slot):
        a = [self.vertex(*corner, i, slot, k) for k, corner in enumerate(corners)]
        self.faces += [(a[0], a[3], a[2]), (a[0], a[2], a[1])]

def levels(a):
    tree = Tree(a)
    depth, needle = [l['depth'] for l in tree.limbs], a['whorl'] > 1
    for level in range(3):
        wood, leaves = Mesh(), Mesh()
        if level < 2:
            stem = [-1, 0, .06, .16, .36, 1, 1.07, 1.2, 1.36, 1.52, 1.68, 1.83, 1.94, 2] if not level else [-1, 0, .25, 1, 1.3, 1.65, 2]
            wood.tube(tree, 0, stem, (16 if needle else 20) if not level else 8)
            for i, d in enumerate(depth):
                if not i or level and abs(d) != 1 and (d > 2 or needle): continue
                if level: shape = ([0, .5, 1], 4) if d == 1 and not needle else ([0, 1], 3)
                elif d == 1: shape = ([0, .05, .5, 1], 5) if needle else ([0, .05, .3, .6, 1], 7)
                else: shape = {-1: ([0, .2, .4, .6, 1], 6), 2: ([0, 1] if needle else [0, .5, 1], 3 if needle else 5), 3: ([0, 1], 3)}[d]
                wood.tube(tree, i, *shape)
            # Keep every cluster near. Farther off, one sprig stands for a cluster.
            for i in tree.shoots:
                for j in range(4):
                    for c in range(8) if not level and not needle else [1]:
                        if level and needle and j%2: continue
                        leaves.sheet(tree.sprig(i, 8*j+c), i, 8*j+c)
        else:
            def plane(mesh, angle, low, high, w, slot):
                d, n = (cos(angle), 0, sin(angle)), (-sin(angle), 0, cos(angle))
                mesh.sheet([(add(mul(d, x*w), (0, 1, 0), y), n) for x, y in ((-1, low), (-1, high), (1, high), (1, low))], 0, slot)
            plane(wood, 0, -.065, tree.h, tree.foot, 0)
            for i in range(3): plane(leaves, pi*i/3+.2, tree.base, tree.h, tree.R, i)
        yield tree, wood, leaves

def main():
    recipes, out = map(pathlib.Path, sys.argv[sys.argv.index('--')+1:])
    for a in json.loads(recipes.read_text()):
        folder = out/a['model']
        folder.mkdir(parents=True, exist_ok=True)
        bounds, sprigs = [], []
        for level, (tree, wood, leaves) in enumerate(levels(a)):
            spread = list(zip(*wood.points, *leaves.points))
            bounds.append([max(v)-min(v) for v in spread])
            sprigs.append(len(leaves.faces)//2)
            export(folder/f"{a['model']}-l{level}", level, tree, {'stem': (wood, a['woods'][level], a['bark']), 'sprays': (leaves, a['blades'][level], a['leaf'])})
        sockets = [['leader', (0, tree.h, 0)]]+[[f'arm-{n}', point(tree.limbs[i], 1)] for n, i in enumerate(i for i, l in enumerate(tree.limbs) if l['depth'] == 1)]
        # The fork graph with the rest length and base diameter of every limb.
        axes = [[*axis, round(sqrt(dot(*[add(l['q'], l['p'], -1)]*2)), 4), round(2*l['r'], 5)] for axis, l in zip(tree.axes, tree.limbs)]
        (folder/'growth.json').write_text(json.dumps(dict(axes=axes, bounds=bounds, sockets=sockets, foot=tree.foot, sprigs=sprigs)))

def export(path, level, tree, parts):
    if not bpy:
        path.with_suffix('.json').write_text(json.dumps({k: dict(points=m.points, normals=m.normals, address=m.address, faces=m.faces) for k, (m, _, _) in parts.items()}))
        return
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system, scene.unit_settings.scale_length = 'METRIC', 1
    def node(name, data=None, at=(0, 0, 0)):
        o = bpy.data.objects.new(name, data)
        scene.collection.objects.link(o)
        o.location = (at[0], -at[2], at[1])
        return o
    node('socket__leader', at=(0, tree.h, 0))
    for n, l in enumerate(l for l in tree.limbs if l['depth'] == 1): node(f'socket__arm-{n}', at=point(l, 1))
    for part, (m, slot, colour) in parts.items():
        swap = lambda v: (v[0], -v[2], v[1])
        mesh = bpy.data.meshes.new(part)
        mesh.from_pydata([swap(v) for v in m.points], [], m.faces)
        mesh.polygons.foreach_set('use_smooth', [True]*len(m.faces))
        mesh.normals_split_custom_set_from_vertices([swap(n) for n in m.normals])
        for j, name in enumerate(('_AXIS', '_ARC', '_RING')):
            mesh.attributes.new(name, 'FLOAT', 'POINT').data.foreach_set('value', [float(v[j]) for v in m.address])
        material = bpy.data.materials.new(slot)
        material.use_nodes = True
        shade = material.node_tree.nodes['Principled BSDF'].inputs
        linear = [((c/255+.055)/1.055)**2.4 if c > 10 else c/3294.6 for c in (colour >> 16, colour >> 8 & 255, colour & 255)]
        shade['Base Color'].default_value, shade['Roughness'].default_value = (*linear, 1), .68
        material.use_backface_culling = part == 'stem' and level < 2
        mesh.materials.append(material)
        node(f"part__{part}__{'bark' if part == 'stem' else 'blade'}__l{level}", mesh)
    bpy.ops.export_scene.gltf(filepath=str(path.with_suffix('.glb')), export_format='GLB', export_yup=True, export_attributes=True,
        export_normals=True, export_texcoords=False, export_animations=False)

try: import bpy
except ImportError: bpy = None
if '--' in sys.argv: main()
