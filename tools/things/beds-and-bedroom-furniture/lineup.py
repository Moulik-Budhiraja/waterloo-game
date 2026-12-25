"""Run blender -b -t 2 -P tools/things/beds-and-bedroom-furniture/lineup.py -- EXTERNAL_DIR"""
import bpy,sys,json
from pathlib import Path
root=Path(__file__).resolve().parents[3]
out=Path(sys.argv[-1]).resolve()
out.mkdir(exist_ok=True)
assets=root/'public/assets'
beds=sorted((assets/'things/beds-and-bedroom-furniture').glob('*/standard-l0.glb'))
for i in range(0,len(beds),4):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for j,file in enumerate([assets/'campus-bench.glb',assets/'student.glb']+beds[i:i+4]):
        old=set(bpy.context.scene.objects)
        bpy.ops.import_scene.gltf(filepath=str(file))
        for o in set(bpy.context.scene.objects)-old:
            if not o.parent:o.location.x+=2.4*j
    f=out/f'{i}.glb'
    bpy.ops.export_scene.gltf(filepath=str(f),export_format='GLB')
    config=out/f'{i}.json'
    config.write_text(json.dumps(dict(file=str(f),out=str(out/str(i)),tint={})))
    sys.argv[-1]=str(config)
    rig=(root/'tools/things/asset-pipeline/rig.py').read_text().replace('range(26)','range(1)')
    exec(rig,{'__name__':'__main__'})
