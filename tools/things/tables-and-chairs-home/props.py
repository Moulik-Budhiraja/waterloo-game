"""Blender fixtures supplied by the detached activity and kitchenware owners."""
from pathlib import Path
import bpy, math
bpy.ops.wm.read_factory_settings(use_empty=True)
def finish(key,rgb):
    o=bpy.context.object
    o.name=key
    m=bpy.data.materials.get(rgb) or bpy.data.materials.new(rgb)
    m.diffuse_color=[((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(rgb)]+[1]
    m.roughness=.43
    o.data.materials.append(m)
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
def tile(key,c,d,rgb):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c)
    bpy.context.object.dimensions=d
    finish(key,rgb)
tile('board',(0,0,.007),(.5,.5,.014),'75462f')
for x in range(8):
    for y in range(8):
        tile('board',((x-3.5)*.058,(y-3.5)*.058,.0145),(.058,.058,.001),'e9d3ac' if (x+y)%2 else '563721')
tile('computer',(0,0,.008),(.32,.22,.016),'3f4a50')
tile('extra',(0,0,.025),(.07,.07,.05),'426245')
for name,r,depth,color in [('setting',.117,.008,'eee7d9'),('mug',.032,.089,'3c7496')]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=depth,location=(0,0,depth/2))
    finish(name,color)
    bpy.ops.mesh.primitive_torus_add(major_radius=r-.003,minor_radius=.003,location=(0,0,depth))
    finish(name,color)
bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.027,depth=.001,location=(0,0,.089))
finish('mug','462c1f')
bpy.ops.mesh.primitive_torus_add(major_radius=.023,minor_radius=.004,location=(.033,0,.045),rotation=(math.pi/2,0,0))
finish('mug','3c7496')
bpy.ops.export_scene.gltf(filepath=str(Path('public/assets/things/tables-and-chairs-home/props.glb').resolve()),export_apply=True)
