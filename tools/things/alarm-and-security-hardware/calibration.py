"""Render the exported families with bench and door control for calibration only."""
import bpy, pathlib, sys, json, runpy
out=pathlib.Path(sys.argv[-1]).resolve()
out.mkdir(parents=True,exist_ok=False)
bpy.ops.wm.read_factory_settings(use_empty=True)
assets=pathlib.Path('public/assets')
def add(path,x,z):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.import_scene.gltf(filepath=str(path.resolve()))
    for obj in bpy.context.selected_objects:
        if not obj.parent:
            obj.location.x+=x
            obj.location.z+=z
add(assets/'things/asset-pipeline/court-bench/yellow-l0.glb',0,0)
add(assets/'door-control.glb',1.46,1.15)
for i,name in enumerate(('double','single','bell','large','horn','strobe','detector','domestic')):
    add(assets/'things/alarm-and-security-hardware'/name/'standard-l0.glb',(i-3.5)*.31,1.15)
file=out/'calibration.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False)
config=out/'rig.json'
config.write_text(json.dumps(dict(file=str(file),out=str(out),tint={})))
sys.argv.append(str(config))
runpy.run_path('tools/things/asset-pipeline/rig.py')
