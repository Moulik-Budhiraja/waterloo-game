"""Assemble a metric contact sheet for the unmodified standard Blender rig.
This is calibration against the existing yellow campus bench, never approval.
Run in background with -- followed by the absolute private output directory.
"""
import bpy, sys, json
from pathlib import Path

out=Path(sys.argv[-1])
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
base=Path('public/assets/things')
def place(file,x,y):
    bpy.ops.import_scene.gltf(filepath=str(file.resolve()))
    for obj in bpy.context.selected_objects:
        if not obj.parent:
            obj.location.x+=x
            obj.location.y+=y
place(base/'asset-pipeline/court-bench/yellow-l0.glb',0,1.4)
paths=sorted((base/'food-and-drink-items').glob('*/*-l0.glb'))
assert len(paths)==100
for i,path in enumerate(paths):
    place(path,(i%10-4.5)*.274,.92-(i//10)*.273)
file=out/'calibration.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_yup=True)
(out/'job.json').write_text(json.dumps(dict(file=str(file),out=str(out),tint={})))
