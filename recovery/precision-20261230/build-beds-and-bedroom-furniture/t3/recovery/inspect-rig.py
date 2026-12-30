# Diagnose previous sheets only; no asset or scene writes.
import bpy
from pathlib import Path
root=Path(__file__).resolve().parents[1]
for name in ['0','16']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(root/'rig'/f'{name}.glb'))
    for phase in ['import','updated']:
        if phase=='updated':bpy.context.view_layer.update()
        bounds=[]
        for o in bpy.context.scene.objects:
            if o.type!='MESH':continue
            p=[(o.matrix_world @ v.co).z for v in o.data.vertices]
            bounds.append((min(p),max(p),o.name,o.hide_render,o.hide_get(),o.scale[:]))
        print(name,phase,sorted(bounds)[:5])
