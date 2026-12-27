"""blender -b -t 3 -P tools/things/weeds-and-volunteer-plants/grow.py [-- /absolute/rig.glb]"""
import bpy, json, sys
from math import sin, cos, pi, tan, radians
from mathutils import Vector as V
import bmesh
from pathlib import Path

root = Path(__file__).resolve().parents[3] / 'public/assets'
out = root / 'things/weeds-and-volunteer-plants'
bpy.ops.wm.read_factory_settings(use_empty=True)
mat = bpy.data.materials.new('Vegetation')
mat.use_nodes = True
shader = mat.node_tree.nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value = .68
node = mat.node_tree.nodes.new('ShaderNodeVertexColor')
node.layer_name = 'Tint'
mat.node_tree.links.new(node.outputs[0], shader.inputs[0])
manifest = {}
up = V((0, 0, 1))
zero = V((0, 0, 0))


def polar(angle, r, h=0):
    return V((cos(angle)*r, sin(angle)*r, h))


def tri(a, b, c, tint, tag=0):
    verts.extend([a, b, c])
    colours.extend([tuple(((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(tint))+(1,)]*3)
    tags.extend([(tag, 0)]*3)


def stem(a, b, r, tint, tag=0, n=3):
    axis = (b-a).normalized()
    u = axis.orthogonal().normalized()*r
    v = axis.cross(u)
    ring = [u*cos(i*2*pi/n)+v*sin(i*2*pi/n) for i in range(n)]
    for i, p in enumerate(ring):
        q = ring[i-1]
        tri(a+p, a+q, b+p, tint, tag)
        tri(b+p, a+q, b+q, tint, tag)


def plant(k, form, height, diameter, count, green):
    bend = radians([5, 12, 20][form])
    radius = diameter/2
    # Bend the final internode, keeping all buds inside the crown.
    head_height = [.006, .065, .055, .014, .008][k]
    run = min((height-head_height)*.46, radius*.48/tan(bend))
    end = V((run*tan(bend), 0, height))
    joint = up*(height-head_height-run)
    for i in range(count):
        a = (i*pi if i < 2 else (i-1)*2.39996+.21*form)
        reach = radius if i < 2 else radius*(1-.22*((i*7)%5)/5)
        base = zero
        if k >= 3 and i >= 4:
            base = joint*((i-3)/(count-3))
            reach *= .53
        f = polar(a, reach, reach*(.16+.11*(i%3)))
        w = polar(a+pi/2, reach*[.16, .27, .045, .135, .106][k])
        mid = base+.53*f+up*reach*(.20 if k == 2 else .09)
        tip = base+f
        for side in [-1, 1]:
            edge = mid+side*w-up*.004
            left = base+.28*f+.54*side*w
            right = base+.78*f+side*w*(.84 if k == 1 else .43)
            if k == 2 and i < 8:
                tri(left, edge, edge-side*w*.22+up*.001, '9aaa66')
            tri(base, left, mid, green)
            tri(mid, left, edge, green)
            tri(mid, edge, right, green)
            tri(mid, right, tip, green)
            if k in (0, 4) or (k == 3 and i < 8):
                tri(left, edge, edge-f*.27+w*side*.24, '819648' if k == 3 else green)
            if k == 1:
                tri(base, mid, mid+.08*side*w, '839754')
                tri(mid, tip, mid+.08*side*w, '839754')
    leaf = len(verts)//3
    colour = ['597541', '597541', '819648', '557957', '64754a'][k]
    stem(zero, joint, .003 if k >= 3 else .0018, '885344' if k == 2 else colour)
    buds = [end]
    for i in range([0, 1, 0, 3, 4][k]):
        buds.append(polar(i*2.4+1, radius*.78, height*(.82-.075*i)))
    necks = []
    for i, point in enumerate(buds):
        neck = point-up*head_height
        necks.append(neck)
        stem(zero if k == 1 and i else joint, neck, .0016, colour)
    stalk = len(verts)//3-leaf
    # UV.x is a discrete botanical part channel. 1 = head, 2 = seed only.
    for p, b in zip(buds, necks):
        if k == 1:
            stem(b, p, .003, 'a8a974', 1, 6)
            for j in range(12):
                q = b+polar(j*2.4, .0028, .004+j*.005)
                tri(q, q+polar(j*2.4, .001), q+up*.001, 'd8d39e', 1)
        elif k == 2:
            for j in range(5):
                tip = b+polar(j*2*pi/5, .037 if j else 0, .041 if j else .055)
                stem(b, tip, .00085, '96a65f', 1)
        elif k == 3:
            stem(b, b+up*.006, .005, '64754a')
            for j in range(6):
                tri(b+up*.003, p+polar(j*pi/3, .008), p+polar((j+.82)*pi/3, .008), 'ab5987', 1)
        else:
            rays = 16 if k == 0 else 9
            r = .017 if k == 0 else .018
            for j in range(rays):
                a = 2*pi*j/rays
                tri(b, p+polar(a, r), p+polar(a+5.6/rays, r), 'efbf29' if k == 0 else '738bda', 1)
            if k == 0:
                for j in range(8):
                    a = j*pi/4
                    tri(b+polar(a, .003), b+polar(a+.72, .003), b+polar(a+.36, .009, -.006), '597541')
                centre = p-up*.022
                globe = bmesh.new()
                bmesh.ops.create_icosphere(globe, subdivisions=1, radius=.022)
                for face in globe.faces:
                    # Narrow breaks between the parachute clusters.
                    points = [centre+v.co*.94+face.calc_center_median()*.06 for v in face.verts]
                    tri(*points, 'dedbc6', 2)
                globe.free()
    heads = len(verts)//3-leaf-stalk
    assert leaf <= 96 and stalk <= 48 and heads <= 48
    return dict(leaves=count, buds=len(buds), triangles=[leaf, stalk, heads], height=height, diameter=diameter)


for k, (name, h, d, n, tint) in enumerate([
    ('dandelion', .14, .16, 6, '527137'), ('plantain', .23, .19, 7, '486639'),
    ('crabgrass', .15, .36, 9, '819648'), ('thistle', .65, .31, 9, '557957'),
    ('chicory', .75, .32, 6, '597541')]):
    for variant in range(3):
        verts, tags, colours = [], [], []
        key = f'{name}-{variant}'
        manifest[key] = plant(k, variant, h, d, n+variant-1, tint)
        mesh = bpy.data.meshes.new(key)
        mesh.from_pydata(verts, [], [(i, i+1, i+2) for i in range(0, len(verts), 3)])
        uv = mesh.uv_layers.new()
        for loop, value in zip(uv.data, tags):
            loop.uv = value
        layer = mesh.color_attributes.new(name='Tint', type='FLOAT_COLOR', domain='POINT')
        for attr, value in zip(layer.data, colours):
            attr.color = value
        ob = bpy.data.objects.new(key, mesh)
        bpy.context.collection.objects.link(ob)
        mesh.materials.append(mat)
        ob.location = ((k-2)*.42, variant*.46, 0)


def export(path):
    bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB', export_vertex_color='ACTIVE')


export(out / 'volunteers.glb')
(out / 'manifest.json').write_text(json.dumps(manifest, indent=2)+'\n')
if '--' in sys.argv:
    # The rig shows flowering stems. Do not draw the mutually exclusive
    # seed mesh at the same time as the yellow corolla.
    for obj in bpy.context.scene.objects:
        if not obj.name.startswith('dandelion'):
            continue
        edit = bmesh.new()
        edit.from_mesh(obj.data)
        uv = edit.loops.layers.uv.active
        bmesh.ops.delete(edit, geom=[f for f in edit.faces if f.loops[0][uv].uv.x == 2], context='FACES')
        edit.to_mesh(obj.data)
        edit.free()
    bpy.ops.import_scene.gltf(filepath=str(root / 'campus-bench.glb'))
    for obj in list(bpy.context.selected_objects):
        if obj.name not in ('BackedFrame', 'BackedTimber'):
            bpy.data.objects.remove(obj, do_unlink=True)
        else:
            obj.location.y += 1.65
    export(sys.argv[-1])
