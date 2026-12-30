"""Blender room and stand-ins for the missing room owners."""
from pathlib import Path
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
def box(key,c,d,hex):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(c[0],-c[2],c[1]))
    o=bpy.context.object;o.name=key;o.dimensions=(d[0],d[2],d[1])
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    m=bpy.data.materials.new(key)
    m.diffuse_color=[((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(hex)]+[.18 if key=='pane' else 1]
    if key=='pane':m.surface_render_method='BLENDED'
    m.roughness=.64;o.data.materials.append(m)
    if min(d)>.02:
        mod=o.modifiers.new('edge','BEVEL');mod.width=.006;mod.segments=2
box('floor',(4,-.05,6),(8,.1,12),'c6ae90')
for i in range(1,48):box('joint',(4,.0001,i*.25),(8,.0002,.001),'a99178')
for x in [1.5,6.5]:box('wall',(x,1.5,8.05),(3,3,.1),'ebe6dc')
box('wall',(4,1.5,-.05),(8,3,.1),'d8dfda')
box('wall',(-.05,1.5,4),(.1,3,8),'ebe6dc')
for z in [1.5,6.5]:box('wall',(8.05,1.5,z),(.1,3,3),'ebe6dc')
box('wall',(8.05,.425,4),(.1,.85,2),'ebe6dc')
box('wall',(8.05,2.7,4),(.1,.6,2),'ebe6dc')
box('pane',(8,1.625,4),(.01,1.55,2),'c2d8db')
for i in range(10):
    box('kitchen',(1.3+i*.6,.43,.29),(.594,.86,.58),'596d70')
    box('kitchen',(1.3+i*.6,.78,.59),(.19,.018,.02),'c1c5c8')
box('kitchen',(4,.88,.3),(6,.04,.6),'e4e1d6')
box('cabinet',(4,.46,.21),(1.2,.92,.42),'73513c')
box('counter',(4,.885,4),(1.3,.03,.4),'b9aaa0')
box('counterbase',(4,.435,3.825),(1.3,.87,.05),'596d70')
for x in [3.7,4.3]:
    box('computer',(x,.758,4),(.32,.016,.22),'3f4a50')
box('sofa',(4,.21,2.825),(1.8,.42,.9),'576e77')
box('sofa',(4,.61,2.465),(1.8,.39,.18),'566a73')
for x in [3.18,4.82]:box('sofa',(x,.51,2.9),(.16,.18,.75),'566a73')
bpy.ops.export_scene.gltf(filepath=str(Path('public/assets/things/tables-and-chairs-home/room.glb').resolve()),export_apply=True)
exec(Path('tools/things/tables-and-chairs-home/finish.py').read_text(),{})
