"""Adapt the measured court furniture without writing the installed export."""
import bpy, json, pathlib, random, runpy, sys
from io_scene_gltf2 import get_version_string

recipe, stage = map(pathlib.Path, sys.argv[sys.argv.index('--')+1:])
data = json.loads(recipe.read_text())
random.seed(data['seed'])
sys.argv = ['blender', '--', str(stage/'original.glb')]
runpy.run_path(str(recipe.parent/data['inputs'][0]['path']))
# Split the ten-sided strip caps across their width. Default triangulation
# produces collinear triangles on both heads of the original casting.
import bmesh
mesh = bpy.data.objects['BackedFrame'].data
bm = bmesh.new()
bm.from_mesh(mesh)
for face in list(bm.faces):
    if len(face.verts) != 10:
        continue
    vs = list(face.verts)
    for i in range(1,4):
        common = next(f for f in vs[i].link_faces if vs[9-i] in f.verts)
        bmesh.utils.face_split(common, vs[i], vs[9-i])
bm.to_mesh(mesh)
bm.free()
# Original per-board variation sinks two slats over 1 mm into the plate.
# Translate the seat group only, preserving slat thickness and the back.
for v in bpy.data.objects['BackedTimber'].data.vertices:
    if v.co.z < .46:
        v.co.z += .00035
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1
(stage/'exporter.txt').write_text(get_version_string())
for slot in data['slots']:
    bpy.data.materials[slot['source']].name = slot['id']
for socket in data['sockets']:
    obj = bpy.data.objects.new('socket__'+socket['id'], None)
    scene.collection.objects.link(obj)
    x,y,z = socket['center']
    obj.location = (x,-z,y)
for variant in data['variants']:
    for level, output in enumerate(variant['outputs']):
        bpy.ops.object.select_all(action='DESELECT')
        for obj in scene.objects:
            if obj.name.startswith('socket__'):
                obj.select_set(True)
        for part in data['parts']:
            obj = bpy.data.objects['Backed'+part['id'].title()+('Far' if level else '')]
            obj.name = f"part__{part['id']}__{part['slots'][0]}__l{level}"
            obj.select_set(True)
        bpy.ops.export_scene.gltf(filepath=str(stage/output), use_selection=True,
            export_format='GLB', export_yup=True, export_animations=False,
            export_normals=True, export_tangents=False)
        for part in data['parts']:
            obj = bpy.data.objects[f"part__{part['id']}__{part['slots'][0]}__l{level}"]
            obj.name = 'Backed'+part['id'].title()+('Far' if level else '')
