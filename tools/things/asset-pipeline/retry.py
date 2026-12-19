"""QA-only L1 retry. Preserve the casting and slats, omit button heads."""
from pathlib import Path
import sys, runpy, bpy, bmesh
stage = Path(sys.argv[-1])
root = Path(__file__).parent/'court-bench'
sys.argv = ['blender','--',str(root/'recipe.json'),str(stage)]
runpy.run_path(str(root/'build.py'))
bpy.ops.object.select_all(action='DESELECT')
for obj in bpy.context.scene.objects:
    if obj.name.startswith('socket__'):
        obj.select_set(True)
for part,slot in [('Frame','paint'),('Timber','wood')]:
    obj = bpy.data.objects['Backed'+part]
    if part=='Frame':
        mesh = bmesh.new()
        mesh.from_mesh(obj.data)
        heads = [f for f in mesh.faces if obj.data.materials[f.material_index].name=='bolt']
        bmesh.ops.delete(mesh,geom=heads,context='FACES')
        mesh.to_mesh(obj.data)
        mesh.free()
    obj.name = f'part__{part.lower()}__{slot}__l1'
    obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(stage/'yellow-l1.glb'),use_selection=True,
    export_format='GLB',export_yup=True,export_animations=False,export_normals=True,export_tangents=False)
