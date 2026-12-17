"""Isolated study, metres, Blender +Y toward back. Run using factory startup.
Observed shape from 38Hk0D6nZZ, proportions and hidden joinery estimated.
Creates a new scene, leaving any source scene alone. No file exported.
"""
import bpy
from math import cos, sin, pi

scene = bpy.data.scenes.new("Lazeez | dining chair study")
scene.unit_settings.system = 'METRIC'
bpy.context.window.scene = scene
parts = []


def finish(name, rgb, roughness):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    if bpy.app.version < (5, 0, 0):
        m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs['Base Color'].default_value = m.diffuse_color
    p.inputs['Roughness'].default_value = roughness
    return m


wood = finish("Dark brown frame", (.047, .028, .021), .43)
green = finish("Lime upholstery", (.32, .48, .052), .55)


def loft(name, rings, material=wood):
    # Rings run counterclockwise as seen from the end of the sweep.
    n = len(rings[0])
    last = n * (len(rings) - 1)
    faces = [tuple(reversed(range(n))), tuple(range(last, last + n))]
    for start in range(0, last, n):
        for j in range(n):
            a, b = start + j, start + (j + 1) % n
            faces.append((a, b, b+n, a+n))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([v for ring in rings for v in ring], [], faces)
    assert not mesh.validate()
    mesh.update()
    mesh.materials.append(material)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    parts.append(obj)
    if material == wood:
        bevel = obj.modifiers.new('Eased edges', 'BEVEL')
        bevel.width = .0018
        bevel.segments = 2
        bevel.angle_limit = .45
    else:
        for poly in list(mesh.polygons)[2:]:
            poly.use_smooth = True


corners = [(-1,-1), (1,-1), (1,1), (-1,1)]


def rect(x, y, z, w, d):
    return [(x+i*w/2, y+j*d/2, z) for i, j in corners]


def block(name, x, y, z, w, d, h):
    loft(name, [rect(x, y, z+k*h/2, w, d) for k in (-1,1)])


for side in (-1, 1):
    x = side*.185
    loft("Front leg", [rect(x, -.168, z, w, w) for z, w in [(0,.031), (.415,.039)]])
    # The raked lower segment, narrow waist and flared top read in profile.
    loft("Swept rear stile", [
        rect(side*u, y, z, w, d) for z, y, u, w, d in [
            (0,.218,.185,.031,.031), (.14,.181,.185,.033,.033),
            (.30,.163,.185,.035,.038), (.412,.165,.185,.038,.040),
            (.59,.183,.185,.041,.037), (.78,.205,.184,.055,.035),
            (.89,.216,.184,.058,.036)]])
    block("Side stretcher", x, .005, .166, .022, .346, .028)
    block("Side apron", x, 0, .387, .035, .34, .055)
    block("Cross stretcher", 0, side*.173, .197, .371, .022, .028)
    block("Cross apron", 0, side*.167, .387, .37, .033, .055)

# Two bowed rails leave an actual opening. The rear face follows the stile rake.
for name, low, high in [('Panel',.627,.781), ('Crest',.835,.889)]:
    loft(name, [[(x, .183+.11*(z-.59)+.008*(1-(x/.160)**2)+j*.015, z)
                 for j, z in [(-1,low),(1,low),(1,high),(-1,high)]]
                for x in [i*.160/4 for i in range(-4,5)]])


def pad_ring(width, depth, radius, height):
    ring = []
    for k, (a, b) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for i in range(5):
            t = (k+i/4)*pi/2
            x = a*(width/2-radius)+radius*cos(t)
            y = b*(depth/2-radius)+radius*sin(t)-.009
            # Ease the two back corners around the through-stiles.
            ring.append((x*(1-.35*max(0, y-.072)/.104), y, height))
    return ring


loft('Rolled cushion', [pad_ring(*params) for params in [
    (.401,.382,.038,.413), (.426,.406,.046,.426), (.426,.406,.046,.448),
    (.404,.387,.041,.467), (.350,.330,.04,.477), (.196,.18,.037,.482)]], green)
coords = [v.co for obj in parts for v in obj.data.vertices]
bounds = [(min(v[i] for v in coords),max(v[i] for v in coords)) for i in range(3)]
assert bounds[0][1] < .218 and bounds[1][1] < .243 and abs(bounds[2][1]-.89) < 1e-6
print("Chair bounds, metres", bounds)
