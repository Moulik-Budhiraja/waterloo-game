"""Run with blender -b -t 1 --factory-startup --python tools/things/animal-behaviour-framework/gauge.py"""
import bpy
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
# Y up, facing -Z after glTF conversion. Names mark pivots for the instance shader.
def part(name,x,y,z,w,h,d,sphere=False):
    if sphere:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.5)
    else:
        bpy.ops.mesh.primitive_cube_add(size=1)
    obj=bpy.context.object
    obj.name=name
    obj.location=(x,-z,y)
    obj.scale=(w,d,h)
    if name=='nose':
        for v in obj.data.vertices:
            if v.co.y>0: v.co.x*=.1
part('body',0,.4,.08,.46,.43,.83,True)
part('neck',0,.64,-.21,.16,.47,.16)
part('head',0,.88,-.24,.31,.26,.32,True)
part('nose',0,.87,-.42,.16,.1,.16)
for i in (-1,1):
    part('wing'+str(i),i*.22,.42,.07,.055,.26,.5)
    for j in (-1,1):
        part('leg'+str(i)+str(j),i*.105,.15,j*.16+.08,.075,.30,.09)
path=Path(__file__).resolve().parents[3]/'public/assets/things/animal-behaviour-framework/gauge.glb'
bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_yup=True)
