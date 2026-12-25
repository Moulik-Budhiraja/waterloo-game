"""blender -b -t 1 -P tools/things/sports-equipment-physics/fixtures.py"""
import bpy, math, os
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
mat=bpy.data.materials.new("Paint")
mat.use_nodes=True
nodes=mat.node_tree.nodes
color=nodes.new('ShaderNodeVertexColor')
color.layer_name='paint'
mat.node_tree.links.new(color.outputs['Color'],nodes.get("Principled BSDF").inputs['Base Color'])
def paint(rgb):
    ob=bpy.context.object
    attr=ob.data.color_attributes.new(name='paint',type='FLOAT_COLOR',domain='CORNER')
    for face in ob.data.polygons:
        seam=face.center.y>0 and abs(face.center.x)<.12*ob.dimensions.x
        for i in face.loop_indices: attr.data[i].color=(*((1,.9,.05) if seam else rgb),1)
    ob.data.materials.append(mat)
    return ob
def cylinder(r,h,z=0,c=(.04,.05,.08)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=r,depth=h,location=(0,0,z))
    paint(c)
def box(pos,size,c):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    bpy.context.object.dimensions=size
    paint(c)
finished=set()
def finish(name):
    for o in bpy.context.scene.objects: o.select_set(o.name not in finished)
    bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    bpy.context.object.name=name
    finished.add(name)
    bpy.ops.object.select_all(action='DESELECT')
for name,r,c in [('soccer',.11,(.95,.95,.95)),('basketball',.12,(.92,.14,.01)),('volleyball',.105,(.05,.3,.95)),('tennis',.0335,(.62,1,.02)),('pickleball',.037,(1,.23,.02)),('golf',.021335,(1,1,1)),('baseball',.0366,(.95,.85,.72)),('football',.085,(.36,.068,.02))]:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=r)
    if name=='football': bpy.context.object.scale.y=.14/r
    paint(c)
    finish(name)
cylinder(.0381,.0254)
finish('puck')
cylinder(.145,.115,c=(.2,.24,.29))
box((.0475,0,.0725),(.025,.025,.03),(.9,.02,.01))
box((0,0,.1),(.12,.025,.025),(.9,.02,.01))
finish('stone')
cylinder(.137,.004,c=(1,.12,.01))
bpy.ops.mesh.primitive_torus_add(major_segments=32,minor_segments=8,major_radius=.132,minor_radius=.005,location=(0,0,-.016))
bpy.context.object.scale.z=2.8
paint((1,.12,.01))
finish('disc')
bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.013)
paint((.18,.07,.01))
bpy.ops.mesh.primitive_cone_add(vertices=16,radius1=.033,radius2=.013,depth=.073,location=(0,-.0365,0),rotation=(-math.pi/2,0,0))
paint((1,1,1))
finish('shuttle')
box((0,0,0),(10,12,.05),(.28,.43,.53))
finish('slab')
box((0,0,0),(10,.01,3),(.52,.78,.9))
finish('glass')
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/things/sports-equipment-physics/field.glb'),export_format='GLB',export_yup=True)
