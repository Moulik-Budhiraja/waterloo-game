"""Wall mounted drinking fountain with bottle filler, 466.7 mm wide.

Run with blender -b --factory-startup --python-exit-code 1 --python tools/fountain.py.

Levels and depths follow page 3 of Elkay's LZS8WSLK sheet, revision
2026-05-09. Plan curves, sheet thickness, basin contours and printed marks
are read by eye from the product photograph on page 1 of the same sheet.
The bottle count is the sample reading in that photograph.
"""
import bpy
from math import cos, sin, pi, hypot
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
# Authored in millimetres as (across, out from the wall, up). One material
# style per vertex selects the matching finish in the game's shader.
STEEL, LIGHT, GRANITE, GLOW = 14, 8, 179, 178
grey = (0xaeaca4, 0)
lit = (0xaeaca4, GLOW)
button = (0xb7b5ad, 0)
emboss = (0x8e8c85, 0)
granite = (0xdad6d0, GRANITE)
steel = (0xc6cacb, STEEL)
chrome = (0xd3d8d9, STEEL)
dark = (0x1b1d1e, 0)
white = (0xf3f3ee, 0)
blue = (0x3f9ad0, 0)
screen = (0x1c6c9d, 0)
lcd = (0x9fb4ba, LIGHT)
ink = (0x10181b, 0)
led = (0x1a78d6, LIGHT)
lamp = (0xe8f2f5, LIGHT)
guard = (0xe6dfc9, 0)
parts = {}
group = 'Fixed'

def add(verts, faces, finish, smooth=34, bevel=0, toward=None, glow=None, loose=False):
    mesh = bpy.data.meshes.new(group)
    mesh.from_pydata([(x*.001, -d*.001, z*.001) for x, d, z in verts], [], faces)
    obj = bpy.data.objects.new(group, mesh)
    bpy.context.collection.objects.link(obj)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    # Separate flat marks keep the winding they were given.
    if not loose:
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.normals_make_consistent(inside=False)
        bpy.ops.object.mode_set(mode='OBJECT')
    # An open sheet has no inside. Face it toward a point on its visible side,
    # since the game draws front faces only.
    if toward:
        eye = Vector((toward[0]*.001, -toward[1]*.001, toward[2]*.001))
        if sum((eye-f.center).normalized().dot(f.normal)*f.area for f in mesh.polygons) < 0:
            mesh.flip_normals()
    if bevel:
        mod = obj.modifiers.new('Edge', 'BEVEL')
        mod.width = bevel*.001; mod.segments = 2; mod.angle_limit = .6
        bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.shade_smooth_by_angle(angle=smooth*pi/180)
    for mod in list(obj.modifiers): bpy.ops.object.modifier_apply(modifier=mod.name)
    rgb, style = finish
    colour = tuple(((rgb >> s & 255)/255)**2.2 for s in (16, 8, 0))+(1,)
    mesh = obj.data
    tone = mesh.color_attributes.new(name='Color', type='FLOAT_COLOR', domain='POINT')
    kind = mesh.attributes.new('_SURFACE', 'FLOAT', 'POINT')
    for i in range(len(mesh.vertices)):
        tone.data[i].color = colour
        kind.data[i].value = style
    # Surface coordinates are in metres, so finishes keep their real pitch.
    uv = mesh.uv_layers.new(name='UVMap')
    for face in mesh.polygons:
        n = [abs(v) for v in face.normal]
        a, b = ((1, 2) if n[0] == max(n) else (0, 2) if n[1] == max(n) else (0, 1))
        for i in face.loop_indices:
            co = mesh.vertices[mesh.loops[i].vertex_index].co
            # The lit alcove stores its lamp strength here instead.
            uv.data[i].uv = (glow(co.x*1000, co.z*1000), 0) if glow else (co[a], co[b])
    parts.setdefault(group, []).append(obj)
    return obj

def loft(rings, finish, first=True, last=True, closed=True, **kw):
    n = len(rings[0])
    verts = [p for r in rings for p in r]
    faces = []
    for i in range(len(rings)-1):
        for j in range(n if closed else n-1):
            k = (j+1) % n
            faces.append((i*n+j, i*n+k, i*n+n+k, i*n+n+j))
    if first: faces.append(tuple(range(n)))
    if last: faces.append(tuple(range(len(verts)-n, len(verts))))
    return add(verts, faces, finish, **kw)

