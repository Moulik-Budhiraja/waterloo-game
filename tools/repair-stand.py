"""Run with blender --background --factory-startup --python tools/repair-stand.py"""
import bpy, math, os
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
def finish(name, color):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*color,1)
    m.use_nodes=True
    m.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value=(*color,1)
    return m
amber=finish("Traffic orange",(.95,.145,.012))
white=finish("Reflective vinyl",(.94,.92,.8))
rubber=finish("Rubber",(.022,.023,.024))
def rail(x,y,z,w,d,h,material,a=0,b=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    o=bpy.context.object
    o.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler=(a,b,0)
    o.data.materials.append(material)
    edge=o.modifiers.new('Rounded edges','BEVEL')
    edge.width=min(.009,d*.25)
    edge.segments=2
for s in (-1,1):
    for t in (-1,1):
        rail(.444*s,.121*t,.45,.061,.046,.887,amber,.27*t)
        rail(.444*s,.236*t,.024,.103,.097,.048,rubber)
    rail(.444*s,0,.889,.082,.095,.055,rubber)
for t in (-1,1):
    for z in (.38,.704):
        y=t*(.9-z)*.277
        rail(0,y,z,1.15,.05,.186,amber)
        for i in range(-2,3):
            rail(.214*i,y+t*.027,z,.098,.006,.151,white,0,.49)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath("tools/repair-stand.blend"))
bpy.ops.export_scene.gltf(filepath=os.path.abspath("public/assets/repair-stand.glb"),export_apply=True)
