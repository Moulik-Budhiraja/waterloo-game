"""Blender -b --factory-startup -P tools/things/crafting-interface/outlines.py

Strip names, materials and all other equipment from the owners' meshes. Each
request for an unidentified design carries only its unlabelled solid.
"""
from pathlib import Path
import bpy

root = Path(__file__).resolve().parents[3] / 'public/assets/things'
out = root / 'crafting-interface'
out.mkdir(exist_ok=True)
for key, path, names in [
    ('01', 'electronics-bench/instruments', ['case', 'light', 'switchcap']),
    ('02', '3d-printing/filament', ['clip']),
    ('03', 'makerspace-equipment/bench/sedra-l0', ['part__spoon__workshop__l0']),
    ('04', 'electronics-bench/instruments', ['frame', 'rim', 'needle', 'trigger', 'motor']),
]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(root / (path + '.glb')))
    bpy.ops.object.select_all(action='DESELECT')
    for i, name in enumerate(names):
        obj = bpy.data.objects[name]
        obj.select_set(True)
        obj.name = obj.data.name = f'part{i}'
        obj.data.materials.clear()
    bpy.ops.export_scene.gltf(
        filepath=str(out / (key + '.glb')), use_selection=True,
        export_materials='NONE', export_texcoords=False, export_normals=False,
        export_animations=False, export_vertex_color='NONE',
    )
