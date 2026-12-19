"""Generate review candidates only. No scene or physics registration."""
import bpy
import json
from pathlib import Path
import sys
import traceback

root = Path(sys.argv[-1])
jobs = json.loads((root / 'jobs.json').read_text())
results = []

def collision_candidates(mesh):
    # Weld coincident glTF seam vertices, but keep disconnected solids separate.
    points = [tuple(v.co) for v in mesh.vertices]
    parents = {p:p for p in points}
    def find(a):
        while parents[a] != a:
            parents[a] = parents[parents[a]]
            a = parents[a]
        return a
    for e in mesh.edges:
        a,b = (points[i] for i in e.vertices)
        parents[find(a)] = find(b)
    islands = {}
    for p in parents:
        islands.setdefault(find(p), []).append(p)
    shapes = []
    for ps in islands.values():
        # Blender Z-up to game Y-up, in the local part frame.
        axes = list(zip(*[(x,z,-y) for x,y,z in ps]))
        size = [max(a)-min(a) for a in axes]
        if min(size) <= 0:
            continue
        shapes.append(dict(id='box-'+str(len(shapes)), type='box', size=size,
                           center=[(max(a)+min(a))/2 for a in axes], rotation=[0,0,0,1]))
    return shapes

def generate(job):
    directory = root / job['id']
    directory.mkdir()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    bpy.ops.import_scene.gltf(filepath=str(directory.parent / (job['id']+'.glb')))
    parts = []
    meshes = []
    for o in scene.objects:
        if o.type != 'MESH' or any(c.name == 'glTF_not_exported' for c in o.users_collection):
            continue
        idx = o.get('catalogueIndex')
        if idx is None:
            raise ValueError('Missing source index '+o.name)
        meshes.append((o,o.data))
        parts.append(dict(index=idx, name=o.name, shapes=collision_candidates(o.data),
                          needsContactAndVoidTests=True))
    if sorted(p['index'] for p in parts) != sorted(job['indices']):
        raise ValueError('Changed part set')
    (directory/'collision.json').write_text(json.dumps(parts))
    for level in (1,2):
        for o,original in meshes:
            o.data = original.copy()
            ratio = job['ratios'][str(o['catalogueIndex'])][level-1]
            if ratio >= 1 or original.shape_keys or len(original.polygons)<12:
                continue
            mod = o.modifiers.new('candidate', 'DECIMATE')
            mod.ratio = max(ratio, 8 / len(original.polygons))
            mod.use_collapse_triangulate = True
            with bpy.context.temp_override(object=o, active_object=o):
                bpy.ops.object.modifier_apply(modifier=mod.name)
            if not o.data.polygons:
                o.data = original.copy()
        bpy.ops.export_scene.gltf(filepath=str(directory/f'l{level}.glb'), export_format='GLB',
                                  export_yup=True, export_extras=True, export_image_format='AUTO',
                                  export_all_vertex_colors=True, export_active_vertex_color_when_no_material=True)

for job in jobs:
    row = dict(id=job['id'], eligible=False)
    try:
        generate(job)
    except Exception as error:
        traceback.print_exc()
        row['error'] = str(error)
    results.append(row)
    (root/'generated.json').write_text(json.dumps(results))