def extrude(shape, back, front, finish, **kw):
    return loft([[(x, d, z) for x, z in shape] for d in (back, front)], finish, **kw)

def box(x, d, z, w, e, h, finish, **kw):
    return extrude([(x-w/2, z-h/2), (x+w/2, z-h/2), (x+w/2, z+h/2), (x-w/2, z+h/2)], d-e/2, d+e/2, finish, **kw)

def corner(cx, cz, r, start, n=7):
    return [(cx+r*cos(start+pi/2*i/n), cz+r*sin(start+pi/2*i/n)) for i in range(n+1)]

def arch(w, low, top, r):
    """Open at the bottom, traced from the right foot to the left foot."""
    return [(w, low)]+corner(w-r, top-r, r, 0)+corner(-w+r, top-r, r, pi/2)+[(-w, low)]

def disc(x, d, z, r, h, finish, axis='d', n=20):
    c = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n)) for i in range(n)]
    if axis == 'd': rings = [[(x+a, e, z+b) for a, b in c] for e in (d, d+h)]
    elif axis == 'x': rings = [[(e, d+a, z+b) for a, b in c] for e in (x, x+h)]
    else: rings = [[(x+a, d+b, e) for a, b in c] for e in (z, z+h)]
    return loft(rings, finish)

SAG = 19
def bow(x):
    """The front edge bulges evenly toward the user."""
    return SAG*(x/229)**2

def plan(inset=0, back=0, front=478, half=229, r=58):
    """Closed outline of the basin, from the wall around the curved front."""
    w, f, c = half-inset, front-inset, max(r-inset, 12)
    side = f-SAG*((w-c)/229)**2
    pts = [(-w, back), (-w, back+30), (-w, (back+side-c)/2), (-w, side-c)]
    pts += [(-w+c-c*cos(pi/2*i/8), side-c+c*sin(pi/2*i/8)) for i in range(1, 9)]
    pts += [(x, f-bow(x)) for x in [(-1+2*i/12)*(w-c) for i in range(1, 12)]]
    pts += [(w-c+c*sin(pi/2*i/8), side-c+c*cos(pi/2*i/8)) for i in range(0, 8)]
    pts += [(w, side-c), (w, (back+side-c)/2), (w, back+30), (w, back)]
    return pts

def rim(d):
    """796 mm at the front, rising to the foot of the bottle filler."""
    return 796+31*min(1, max(0, (478-d)/388))

# Cabinet. The front slopes back from 270 mm to 159 mm at the foot.
def tray(w, depth, z, r=9):
    return [(-w, 0, z)]+[(-w+r-r*cos(pi/2*i/4), depth-r+r*sin(pi/2*i/4), z) for i in range(5)] \
        +[(w-r+r*sin(pi/2*i/4), depth-r+r*cos(pi/2*i/4), z) for i in range(5)]+[(w, 0, z)]
loft([tray(221.5, 157, 318), tray(223.5, 159, 320), tray(223.5, 270, 661), tray(223.5, 278, 684)], granite, smooth=40)
for x in (-178, 178):
    disc(x, 120, 314.6, 6, 3.5, steel, 'z', 10)

# Moulded apron, with clear knee space below 686 mm.
group = 'Combustible_Polymer'
loft([[(x, d, 660) for x, d in tray2] for tray2 in [[(p[0]*229/223.5, p[1]) for p in tray(223.5, 270, 0)]]]
     +[[(p[0]*229/223.5, p[1], 690) for p in tray(223.5, 279, 0)]], grey, smooth=40)
loft([[(x, d, 686) for x, d in plan(9)], [(x, d, 688.5) for x, d in plan(3)], [(x, d, 695) for x, d in plan()],
      [(x, d, 774) for x, d in plan()], [(x, d, 774) for x, d in plan(6)], [(x, d, 741) for x, d in plan(6)]], grey, smooth=50)
group = 'Fixed'
loft([[(x, d, 772) for x, d in plan(2.5)], [(x, d, 777) for x, d in plan(2.5)]], dark, False, False)

