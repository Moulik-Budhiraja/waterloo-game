"""Build diagnostic L1 and L2 candidates for the stress pair, from the authored L0."""
import bpy
from pathlib import Path

folder = Path(__file__).resolve().parents[3]/'public/assets/things/desks-and-office-chairs-home'
for name in ('full','task'):
    for level in (1,2):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(folder/(name+'.glb')))
        for obj in list(bpy.context.scene.objects):
            if obj.type != 'MESH':
                continue
            part = obj.name.split('.')[0]
            if part in ('cam','warp') or (level == 2 and part in ('mesh','fork','sleeve','clip','band','rim','spine','tyre','frame')):
                bpy.data.objects.remove(obj,do_unlink=True)
                continue
            # Keep each bearing and pivot in the source coordinate system.
            bpy.context.view_layer.objects.active = obj
            mod = obj.modifiers.new('simplify','DECIMATE')
            mod.ratio = .22 if level == 1 else .12
            mod.use_collapse_triangulate = True
            bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.ops.export_scene.gltf(filepath=str(folder/f'{name}-l{level}.glb'),export_format='GLB',export_yup=True,export_animations=False)
