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
# Hinged teaching folio. Hinge line x=0, upright at a quarter turn.
for side,name in [(1,'volume'),(-1,'leaf')]:
    x=side*70
    box(x,3,0,140,6,96,'87411f',2)
    box(x,9,0,136,6,92,'f9edd2',2)
    box(x,12.4,-34,111,1,7,'176368')
    for i in range(4):
        box(x-17,12.4,-17+i*13,57,1,2,'5b635c')
        box(x-24,12.4,-13+i*13,43,1,1,'868376')
    for z in [-13,15]:
        box(x+34,13,z,23,2,20,'cd863c',1)
        box(x+34,14,z,14,1,11,'314d5f')
    part(name)
# Horizontal service orientation. The upper shell, working insert and
# remaining base are separate rigid pieces, in catalogue millimetres.
for name,w,d,h,tint in [('fan',150,150,120,'5fabc4'),('radio',180,110,50,'a26647'),
                        ('clock',140,90,60,'bf4940'),('robot',180,140,80,'d09336'),('bell',100,80,40,'506273')]:
    base=h*.4
    box(0,base/2,0,w,base,d,body,5)
    box(0,base+1,0,w-12,2,d-12,'256356')
    for sign in [-1,1]:
        box(sign*9,base+3,22,6,2,8,copper)
        box(sign*9,base+2,7,2,1,22,copper)
        rod((sign*(w/2-12),base+2,-d/2+12),(sign*(w/2-12),base+4,-d/2+12),3,metal)
    if name=='robot':
        for x in [-72,72]:
            rod((x-10,18,14),(x+10,18,14),17,rubber,16)
            box(x,base+3,14,25,3,36,rubber)
    if name=='radio':
        for i in range(7):box(-62+i*6,base+3,0,3,2,50,metal)
    part(name+'Base')
    a=base+5
    b=h-9
    if name=='fan':
        for j in range(5):
            ang=j*2*pi/5
            rod((0,a+6,0),(52*cos(ang),a+6,52*sin(ang)),7,tint,8)
        rod((0,a,0),(0,b,0),16,metal,14)
    elif name=='robot':
        box(0,(a+b)/2,0,92,b-a,29,tint,3)
        for x in [-27,27]:rod((x,a,14),(x,a,22),9,metal)
    else:
        rod((0,a,0),(0,b,0),min(w/5,28),metal if name=='clock' else tint,16)
        rod((0,b,0),(0,b+1,0),9,amber,12)
    part(name+'Insert')
    if name=='fan':
        for i in range(-6,7):
            z=i*11
            box(0,h-4,z,2*(72**2-z*z)**.5,8,4,metal,1)
        for j in range(20):
            ang=j*pi/10
            rod((71*cos(ang),h-4,71*sin(ang)),(71*cos(ang+pi/10),h-4,71*sin(ang+pi/10)),3,tint,6)
    else:
        box(0,h-4,0,w,8,d,tint,3)
        for i in range(5):box(-w/4+i*6,h,0,3,1,d*.52,rubber)
        for x in [-w/2+10,w/2-10]:
            for z in [-d/2+10,d/2-10]:rod((x,h,z),(x,h+.5,z),3,metal,8)
    for x in [-w/2+3,w/2-3]:box(x,(base+h-8)/2,0,6,h-8-base,d-10,tint,2)
    part(name+'Cover')
# Handheld test pieces for the discipline's critical step. The actual
# product, route and part order are supplied by the presenter captions.
for name in ['wood','textiles','metal','digital','printing','electronics','cooking','aerial','autonomy']:
    tint={'wood':'c68b53','textiles':'5184a8','metal':metal,'digital':'d8a568','printing':'44af9c',
          'electronics':'307158','cooking':'904027','aerial':body,'autonomy':'33495a'}[name]
    if name=='cooking':
        rod((0,0,0),(0,12,0),39,metal,24)
        rod((0,12,0),(0,13,0),35,tint,24)
        box(-61,8,0,52,6,16,body,2)
    elif name=='aerial':
        for k in [-1,1]:
            rod((-62,7,k*30),(62,7,-k*30),7,body,10)
            for i in [-1,1]:
                rod((i*62,4,k*30),(i*62,13,k*30),11,metal,12)
        box(0,8,0,54,12,34,rubber,2)
    elif name=='autonomy':
        box(0,7,0,138,14,70,tint,3)
        for x in [-50,50]:
            rod((x,14,0),(x,19,0),12,metal,12)
            box(x,15,0,11,4,52,amber)
    else:
        box(0,5,0,136,10,74,body,3)
        box(0,12,0,126,4,66,tint,1)
        for i in range(9):
            if name=='textiles':box(-48+i*12,14,18,7,2,2,'f5e7cb')
            if name=='wood':box(-53+i*13,14,0,1,1,52,'855728')
            if name=='electronics':box(-44+i*11,14,0,1,1,48,copper)
            if name=='digital':box(-48+i*12,14,23,1,1,7,body)
            if name=='printing':box(-48+i*12,14,0,9,1,55,'83cfbb')
        if name=='metal':
            for x in [-50,50]:
                for z in [-22,22]:rod((x,14,z),(x,17,z),4,rubber)
    part(name+'Fixture')
    if name=='cooking':
        for x,z in [(-15,8),(12,-10),(4,10),(-10,-12)]:
            rod((x,13,z),(x,22,z),9,amber,12)
    elif name=='aerial':
        box(0,18,0,48,8,30,'477b77',2)
        for x in [-17,17]:rod((x,22,0),(x,25,0),4,metal)
    elif name=='autonomy':
        box(0,20,0,50,12,23,amber,2)
        for x in [-13,13]:rod((x,20,11),(x,20,15),5,body)
    else:
        box(0,18,0,52,8,28,'eeddb9' if name!='metal' else '637782',2)
        for x in [-17,17]:rod((x,22,0),(x,25,0),4,copper)
    part(name+'Piece')
print(costs)
bpy.ops.export_scene.gltf(filepath=str((out/'study.glb').resolve()),export_format='GLB',export_yup=True,
    export_vertex_color='ACTIVE',export_all_vertex_colors=True)