# Pressed stainless basin. Each ring is a constant step inside the last.
def ring(inset, drop=0, level=None, back=0):
    return [(x, d, level if level is not None else rim(d)-drop) for x, d in plan(inset, back)]
rings = [ring(0, level=776), ring(0, 4), ring(3, .4), ring(13, .6, back=9), ring(17, 3, back=13), ring(21, 10, back=17), ring(21.5, 15, back=17.5)]
loft(rings, steel, first=False, last=False, smooth=60, toward=(0, 250, 1500))

# Two levels inside. A dished ledge crosses the back and bends toward the
# user at either end. The step below it drops to the bowl.
W, F, C, BACK = 208.5, 457.5, 37.5, 16
EDGE = F-SAG*((W-C)/229)**2
def reach(x):
    x = abs(x)
    return F-bow(x) if x <= W-C else EDGE-C+max(0, C*C-(x-W+C)**2)**.5
def ridge(x): return 142+46*(x/190)**2
def ease(t):
    t = min(1, max(0, t)); return t*t*(3-2*t)
def depth(x, d):
    ledge = 799-7*ease((d-BACK-14)/40)*ease((ridge(x)-d)/26)*ease((W-abs(x))/50)
    bowl = 748+5*((d-200)/250)
    t = (d-ridge(x))/34
    field = ledge+(bowl-ledge)*(.12*ease(t)+.88*min(1, max(0, t)))
    a = abs(x)
    near = C-hypot(a-W+C, d-EDGE+C) if a > W-C and d > EDGE-C else min(W-a, reach(x)-d)
    near = min(near, d-BACK)
    # Rolled side walls, steep at the rim and eased into the floor.
    wall = rim(d)-12-70*(1-(1-min(1, near/30))**1.7)
    return max(field, wall)
side_steps = [0, 2.5, 6, 11, 17, 24, 32, 46, 66, 92, 120, 150]
across = [-W+v for v in side_steps]+[-27, 0, 27]+[W-v for v in reversed(side_steps)]
def column(x):
    r, f = ridge(x), reach(x)
    rows = [BACK+v for v in (0, 3, 8, 15, 24, 36, 60)]+[(BACK+60+r)/2, r-14, r-4, r, r+4, r+17, r+30, r+34, r+42]
    rest = r+42
    return rows+[rest+(f-32-rest)*t for t in (.3, .65, 1)]+[f-v for v in (24, 17, 11, 6, 2.5, 0)]
grid = [[(x, d, depth(x, d)) for d in column(x)] for x in across]
loft(grid, steel, False, False, closed=False, smooth=34, toward=(0, 250, 1500))

# Bottle rest, with five studs in front of its strainer.
def shelf(w, front, z):
    return [(-w, 22, z), (-w, front-13, z), (-w+12, front, z), (w-12, front, z), (w, front-13, z), (w, 22, z)]
loft([shelf(86, 186, 747), shelf(73, 168, 784), shelf(68, 164, 803), shelf(64, 160, 807)], steel, False, bevel=3, smooth=45)
disc(0, 82, 806.6, 15, 1.2, chrome, 'z', 20)
disc(0, 82, 807.8, 11.5, .4, dark, 'z', 20)
for i in range(-1, 2):
    box(i*6.5, 82, 808.4, 1.8, 20-5*abs(i), .9, chrome)
for i in range(-2, 3):
    loft([[(i*21+r*cos(2*pi*j/10), 138+r*sin(2*pi*j/10), z) for j in range(10)] for r, z in ((4.6, 806.5), (4.4, 809.5), (2.8, 811.5))], chrome, False, smooth=60)

# Filler: a folded steel surround, moulded alcove and one-piece cap.
outer = [(-225, 815), (-225, 1282), (225, 1282), (225, 815)]
extrude(outer+arch(217, 815, 1182, 43), 0, 87, steel, bevel=1.2)
group = 'Combustible_Polymer'
trim = arch(221, 815, 1186, 47)
extrude(trim+arch(210, 815, 1165, 36)[::-1], 80, 90, grey, bevel=2.4, smooth=50)
loft([[(x, d, z) for x, z in arch(w, 798, top, r)] for w, top, r, d in
      ((210, 1165, 36, 88), (207, 1162, 36, 52), (202, 1157, 36, 38), (192, 1147, 33, 30), (178, 1133, 30, 27.5))],
     grey, False, False, closed=False, smooth=60, toward=(0, 70, 1000))
