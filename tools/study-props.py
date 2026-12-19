"""Run with blender -b --factory-startup --python tools/study-props.py."""
import bpy
from pathlib import Path
from mathutils import Matrix, Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
# Author in metres, Y up, facing negative Z. Bake bevels and colours into
# one mesh per object so each visible book or computer costs one draw.
verts, faces, colors = [], [], []
def box(x,y,z,w,h,d,rgb,frame=Matrix.Identity(4),radius=0):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj=bpy.context.object
    obj.dimensions=(w,h,d)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if radius:
        mod=obj.modifiers.new('Edge','BEVEL')
        mod.width=radius
        mod.segments=2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    start=len(verts)
    for v in obj.data.vertices:
        a,b,c=frame @ (v.co+Vector((x,y,z)))
        verts.append((a,-c,b))
    for poly in obj.data.polygons:
        faces.append([start+i for i in poly.vertices])
        colors.append(tuple(((rgb>>s & 255)/255)**2.2 for s in (16,8,0))+(1,))
    bpy.data.objects.remove(obj,do_unlink=True)

def finish(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    attr=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
    for face,col in zip(mesh.polygons,colors):
        for i in face.loop_indices: attr.data[i].color=col
    material=bpy.data.materials.new('Paper' if name=='Reading' else 'Laptop')
    material.use_nodes=True
    shader=material.node_tree.nodes['Principled BSDF']
    shader.inputs['Metallic'].default_value=0
    shader.inputs['Roughness'].default_value=.92 if name=='Reading' else .58
    mesh.materials.append(material)
    bpy.context.collection.objects.link(bpy.data.objects.new(name,mesh))
    verts.clear(); faces.clear(); colors.clear()

ink=0x202835
box(0,.007,0,.34,.014,.224,0x9daebb,radius=.005)
box(0,.0145,.064,.104,.001,.062,0x748799)
for j in range(5):
    for i in range(14):
        if j==4 and 4<=i<=9: continue
        box((i-6.5)*.021,.015,-.086+j*.023,.019,.003,.019,ink)
box(0,.015,.006,.123,.003,.019,ink)
lid=Matrix.Translation((0,.01,-.105)) @ Matrix.Rotation(-.22,4,'X')
box(0,.108,0,.34,.216,.009,ink,lid,.004)
box(0,.11,.005,.318,.188,.001,0x345070,lid)
box(.026,.104,.006,.191,.164,.001,0xeaf1ee,lid)
for j in range(11):
    w=.09+.016*((j*7)%5)
    box(-.054+w/2,.17-j*.012,.007,w,.003,.001,0x267779 if j%4==0 else ink,lid)
box(0,.113,-.005,.043,.028,.001,0xe7bb45,lid)
finish('Typing')
for s in (-1,1):
    page=Matrix.Translation((0,.005,0)) @ Matrix.Rotation(s*.09,4,'Z')
    box(s*.095,0,0,.19,.008,.252,0x933e29,page,.003)
    box(s*.092,.014,0,.181,.021,.242,0xffedcd,page,.003)
    for j in range(22):
        w=.098+.012*((j*3)%5)
        box(s*.092,.025,-.094+j*.009,w,.001,.002,0x695447,page)
    box(s*.094,.025,-.108,.148,.001,.009,0x176967,page)
box(.018,.031,.116,.009,.002,.055,0xc34930)
finish('Reading')
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/study-props.glb'),
    export_format='GLB',export_materials='EXPORT',export_vertex_color='ACTIVE',export_all_vertex_colors=True)
