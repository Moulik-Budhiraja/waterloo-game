import bpy,math,os,random,json
from pathlib import Path
from mathutils import Vector
import tempfile
tmp=tempfile.TemporaryDirectory()
out=Path(tmp.name)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system="METRIC"
def mat(name,rgb,metal,rough):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    bs=m.node_tree.nodes.get("Principled BSDF")
    bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Metallic'].default_value=metal
    bs.inputs['Roughness'].default_value=rough
    m.diffuse_color=(*rgb,1)
    return m
steel=mat('Powder coated graphite',(.245,.261,.274),.23,.43)
screw=mat('Satin stainless',(.39,.42,.43),.66,.34)
rubber=mat('Recesses',(.012,.014,.016),0,.82)
wood=mat('Weathered honey oak',(.67,.52,.42),0,.6)
tex=wood.node_tree.nodes.new('ShaderNodeTexImage')
tex.image=bpy.data.images.load(os.path.join(os.getcwd(),'public/assets/oak.webp'))
px=list(tex.image.pixels[:])
for j in range(0,len(px),4):
    t=px[j]*.6+px[j+1]*.3+px[j+2]*.1
    px[j:j+3]=[min(1,t*.99+.11),min(1,t*.46+.038),min(1,t*.185+.008)]
tex.image.pixels[:]=px
tex.image.filepath_raw=str(out/'oak.png')
tex.image.file_format='PNG'
tex.image.save()
tex.image.pack()
wood.node_tree.links.new(tex.outputs['Color'],wood.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
def finish(o,name,m,r):
    o.name=name
    o.data.materials.append(m)
    if r:
        b=o.modifiers.new("Rounded edge",'BEVEL');b.width=r;b.segments=2 if r>.003 else 1;b.harden_normals=True
        o.modifiers.new("Weighted normals",'WEIGHTED_NORMAL')
    return o
def box(name,x,y,z,w,d,h,m,r=.003,angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    o=bpy.context.object
    for v in o.data.vertices:
        v.co.x*=w;v.co.y*=d;v.co.z*=h
    o.rotation_euler.x=angle
    if m==wood:
        for loop in o.data.loops:
            a,b,c=o.data.vertices[loop.vertex_index].co
            o.data.uv_layers.active.data[loop.index].uv=(x*.61+a*.93+b*.13+.35,(c if h>d else b)*.79+x*.19+.49)
    return finish(o,name,m,r)
def bolt(name,x,y,z,rad=.008,front=False):
    if rad<=.005:
        pts=[(x+rad*math.cos(i*math.pi/3),-z if front else -z+rad*math.sin(i*math.pi/3),y+rad*math.sin(i*math.pi/3) if front else y) for i in range(6)]
        mesh=bpy.data.meshes.new(name);mesh.from_pydata(pts,[],[tuple(range(6))])
        o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);finish(o,name,screw,0)
        return
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=rad,depth=.005,location=(x,-z,y),rotation=(math.pi/2 if front else 0,0,0))
    finish(bpy.context.object,name,screw,.001)
for s in [-1,1]:
    x=s*1.028
    box('Anchor shoe',x,.022,.011,.084,.585,.044,steel,.006)
    for z in [-.221,.242]:
        box('Upright',x,.341,z,.055,.053,.606,steel,.004)
        box('Foot',x,.057,z,.075,.076,.033,steel)
        bolt('Anchor',x,.045,z*.68,.014)
    box('Arm rail',x,.669,.012,.068,.548,.061,steel,.012)
    box('Back stay',x,.738,-.309,.051,.053,.65,steel,.005,-.185)
    for z in [-.156,.16]:
        box('Bracket',x,.396,z,.1,.067,.068,steel)
        bolt('Fastener',x,.397,z+.036,.011,True)
for z in [-.173,.171]:box('Seat rail',0,.383,z,2.333,.059,.069,steel,.004)
for h in [.575,.982]:box('Back rail',0,h,-.259-(h-.535)*.186,2.344,.045,.046,steel)
for i in range(27):
    x=(i-13)*2.36/27
    box('Seat slat %02d'%i,x,.449,0,.077,.484,.06,wood,.008)
    box('Back slat %02d'%i,x,.786,-.251,.077,.052,.524,wood,.006,-.185)
    for h in [.575,.982]:bolt('Flush rivet',x,h,-.251-(h-.786)*.187+.027,.005,True)
    for z in [-.17,.17]:bolt('Seat rivet',x,.479,z,.005)
# Bake the bevels and merge by finish for the game export. Keep the editable source.
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.convert(target='MESH')
bpy.ops.object.join()
o=bpy.context.object;o.name='UW platform bench 2360'
bpy.context.scene.cursor.location=(0,0,0);bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
o.data.calc_loop_triangles()
print('Pilot geometry',len(o.data.loop_triangles),list(o.dimensions))
bpy.ops.export_scene.gltf(filepath=str(Path('public/assets/bench.glb').resolve()),export_format='GLB',export_image_format='JPEG',export_yup=True,export_animations=False,export_normals=True)
