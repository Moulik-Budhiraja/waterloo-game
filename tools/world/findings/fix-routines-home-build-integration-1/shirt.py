import bpy as b, os
from mathutils import Matrix
b.ops.wm.read_factory_settings(use_empty=True)
def material(name,color):
    m=b.data.materials.new(name)
    m.diffuse_color=(*color,1)
    return m
cotton=material('Lake blue',(.035,.31,.41))
trim=material('Cream',(.94,.79,.48))
def panel(name,x,z,w,d,parent=None,s=0):
    parts=[]
    def box(u,v,y,a,c,h,m):
        b.ops.mesh.primitive_cube_add(size=1,location=(u,-v,y))
        o=b.context.object
        o.dimensions=(a,c,h)
        b.ops.object.transform_apply(location=False,rotation=False,scale=True)
        o.data.materials.append(m)
        mod=o.modifiers.new('Rolled edges','BEVEL')
        mod.width=.003
        mod.segments=2
        b.ops.object.modifier_apply(modifier=mod.name)
        parts.append(o)
    u=s*w/2
    v=d/2
    box(u,v,0,w,abs(d),.009,cotton)
    if d<0:
        if s:
            box(s*(w+.012),-.103,0,.024,.085,.009,cotton)
            box(s*(w+.018),-.103,.004,.01,.085,.003,trim)
        else:
            box(0,-.141,.005,.104,.016,.004,trim)
            box(.058,-.084,.005,.041,.043,.003,trim)
    b.ops.object.select_all(action='DESELECT')
    for p in parts:p.select_set(True)
    b.ops.object.join()
    o=b.context.object
    o.name=name
    o.data.transform(Matrix.Translation((0,0,-(.006 if s else .023 if parent else 0))) @ o.matrix_world)
    o.matrix_world=Matrix.Identity(4)
    o.parent=parent
    o.location=(x,-z,(.006 if parent==top else -.017) if s else .023 if parent else 0)
    return o
top=panel('Collar',0,0,.22,-.15)
bottom=panel('Hem',0,0,.22,.15,top)
for side,s in [('Left',-1),('Right',1)]:
    panel(side+'Sleeve',s*.11,0,.083,-.15,top,s)
    panel(side+'Tail',s*.11,0,.083,.15,bottom,s)
# Flexible centre strip spans the 23 mm hinge as the folded stack rises.
crease=panel('Crease',0,0,.22,.046,top)
crease.location=(0,0,0)
crease.data.transform(Matrix.Translation((0,0,.023)))
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('shirt.blend'))
b.ops.export_scene.gltf(filepath=os.path.abspath('shirt.glb'),export_format='GLB',export_yup=True)
