"""blender -b -t 3 -P tools/things/lawn-grass-system/blade.py [-- /absolute/stand.json /absolute/rig.glb]

One blade with unit height and root width. The game supplies each length,
width, bend and lean. The optional stand sets seeded blades beside the bench."""
import bpy, json, sys
from math import cos, sin
from pathlib import Path

root = Path(__file__).resolve().parents[3] / 'public/assets'
bpy.ops.wm.read_factory_settings(use_empty=True)
# Height, width and linear shade at each station. The darker root replaces
# the near-black lower leaves of the old clump.
stations = [(0, 1, .55), (.59, .71, .90), (1, 0, 1)]
faces = [(0, 1, 3), (0, 3, 2), (2, 3, 4)]


def mesh(name, verts, faces, shade):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    colours = data.color_attributes.new(name='Shade', domain='POINT', type='FLOAT_COLOR')
    for item, c in zip(colours.data, shade):
        item.color = (*c, 1)
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return obj


verts, shade = [], []
for u, w, k in stations:
    for side in ([-.5, .5] if w else [0]):
        verts.append((side*w, 0, u))
        shade.append((k, k, k))
mesh('Blade', verts, faces, shade)
bpy.ops.export_scene.gltf(filepath=str(root / 'things/lawn-grass-system/blade.glb'), export_format='GLB',
                          export_materials='NONE', export_normals=False, export_vertex_color='ACTIVE')

if '--' in sys.argv:
    source, target = sys.argv[sys.argv.index('--')+1:]
    stand = json.loads(Path(source).read_text())
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mat = bpy.data.materials.new('Vegetation')
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = .68
    node = mat.node_tree.nodes.new('ShaderNodeVertexColor')
    node.layer_name = 'Shade'
    mat.node_tree.links.new(node.outputs[0], shader.inputs[0])
    for plot in stand:
        verts, shade, tris = [], [], []
        for x, z, azimuth, width, height, bend in plot['blades']:
            n = len(verts)
            a, b = cos(azimuth), sin(azimuth)
            for u, w, k in stations:
                for side in ([-.5, .5] if w else [0]):
                    lean = bend*height*u*u
                    verts.append((x-b*width*w*side+a*lean, -(z+a*width*w*side+b*lean), height*u))
                    shade.append([k*c for c in plot['colour']])
            tris.extend(tuple(n+i for i in f) for f in faces)
        mesh(plot['name'], verts, tris, shade).data.materials.append(mat)
    bpy.ops.import_scene.gltf(filepath=str(root / 'campus-bench.glb'))
    for obj in list(bpy.context.selected_objects):
        if obj.name not in ('BackedFrame', 'BackedTimber'):
            bpy.data.objects.remove(obj, do_unlink=True)
        else:
            obj.location.y += 1
    bpy.ops.export_scene.gltf(filepath=target, export_format='GLB', export_vertex_color='ACTIVE')
