"""Run in Blender with an external directory, then give job.json to asset-pipeline/rig.py."""
import bpy,sys,json
from pathlib import Path
out=Path(sys.argv[-1]).resolve()
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
base=Path('public/assets/things')
def place(file,x,y):
    bpy.ops.import_scene.gltf(filepath=str(file.resolve()))
    for obj in bpy.context.selected_objects:
        if not obj.parent:
            obj.location.x+=x
            obj.location.y+=y
place(base/'asset-pipeline/court-bench/yellow-l0.glb',0,1.7)
place(base.parent/'student.glb',1.42,1.6)
paths=sorted((base/'kitchenware-and-pantry').glob('*/*-l0.glb'))
paths+=sorted(p for p in (base/'food-and-drink-items').glob('*/*-l0.glb') if p.parent.name in 'tin carton tub produce bottle tall frozen hinge takeout plate'.split())
assert len(paths)==127
for i,path in enumerate(paths):
    place(path,(i%12-5.5)*.455,.98-(i//12)*.289)
file=out/'calibration.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_yup=True)
(out/'job.json').write_text(json.dumps(dict(file=str(file),out=str(out),tint={})))
