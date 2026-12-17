"""Bake the lettering, border and hardware into a single instanced mesh."""
import bpy
from pathlib import Path
from math import pi,cos,sin
bpy.ops.wm.read_factory_settings(use_empty=True)
verts=[];faces=[];colors=[]
red=0xb31c19;white=0xfffdf3;alloy=0x939c9d
def add(v,f,c):
    k=len(verts);verts.extend(v)
    for face in f:
        faces.append(tuple(k+j for j in face));colors.append(c)
def disc(flat,z,c,back=False):
    r=flat*.5/cos(pi/8)
    pts=[(r*cos((i+.5)*pi/4),-z,2.405+r*sin((i+.5)*pi/4)) for i in range(8)]
    add(pts,[tuple(reversed(range(8))) if back else tuple(range(8))],c)
    return pts
a=disc(.758,.041,alloy,True);b=disc(.758,.046,white)
add(a+b,[(j,(j+1)%8,8+(j+1)%8,8+j) for j in range(8)],alloy)
disc(.709,.0468,red)
bpy.ops.object.text_add(rotation=(pi/2,0,0))
o=bpy.context.object;o.data.body='STOP';o.data.align_x='CENTER';o.data.align_y='CENTER'
o.data.resolution_u=6;o.data.offset=.021;o.data.space_character=1.036
bpy.ops.object.convert(target='MESH')
v=[q.co for q in o.data.vertices];x0,x1=min(q.x for q in v),max(q.x for q in v);y0,y1=min(q.y for q in v),max(q.y for q in v)
add([(.579*((q.x-x0)/(x1-x0)-.5),-.0477,2.405+.202*((q.y-y0)/(y1-y0)-.5)) for q in v],[p.vertices[:] for p in o.data.polygons],white)
bpy.data.objects.remove(o,do_unlink=True)
for z in [2.145,2.665]:
    # Rear clamp connects the two visible bolts to the 68 mm post.
    add([(x,-d,z+h) for h in [-.022,.022] for d in [.024,.042] for x in [-.054,.054]],
        [(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(1,3,7,5),(0,4,6,2)],alloy)
    for radius,d,c in [(.014,.048,0x737879),(.009,.049,0xc5c7c3)]:
        add([(radius*cos(i*pi/5),-d,z+radius*sin(i*pi/5)) for i in range(10)],[range(10)],c)
mesh=bpy.data.meshes.new('Reflective face');mesh.from_pydata(verts,[],faces)
attr=mesh.color_attributes.new(name='Color',domain='CORNER',type='BYTE_COLOR')
for f,c in zip(mesh.polygons,colors):
    for i in f.loop_indices:attr.data[i].color=tuple(((c>>s&255)/255)**2.2 for s in (16,8,0))+(1,)
bpy.context.collection.objects.link(bpy.data.objects.new('Stop',mesh))
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/stop.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE')
