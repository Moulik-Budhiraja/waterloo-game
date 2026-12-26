"""Detached test ledges. Run from the source root in background Blender."""
import bpy
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
for w in [436,500,340]:
    bpy.ops.mesh.primitive_cube_add()
    board=bpy.context.object
    board.name='ledge'+str(w)
    board.dimensions=(w/1000,.396 if w!=340 else .1,.028)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bevel=board.modifiers.new('edge','BEVEL')
    bevel.width=.001
    bevel.segments=2
    bpy.ops.object.modifier_apply(modifier='edge')
bpy.ops.export_scene.gltf(filepath=str(Path('public/assets/things/kitchenware-and-pantry/support.glb').resolve()),export_format='GLB')
