"""Run in Blender with the destination directory after --."""
from pathlib import Path
import sys
out=Path(sys.argv[-1]).resolve()
script=Path('tools/things/asset-pipeline/rig.py').read_text()
setup="""
config={'out':str(out),'tint':json.loads(Path('public/assets/things/asset-pipeline/court-bench/manifest.json').read_text())['variants'][0]['tint']}
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
def add(path,x,y,z):
    bpy.ops.import_scene.gltf(filepath=str(Path('public/assets/things',path).resolve()))
    for o in bpy.context.selected_objects:
        if not o.parent:o.location+=Vector((x,-z,y))
    bpy.context.view_layer.update()
add('asset-pipeline/court-bench/yellow-l0.glb',-1.02,0,0)
def part(key,x,y,z):add('bar-counters-and-taps/'+key+'/house-l0.glb',x,y,z)
part('bay',1,0,0)
part('tower-5',1,1.055,0)
for i in range(5):part('lever',1+(i-2)*.16,1.36,-.58)
part('stool',.625,0,.46)
part('stool',1.375,0,.46)
"""
exec(script[:script.index('config =')]+setup+script[script.index('objects ='):].replace('range(26)','[0]'))