# A lamp beside the nozzle washes the panel behind it.
def wash(x, z):
    return .95*2.718**(-(x/34)**2-((1128-z)/44)**2)+.2*2.718**(-(x/120)**2-((1128-z)/190)**2)
def roof(x):
    x = abs(x)
    return 1134 if x < 149 else 1104+max(0, 900-(x-149)**2)**.5
spread = [0, 8, 16, 24, 33, 43, 56, 72, 92, 116, 149, 160, 170, 176, 179]
spread = [-x for x in reversed(spread[1:])]+spread
loft([[(x, 27.5, 798+(roof(x)-798)*(1-(1-i/18)**1.5)) for i in range(19)] for x in spread], lit, False, False, closed=False,
     toward=(0, 900, 1000), glow=wash)
cap = [(-229, 1279)]+[(229, 1279)]+corner(215, 1296, 14, 0)+corner(-215, 1296, 14, pi/2)
extrude(cap, 0, 90, grey, bevel=2, smooth=50)
# The cap drops behind the display with a small fillet at either side.
tab = [(-92, 1284)]+[(-92+14*sin(pi/2*i/5), 1265+14*cos(pi/2*i/5)) for i in range(6)] \
    +[(-66-12*cos(pi/2*i/5), 1208-12*sin(pi/2*i/5)) for i in range(6)]
tab += [(-x, z) for x, z in reversed(tab)]
extrude(tab, 84, 90, grey, bevel=1.8, smooth=50)
nozzle = [(27, 1166), (24, 1148), (19, 1143)]
loft([[(r*cos(2*pi*i/20), 56+r*.86*sin(2*pi*i/20), z) for i in range(20)] for r, z in nozzle], grey, smooth=50)
group = 'Fixed'
disc(0, 56, 1136, 9, 8, chrome, 'z', 16)
disc(0, 56, 1135.4, 6.4, 1, dark, 'z', 16)
box(0, 37, 1141.5, 22, 7, 2, lamp)

# Printed guides and sensor, with the lens at 979 mm.
def stroke(points, w, finish, d=28.2):
    left, right = [], []
    for i, (x, z) in enumerate(points):
        a, b = points[max(0, i-1)], points[min(len(points)-1, i+1)]
        l = hypot(b[0]-a[0], b[1]-a[1])
        u, v = -(b[1]-a[1])/l*w/2, (b[0]-a[0])/l*w/2
        left.append((x+u, d, z+v)); right.append((x-u, d, z-v))
    n = len(points)
    obj = add(left+right, [(i, i+1, n+i+1, n+i) for i in range(n-1)], finish, toward=(0, 900, 1000))
    return obj
# A cup outline, open at the top, around a bottle drawn in graded dots.
cup = [(43, 1050), (43, 880)]+[(20+23*cos(pi/2*i/6), 880-23*sin(pi/2*i/6)) for i in range(1, 7)]
stroke(cup+[(-x, z) for x, z in reversed(cup)], 1.5, white)
def girth(z):
    return 29 if z < 1032 else 10.5+18.5*max(0, (1054-z)/22)
verts, faces = [], []
for row in range(52):
    z = 869+row*4.95
    size = 2.15-1.3*(z-869)/255
    for k in range(-6, 7):
        x = (k+.5*(row % 2))*5.7
        if abs(x) > girth(z) or hypot(x, z-979) < 10.5: continue
        o = len(verts)
        verts += [(x+size*cos(pi/3*j), 28.2, z+size*sin(pi/3*j)) for j in range(6)]
        faces.append(tuple(range(o, o+6)))
add(verts, faces, blue, loose=True)

