"""Run blender -b -t 2 -P tools/things/beds-and-bedroom-furniture/lineup.py -- EXTERNAL_DIR [0 4 ...]"""
import bpy,sys,json
from pathlib import Path
root=Path(__file__).resolve().parents[3]
destination,*groups=sys.argv[sys.argv.index('--')+1:]
out=Path(destination).resolve()
out.mkdir(exist_ok=True)
assets=root/'public/assets'
beds=sorted((assets/'things/beds-and-bedroom-furniture').glob('*/standard-l0.glb'))
# The glTF importer inserts a non-rendering unit icosphere for armature
# controls. The standard rig measures every mesh, so suppress these helpers
# on both imports rather than lifting every visible model a metre off the floor.
options={'disable_bone_shape':True} if 'disable_bone_shape' in bpy.ops.import_scene.gltf.get_rna_type().properties else {}
for i in range(0,len(beds),4):
    if groups and str(i) not in groups:continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for j,file in enumerate([assets/'campus-bench.glb',assets/'student.glb']+beds[i:i+4]):
        old=set(bpy.context.scene.objects)
        bpy.ops.import_scene.gltf(filepath=str(file),**options)
        for o in set(bpy.context.scene.objects)-old:
            # The provisional reference file also includes a table, a backless
            # bench and their lower LODs at precisely the same origin.
            if j==0 and o.type=='MESH' and o.name not in {'BackedFrame','BackedTimber'}:
                bpy.data.objects.remove(o,do_unlink=True)
            elif not o.parent:o.location.x+=2.4*j
    f=out/f'{i}.glb'
    bpy.ops.export_scene.gltf(filepath=str(f),export_format='GLB')
    config=out/f'{i}.json'
    config.write_text(json.dumps(dict(file=str(f),out=str(out/str(i)),tint={})))
    sys.argv[-1]=str(config)
    rig=(root/'tools/things/asset-pipeline/rig.py').read_text().replace('range(26)','range(1)')
    rig=rig.replace("gltf(filepath=config['file'])","gltf(filepath=config['file'],**options)")
    exec(rig,{'__name__':'__main__','options':options})
