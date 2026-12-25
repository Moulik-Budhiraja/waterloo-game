"""Run with blender -b -t 3 -P tools/things/tables-and-chairs-home/pairs.py -- ../pairs"""
import sys,json,bpy,math
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[-1]);out.mkdir(exist_ok=True)
models=json.loads(Path('src/things/tables-and-chairs-home/models.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
R=2.9
lo=Vector((0,0,0));centre=Vector((0,0,0))
rig=Path('tools/things/asset-pipeline/rig.py').read_text()
exec(rig[rig.index('bpy.ops.mesh.primitive_plane_add'):rig.index('for i in range(26):')])
aim(cam,(0,-5,2))
r.resolution_x=480;r.resolution_y=210
s.cycles.samples=3
def load(path,x):
    prev=set(s.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    obs=set(s.objects)-prev
    for o in obs:
        if not o.parent:o.location.x+=x
    bpy.context.view_layer.update()
    pts=[o.matrix_world@v.co for o in obs if o.type=='MESH' for v in o.data.vertices]
    return obs,[1000*(max(p[i] for p in pts)-min(p[i] for p in pts)) for i in (0,2,1)]
print('BENCH',load('public/assets/campus-bench.glb',1.65)[1])
cam.location.z+=.45
cam.data.ortho_scale=6
for m in models:
    obs,bounds=load(Path('public/assets/things/tables-and-chairs-home')/m['model']/'home-l0.glb',-1.1)
    print('MEASURE',m['model'],bounds,flush=True)
    assert max(abs(x-y) for x,y in zip(bounds,m['size']))<=1
    r.filepath=str((out/(m['model']+'.png')).resolve())
    bpy.ops.render.render(write_still=True)
    bpy.data.batch_remove(obs)
    bpy.data.orphans_purge(do_recursive=True)
