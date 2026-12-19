"""Recover editable geometry from archived exports with missing authoring scripts.
A round trip still has to pass the same comparison as an original recipe.
"""
import bpy
from pathlib import Path

for name in ('exchange', 'practice', 'trail', 'watcard'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = 'METRIC'
    bpy.ops.import_scene.gltf(filepath=str(Path.cwd() / 'archive' / (name + '.glb')))
    bpy.ops.wm.save_as_mainfile(filepath=str(Path.cwd() / (name + '.blend')))
    bpy.ops.export_scene.gltf(filepath=str(Path.cwd() / 'public/assets' / (name + '.glb')),
                              export_format='GLB', export_yup=True, export_extras=True,
                              export_all_vertex_colors=True, export_active_vertex_color_when_no_material=True)
