"""Original folded garments. Run with blender -b -P tools/things/beds-and-bedroom-furniture/folds.py"""
import bpy
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
def layer(name,x,y,z,w,h,d,r):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    o=bpy.context.object;o.name=name;o.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    m=o.modifiers.new('Fold','BEVEL');m.width=r;m.segments=4
    bpy.ops.object.modifier_apply(modifier=m.name)
    for f in o.data.polygons:f.use_smooth=True
    o.modifiers.new('Normals','WEIGHTED_NORMAL')
layer('lower',0,.013,0,.3,.026,.25,.011)
layer('body',0,.038,0,.3,.024,.25,.01)
layer('neck',0,.055,-.081,.107,.01,.06,.005)
for s in (-1,1):layer('hem',s*.109,.052,0,.008,.004,.228,.002)
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[3]/'public/assets/things/beds-and-bedroom-furniture/garment.glb'),export_apply=True)
