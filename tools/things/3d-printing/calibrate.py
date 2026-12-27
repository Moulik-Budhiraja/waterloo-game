"""blender -b -t 2 -P tools/things/3d-printing/calibrate.py -- /absolute/output"""
import bpy
import json
import math
import sys
from pathlib import Path

out = Path(sys.argv[-1])
out.mkdir(parents=True, exist_ok=True)
root = Path('public/assets').resolve()
rig = Path('tools/things/asset-pipeline/rig.py').read_text().replace('for i in range(26):', 'for i in [2]:')

def assembly(variant):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(root / 'things/makerspace-equipment' / variant / (variant+'-l0.glb')))
    twin = variant == 'twin'
    for ob in list(bpy.context.scene.objects):
        name = ob.name.split('__')[1]
        if name in ('stock','product') or twin and name == 'bed':
            bpy.data.objects.remove(ob, do_unlink=True)
        elif name == 'frame':
            for v in ob.data.vertices:
                if abs(v.co.z-1.192) < 1e-5 and abs(abs(v.co.x)-.225) < 1e-5:
                    v.co.z = 1.078
        elif name == 'guard':
            material = ob.data.materials[0].copy()
            material.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value = .19
            ob.data.materials[0] = material
    bpy.ops.import_scene.gltf(filepath=str(root / 'things/3d-printing/filament.glb'))
    keep = {'reel','well','clip'} | ({'wide-plate','side-bracket'} if twin else {'bracket'})
    for ob in list(bpy.context.scene.objects):
        if ob.name.startswith('part__'):
            continue
        if ob.name not in keep:
            bpy.data.objects.remove(ob, do_unlink=True)
        elif ob.name == 'reel':
            ob.location = (.315,0,1.357) if twin else (.271,-.036,1.357)
            ob.rotation_mode = 'XYZ'
            ob.rotation_euler.z = math.pi/2 if twin else 0
        elif ob.name == 'clip':
            ob.location = (0,-.335,.3852)
    target = out / (variant+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB', export_vertex_color='ACTIVE')
    return target

for variant in ['bench','printer','twin']:
    asset = root / 'campus-bench.glb' if variant == 'bench' else assembly(variant)
    config = out / (variant+'.json')
    config.write_text(json.dumps(dict(file=str(asset), out=str(out / variant), tint={})))
    sys.argv[-1] = str(config)
    exec(compile(rig, 'rig.py', 'exec'), {})
