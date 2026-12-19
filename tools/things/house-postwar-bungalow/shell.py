"""blender -b --factory-startup --python-exit-code 1 -P tools/things/house-postwar-bungalow/shell.py"""
import bpy
import json
import math
from pathlib import Path

root = Path(__file__).resolve().parents[3] / 'public/assets'
house = next(b for b in json.loads((root / 'campus.json').read_text())['blocks'] if b['id'] == 219962485)
form = house['city']['form']
x, z = form['origin']
c, s = math.cos(form['yaw']), math.sin(form['yaw'])
plate = house['base'] + house['h'] - form['rise']
floor = plate - 2.62
base = floor - 2.50
outline = [(a-x, b-z) for a, b in house['p']]
bpy.ops.wm.read_factory_settings(use_empty=True)


def inset(distance):
    result = []
    for i, (a, b) in enumerate(outline):
        def normal(point):
            u, v = point[0]-a, point[1]-b
            return v/math.hypot(u, v), -u/math.hypot(u, v)
        u, v = normal(outline[(i+1) % 4])
        m, n = normal(outline[i-1])
        scale = distance / (1-u*m-v*n)
        result.append((a+(u-m)*scale, b+(v-n)*scale))
    return result


def layer(points, y):
    return [(a, -b, y) for a, b in points]


def part(name, colour, faces):
    mesh = bpy.data.meshes.new(name)
    vertices, indices, coords = [], [], []
    for face, uv in faces:
        indices.append(list(range(len(vertices), len(vertices)+len(face))))
        vertices.extend(face)
        coords.extend(uv)
    mesh.from_pydata(vertices, [], indices)
    assert not mesh.validate()
    uv = mesh.uv_layers.new()
    for loop in mesh.loops:
        uv.data[loop.index].uv = coords[loop.vertex_index]
    material = bpy.data.materials.new(name)
    material.diffuse_color = [((ch/255+.055)/1.055)**2.4 for ch in bytes.fromhex(colour)] + [1]
    material.roughness = .85
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = material.diffuse_color
    shader.inputs["Roughness"].default_value = .85
    mesh.materials.append(material)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)


def band(low, high, reverse=False):
    faces = []
    offset = 0
    for i in range(4):
        j = (i+1) % 4
        end = offset + math.dist(low[i], low[j])
        face = [low[i], low[j], high[j], high[i]]
        uv = [(u, p[2]-floor) for u, p in zip([offset, end, end, offset], face)]
        if reverse:
            face.reverse()
            uv.reverse()
        faces.append((face, uv))
        offset = end
    return faces


def cap(points):
    return points, [p[:2] for p in points]


def slab(name, y, thickness, ring, colour):
    lo, hi = layer(ring, y-thickness), layer(ring, y)
    part(name, colour, band(lo, hi) + [cap(hi), cap(lo[::-1])])


def walls(name, bottom, top, thickness, colour):
    inner = inset(thickness)
    lo, hi = layer(outline, bottom), layer(outline, top)
    a, b = layer(inner, bottom), layer(inner, top)
    part(name, colour, band(lo, hi) + band(a, b, True) + band(hi, b) + band(a, lo))


slab('basement', base, .15, outline, 'ACA79D')
walls('foundation', base, floor-.25, .20, 'A59F94')
slab('main', floor, .25, inset(-.025), 'C0BBAF')
walls('brick', floor, plate-.18, .25, 'AA7354')
slab('ceiling', plate, .18, outline, 'AA7354')

# Extend both slopes by the same drop. The fitted hip and half-depth differ.
w, d = form['w']/2, form['d']/2
r = w-form['hip']
e = w + form['hip']*.15/form['rise']
f = d + .45

def point(u, v):
    return c*u+s*v, -s*u+c*v


edge = [point(u, v) for u, v in [(-e, -f), (-e, f), (e, f), (e, -f)]]
lip = layer(edge, plate-.15)
under = layer(edge, plate-.29)
# Return the soffit to the wall, leaving the attic enclosed.
part('fascia', 'E2DFD2', band(under, lip) + band(under, layer(outline, plate-.29), True))
left, right = layer([point(-r, 0), point(r, 0)], plate+form['rise'])
faces = []
for i, peaks in enumerate([[left], [right, left], [right], [left, right]]):
    a, b = lip[i], lip[(i+1) % 4]
    face = [a, b] + peaks
    uv = [(sum((p[j]-a[j])*(b[j]-a[j]) for j in range(2))/math.dist(a, b),
           (p[2]-a[2])*math.sqrt(10)) for p in face]
    faces.append((face, uv))
part('roof', '515458', faces)
assert len(bpy.context.scene.objects) == 7
out = root / 'things/house-postwar-bungalow/shell.glb'
out.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_yup=True)
