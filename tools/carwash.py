"""Run with blender -b -P tools/carwash.py."""
import os
from math import sin, cos
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
ops = bpy.ops
def finish(name, color, bevel=0):
    obj = bpy.context.object
    obj.name = name
    mat = bpy.data.materials.get(color) or bpy.data.materials.new(color)
    mat.diffuse_color = tuple((v/255)**2.2 for v in bytes.fromhex(color)) + (1,)
    mat.use_nodes=True
    mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=mat.diffuse_color
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new('Round edges','BEVEL')
        mod.width, mod.segments = bevel, 3
    return obj

ops.mesh.primitive_cube_add(size=1)
pad = bpy.context.object
pad.dimensions = (.178,.091,.122)
ops.object.transform_apply(location=False, rotation=False, scale=True)
finish('Sponge','ffb62e',.028)
ops.mesh.primitive_cone_add(vertices=32,radius1=.124,radius2=.161,depth=.291,location=(0,0,.146))
finish('Pail','2185a8',.006)
for z,r in [(.016,.126),(.271,.161),(.292,.163)]:
    ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.006,major_segments=32,minor_segments=8,location=(0,0,z))
    finish('Rim','125471')
ops.mesh.primitive_cylinder_add(vertices=32,radius=.153,depth=.005,location=(0,0,.292))
finish('Suds','bee0ed')
for i in range(38):
    r=.125*(i/38)**.5
    ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.021+.007*sin(i),location=(r*cos(i*2.4),r*sin(i*2.4),.299))
    finish('Foam','f1fcff')
ops.object.select_all(action="SELECT")
pad.select_set(False)
ops.object.join()
ops.export_scene.gltf(filepath=os.path.abspath(os.path.join(os.path.dirname(__file__),'../public/assets/carwash.glb')),export_format='GLB')