# Lettering drawn as strokes on a unit cell, wide and slanted for the mark.
GLYPH = {
    'E': [[(1, 1), (0, 1), (0, 0), (1, 0)], [(0, .5), (.85, .5)]], 'L': [[(0, 1), (0, 0), (1, 0)]],
    'K': [[(0, 1), (0, 0)], [(1, 1), (.12, .5), (1, 0)]], 'A': [[(0, 0), (.5, 1), (1, 0)], [(.22, .34), (.78, .34)]],
    'Y': [[(0, 1), (.5, .48), (1, 1)], [(.5, .48), (.5, 0)]], 'F': [[(1, 1), (0, 1), (0, 0)], [(0, .5), (.8, .5)]],
    'I': [[(.5, 1), (.5, 0)]], 'T': [[(0, 1), (1, 1)], [(.5, 1), (.5, 0)]], 'N': [[(0, 0), (0, 1), (1, 0), (1, 1)]],
    'R': [[(0, 0), (0, 1), (.8, 1), (1, .85), (1, .65), (.8, .5), (0, .5)], [(.45, .5), (1, 0)]],
    'O': [[(.5+.5*cos(2*pi*i/12), .5+.5*sin(2*pi*i/12)) for i in range(13)]]}
def letters(text, x, z, width, high, weight, finish, d, slant=0):
    pitch = width/(len(text)-.28)
    for i, c in enumerate(text):
        for line in GLYPH[c]:
            stroke([(x+(i+.72*a)*pitch+slant*b*high, z+b*high) for a, b in line], weight, finish, d)
letters('ELKAY', -138, 1027, 52, 10, 2.3, white, 28.2, .25)
letters('FILTRATION', -138, 1011, 74, 7.5, 1.1, blue, 28.2)

# Boxed guides: a hand at the sensor, then a bottle under the spout.
for x in (81, 122):
    frame = corner(x+14, 900, 4, 0, 3)+corner(x-14, 900, 4, pi/2, 3)+corner(x-14, 862, 4, pi, 3)+corner(x+14, 862, 4, 3*pi/2, 3)
    stroke(frame+frame[:2], 1, white)
    stroke([(x+1, 900), (x+1, 894), (x+12, 894), (x+12, 864), (x+3, 863)], .9, white)
extrude([(66, 872), (71, 870), (80, 872), (86, 878), (85, 881), (79, 878), (80, 885), (77, 886), (74, 879), (66, 879)], 27.6, 28.2, white)
extrude([(119, 868), (127, 868), (127, 881), (125, 884), (125, 889), (121, 889), (121, 884), (119, 881)], 27.6, 28.2, white)
extrude([(107, 871), (118, 871), (118, 878), (107, 877)], 27.6, 28.2, white)
group = 'Breakable_Optics'
disc(0, 27.6, 979, 6, 1.2, dark, n=18)
plate = corner(51, 1284, 4, 0, 3)+corner(-51, 1284, 4, pi/2, 3)+corner(-51, 1221, 4, pi, 3)+corner(51, 1221, 4, 3*pi/2, 3)
extrude(plate, 89, 91, screen, bevel=.6)
letters('ELKAY', -27, 1268, 52, 9, 2.1, white, 91.3, .25)
letters('FILTRATION', -27, 1257.5, 55, 5, .9, white, 91.3)
# Filter panel with a level bar over three blue status lights.
panel = [(-43, 1249), (-43, 1225), (-12, 1225), (-12, 1249), (-43, 1249), (-43, 1245)]
stroke(panel, .9, white, 91.3)
box(-27.5, 91.2, 1242.5, 20, .5, 2.6, white)
box(-27.5, 91.2, 1226.5, 30, .5, 3, white)
for i in (-1, 0, 1):
    disc(-27.5+i*8.5, 91, 1234.5, 2.3, .6, led, n=12)
# Backlit bottle counter.
box(22, 91.2, 1241, 46, .6, 15, lcd)
SEGMENT = [((0, 1), (1, 1)), ((1, 1), (1, .5)), ((1, .5), (1, 0)), ((0, 0), (1, 0)), ((0, .5), (0, 0)), ((0, 1), (0, .5)), ((0, .5), (1, .5))]
LIT = {'0': '012345', '2': '01643', '5': '05623', '4': '5612', '9': '012356', '7': '012'}
for i, c in enumerate('00025497'):
    for k in LIT[c]:
        stroke([(2.6+i*5.1+a*3.1, 1236.3+b*9.4) for a, b in SEGMENT[int(k)]], .85, ink, 91.8)

