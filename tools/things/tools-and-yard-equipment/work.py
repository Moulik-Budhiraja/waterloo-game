"""blender -b -t 2 --python-exit-code 1 -P tools/things/tools-and-yard-equipment/work.py"""
import bpy
from pathlib import Path
from math import pi
bpy.ops.wm.read_factory_settings(use_empty=True)
def part(name,colour,p,size,cylinder=False,bevel=.002):
    if cylinder:bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=.5,depth=1)
    else:bpy.ops.mesh.primitive_cube_add(size=1)
    obj=bpy.context.object
    obj.name=name
    obj.location=p[0],-p[2],p[1]
    obj.scale=size[0],size[2],size[1]
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=obj.modifiers.new('edge','BEVEL');mod.width=bevel;mod.segments=2
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=tuple((c/255)**2.2 for c in bytes.fromhex(colour))+(1,)
    obj.data.materials.append(mat)
    return obj
part('bench','ad774a',(0,.95,-.715),(.5,.10,.23))
for i in [-1,1]:part('leg'+str(i),'694430',(.19*i,.45,-.73),(.065,.90,.13))
part('fastener','e6be57',(0,0,0),(.032,.055,.032),True)
part('head','484743',(0,0,0),(.051,.009,.051),True)
part('wood','b77836',(0,0,0),(.235,.077,.11))
part('wall','7c5046',(0,0,0),(2.5,1.3,.12))
part('stand','657783',(0,0,0),(.52,.48,.7))
part('parcel','cc8731',(0,0,0),(.38,.18,.49),False,.035)
part('bed','875634',(0,0,0),(.68,.03,.68))
part('wet','57331d',(0,0,0),(.20,.003,.20),True)
part('pile','b77729',(0,0,0),(.35,.075,.32),True,.026)
part('tap','bd943e',(0,0,0),(.065,1,.065),True)
part('spout','cfad5c',(0,0,0),(.055,.06,.18))
part('drop','76c4ed',(0,0,0),(.012,.027,.012),True)
part('turf','537633',(0,0,0),(.05,.05,.05),False,0)
for i in range(4):
    o=part('blade'+str(i),['789748','819e4a','688e39','678339'][i],(0,0,0),(.009,.05,.004),False,0)
    o.rotation_euler[1]=(-.25,.34,.17,-.19)[i]
bpy.ops.export_scene.gltf(filepath=str(Path('public/assets/things/tools-and-yard-equipment/work.glb')),export_format='GLB',export_apply=True)
