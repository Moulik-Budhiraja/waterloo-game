"""Run after models.py with the same output path. Pass lineup.glb to asset-pipeline/rig.py."""
import bpy,sys
from pathlib import Path
out=Path(sys.argv[-1]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
for j,group in enumerate([['shade','tower','gas','kettle'],['wicker','muskoka','shell','sling'],['family','pair','bench']]):
    for i,key in enumerate(group):
        before=set(bpy.context.scene.objects)
        file=out/(key+'-0-0.glb') if key!='bench' else Path('public/assets/campus-bench.glb').resolve()
        bpy.ops.import_scene.gltf(filepath=str(file))
        for o in set(bpy.context.scene.objects)-before:
            if not o.parent:
                o.location.x+=2.26*(i-1.5)
                o.location.y-=2.2*j
bpy.ops.export_scene.gltf(filepath=str(out/'lineup.glb'),export_format='GLB')