group = 'Fixed'
# Three push bars. Columns follow the curve of the moulding beneath.
def pill(w, h, grow=0):
    r = h/2
    xs = [-w/2+r-r*cos(pi/2*i/6) for i in range(7)]
    xs += [(-1+2*i/6)*(w/2-r) for i in range(1, 6)]+[w/2-r+r*sin(pi/2*i/6) for i in range(7)]
    half = lambda x: max(.4, (r*r-max(0, abs(x)-w/2+r)**2)**.5 if abs(x) < w/2 else .4)
    return [(x, half(x)) for x in xs]
def bar(place, w, h, back, front, finish, soft=0):
    c = pill(w, h)
    outline = [(x, t) for x, t in c]+[(x, -t) for x, t in reversed(c)]
    n, m = len(outline), len(c)
    levels = [(1, back), (1, front-soft), (1-2*soft/h, front)] if soft else [(1, back), (1, front)]
    verts = [place(x*(1 if s == 1 else 1-2*soft/w), z*s, e) for s, e in levels for x, z in outline]
    faces = [(i*n+j, i*n+(j+1) % n, i*n+n+(j+1) % n, i*n+n+j) for i in range(len(levels)-1) for j in range(n)]
    o = len(verts)-n
    faces += [(o+i, o+i+1, o+n-2-i, o+n-1-i) for i in range(m-1)]
    return add(verts, faces, finish, smooth=50)
def mark(line, x, wide, z, high, weight):
    made = stroke([(x+a*wide+b*3.5, z+b*high) for a, b in line], weight, emboss, 0)
    for v in made.data.vertices:
        v.co.y = -(482.75-bow(v.co.x*1000))*.001
front = lambda x, z, e: (x, e-bow(x), 735+z)
bar(front, 216, 62, 470, 478.7, dark)
for s in (-1, 1):
    bar(lambda x, z, e: (s*e, 291.5+x, 735+z), 137, 62, 220, 229.6, dark)
group = 'Movable_Polymer'
bar(front, 210, 56, 470, 482.6, button, 2.4)
for s in (-1, 1):
    bar(lambda x, z, e: (s*e, 291.5+x, 735+z), 131, 56, 220, 233.35, button, 2)
# Raised maker's mark on the front bar.
for i, c in enumerate('ELKAY'):
    for line in GLYPH[c]:
        mark(line, -55+i*23.5, 16.5, 727, 15, 3)

# Louvres and the joint between the apron and its rear panel.
group = 'Fixed'
for s in (-1, 1):
    for d in (67, 153):
        for i in range(11):
            box(s*229, d, 667.5+i*9.2, 1, 78, 4.4, dark)
        # Second bank, pressed into the cabinet below the moulding.
        for i in range(8):
            box(s*223.5, d, 546+i*12, 1, 74, 5, dark)
    box(s*229, 208, 734, .7, 1.4, 79, dark)

# Flexible mouthguard around an orifice at 835 mm.
disc(149, 408, 750, 24, 12, chrome, 'z', 22)
path = [(149, 760, 14, 15), (149, 800, 14, 17), (148, 820, 13, 20), (145, 838, 11, 22), (138, 857, 8.5, 22), (129, 873, 6.5, 19), (121, 884, 4.5, 13), (118, 889, 2, 5)]
loft([[(x+a*cos(2*pi*i/16), 408+b*sin(2*pi*i/16), z) for i in range(16)] for x, z, a, b in path[:3]], chrome, smooth=60)
group = 'Combustible_Polymer'
loft([[(x+a*cos(2*pi*i/16), 408+b*sin(2*pi*i/16), z) for i in range(16)] for x, z, a, b in path[2:]], guard, smooth=60)
group = 'Fixed'
disc(127, 408, 835, 5.5, 11, chrome, 'x', 12)
disc(126.6, 408, 835, 3.2, .6, dark, 'x', 10)

mat = bpy.data.materials.new('Fountain')
for name, objects in parts.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects: o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    bpy.context.object.name = bpy.context.object.data.name = name
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/fountain.glb'),
    export_format='GLB', export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False,
    export_attributes=True)
