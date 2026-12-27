"""Blender 5.3, game axes in mm. Export rigid groups for the shared deck batch."""
import bpy
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
out=Path('public/assets/things/recipe-discovery')
out.mkdir(parents=True,exist_ok=True)
material=bpy.data.materials.new('workshop')
material.roughness=.42
v=[]; faces=[]; colours=[]; costs={}
rubber='242529'; body='292e33'; red='f22118'; metal='c1c5c8'; amber='eeab36'; copper='d18d50'
def rings(rows,c):
    start=len(v); n=len(rows[0])
    for row in rows:
        for x,y,z in row:
            v.append((x/1000,-z/1000,y/1000)); colours.append(c)
    faces.append(list(reversed(range(start,start+n))))
    for j in range(len(rows)-1):
        for i in range(n):
            a=start+n*j+i; b=start+n*j+(i+1)%n
            faces.append([a,b,b+n,a+n])
    faces.append(list(range(len(v)-n,len(v))))
def box(x,y,z,w,h,d,c,r=0):
    outline=[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]
    if r:
        outline=[(a*(w/2-u),b*(h/2-t)) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]
                 for u,t in ([(r,0),(0,r)] if a!=b else [(0,r),(r,0)])]
    rings([[(x+a,y+b,z+t*d/2) for a,b in outline] for t in [-1,1]],c)
def rod(a,b,r,c,n=10):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized(); u=axis.orthogonal().normalized(); w=axis.cross(u)
    rings([[p+r*(cos(i*2*pi/n)*u+sin(i*2*pi/n)*w) for i in range(n)] for p in [a,b]],c)
def part(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(v,[],faces);mesh.update()
    attr=mesh.color_attributes.new(name='Tint',type='BYTE_COLOR',domain='POINT')
    for i,c in enumerate(colours):
        attr.data[i].color_srgb=(*[int(c[k:k+2],16)/255 for k in (0,2,4)],1)
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
    mesh.materials.append(material)
    costs[name]=sum(len(f)-2 for f in faces)
    v.clear();faces.clear();colours.clear()

# The kit's original shell, ribbed lens and cap. The two contact pads
# finish at 18 mm so the lens closes over the strip without a gap.
box(0,6,0,70,12,50,body,3)
for z in [-23,23]:box(0,15,z,70,6,4,body,1)
for x in [-33,33]:box(x,15,0,4,6,42,body,1)
box(0,13,0,61,2,39,'236b51')
for x in range(-24,25,12):
    box(x,15,-5,8,2,10,metal)
    box(x,17,-5,6,2,7,'ffcb62',1)
    box(x,15,4,2,1,8,copper)
box(0,15,8,52,1,2,copper)
for x in [-5,5]:rod((x,14,13),(x,18,13),3,copper)
part('shell')
box(0,21,0,64,6,44,red,2)
for i in range(5):box(-24+12*i,27,0,6,6,40,'ff6042',1)
part('lens')
box(34,14,0,6,7,12,amber,1)
part('button')

# Rover sensor carrier, detachable scanner and keyed motor header.
box(0,4,0,128,8,80,body,3)
box(0,9,0,112,2,66,'326a56')
for x in [-50,50]:
    for z in [-26,26]:
        rod((x,10,z),(x,14,z),4,metal)
for x in range(-21,22,7):
    box(x,11,6,2,1,29,copper)
    box(x,15,23,3,10,4,metal)
box(0,13,23,54,6,11,rubber,1)
part('carrier')
box(0,21,-10,83,22,28,'c99534',3)
for x in [-20,20]:
    rod((x,22,4),(x,22,13),10,metal,16)
    rod((x,22,13),(x,22,14),8,'153855',16)
    rod((x-2,25,14),(x-2,25,15),2,'94cdda',8)
part('scanner')
box(0,25,23,55,10,12,'e9dbba',1)
box(0,31,24,18,2,6,amber)
part('plug')

# Insulated pointer and non-slip 400 x 300 support.
rod((0,0,0),(0,23,0),1.5,metal)
rod((0,23,0),(0,153,0),7,red)
for i in range(4):rod((0,28+i*7,0),(0,32+i*7,0),8,rubber)
part('pointer')
box(0,-2,0,400,4,300,'315158',2)
for x in [-192,192]:
    for z in [-140,140]:box(x,.25,z,6,.5,10,'83a6a4')
# Feet bear on the electronics bench's blue work surface at 912 mm.
for x in [-144,144]:
    for z in [-94,88]:box(x,-21,z,24,34,20,rubber,2)
part('mat')

# Portable teaching board. The grip takes the supporting hand out of the
# sightline and the two side wells hold the loose inserts at rest.
box(0,-4,0,340,8,114,'315158',3)
for z in [-54,54]:box(0,1,z,340,2,6,body,1)
for x in [-167,167]:box(x,1,0,6,2,102,body,1)
rod((18,-142,0),(18,-8,0),14,rubber,12)
rod((18,-18,0),(18,-8,0),24,metal,12)
rod((18,-144,0),(18,-137,0),17,amber,12)
part('holder')
print(costs)
bpy.ops.export_scene.gltf(filepath=str((out/'study.glb').resolve()),export_format='GLB',export_yup=True,
    export_vertex_color='ACTIVE',export_all_vertex_colors=True)
