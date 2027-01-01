"""Blender 5.3, game axes in mm. The folded stool, folded bike and course book sold in
Classifieds, each standing on y=0 inside the box its inventory entry gives."""
import bpy
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
out=Path('public/assets/things/classifieds-and-marketplace')
out.mkdir(parents=True,exist_ok=True)
material=bpy.data.materials.new('goods')
material.roughness=.55
v=[]; faces=[]; colours=[]
rubber='24272a'; steel='aab2b6'; dark='34393d'; birch='c79a62'; edge='9a7444'; paint='2f6f86'; cover='2c5a7c'; paper='efe6cf'
def rings(rows,c,closed=False):
    start=len(v); n=len(rows[0])
    for row in rows:
        for x,y,z in row:
            v.append((x/1000,-z/1000,y/1000)); colours.append(c)
    if not closed:faces.append(list(reversed(range(start,start+n))))
    m=len(rows)
    for j in range(m if closed else m-1):
        for i in range(n):
            a=start+n*j+i; b=start+n*j+(i+1)%n; k=(j+1)%m*n-j*n
            faces.append([a,b,b+k,a+k])
    if not closed:faces.append(list(range(len(v)-n,len(v))))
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
def bent(points,r,c,n=10):
    for a,b in zip(points,points[1:]):rod(a,b,r,c,n)
# A wheel rim or tyre about the z axis.
def hoop(x,y,z,radius,r,c,n=28,k=8):
    rings([[(x+(radius+r*cos(j*2*pi/k))*cos(i*2*pi/n),y+(radius+r*cos(j*2*pi/k))*sin(i*2*pi/n),z+r*sin(j*2*pi/k))
            for j in range(k)] for i in reversed(range(n))],c,True)
def part(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(v,[],faces);mesh.update()
    attr=mesh.color_attributes.new(name='Tint',type='BYTE_COLOR',domain='POINT')
    for i,c in enumerate(colours):
        attr.data[i].color_srgb=(*[int(c[k:k+2],16)/255 for k in (0,2,4)],1)
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
    mesh.materials.append(material)
    size=[max(p[i] for p in v)-min(p[i] for p in v) for i in (0,2,1)]
    print(name,sum(len(f)-2 for f in faces),[round(1000*n) for n in size],round(1000*min(p[2] for p in v),3))
    v.clear();faces.clear();colours.clear()

# Folded flat: the birch seat on edge with its hand slot uppermost, and the two
# tube legs folded against it. It rests on the rubber feet, 450 x 300 x 100.
box(0,145,0,446,218,18,birch,8)
for s in [-1,1]:box(s*149,268,0,148,64,18,birch,8)
box(0,289,0,160,22,18,birch,3)
box(0,145,9.6,404,176,1,edge,8)
for z,w in [(-30,205),(30,183)]:
    bent([(-w,232,z),(-w,14,z),(w,14,z),(w,232,z)],9,steel)
    rod((-w,118,z),(w,118,z),7,steel)
    for s in [-1,1]:
        box(s*w,14,z,40,28,40,rubber,6)
        rod((s*w,214,z-12),(s*w,214,z+12),12,dark,12)
        rod((s*w,214,0),(s*w,214,z),5,dark,8)
part('stool')

# A 20 inch folding bike with its frame folded and saddle lowered. Both hands fit
# on the straight tube between the wheels and the saddle. 900 x 650 x 400.
for x,z in [(-196.5,-105),(196.5,105)]:
    hoop(x,253.5,z,232,21.5,rubber)
    hoop(x,253.5,z,205,8,steel,28,6)
    rod((x,253.5,z-34),(x,253.5,z+34),17,dark,12)
    for i in range(12):
        a=i*2*pi/12
        rod((x+14*cos(a),253.5+14*sin(a),z+(12 if i%2 else -12)),(x+203*cos(a),253.5+203*sin(a),z),1.6,steel,4)
rod((-280,585,0),(280,585,0),15,paint,14)
for x in [-280,280]:rod((x-4,585,0),(x+4,585,0),19,dark,14)
bent([(-250,585,0),(-240,430,0),(-120,300,0),(20,215,0)],17,paint,12)
bent([(230,585,0),(215,420,0),(20,215,0)],15,paint,12)
# Fork and rear stays reach out to the axles on either side.
for z in [-142,-68]:bent([(-240,430,z/2-30),(-196.5,253.5,z)],8,paint)
rod((-240,430,0),(-240,430,-101),12,paint)
for z in [68,142]:bent([(215,420,z/2+30),(196.5,253.5,z)],8,paint)
rod((215,420,0),(215,420,101),12,paint)
# Cranks, chainwheel and folded pedals.
rod((20,215,-62),(20,215,62),20,dark,14)
hoop(20,215,40,74,5,steel,28,6)
for i in range(5):
    a=i*2*pi/5
    rod((20,215,40),(20+72*cos(a),215+72*sin(a),40),5,steel,6)
for s in [-1,1]:
    rod((20,215,s*58),(20+s*118,215-s*118,s*58),9,steel)
    box(20+s*118,215-s*118,s*80,82,20,38,rubber,4)
# Lowered post and saddle.
rod((340,440,0),(340,612,0),13,steel,12)
rod((215,455,0),(340,470,0),14,paint,12)
rings([[(x,y,z) for x,z in [(232,-16),(300,-34),(390,-70),(440,-66),(450,-30),(450,30),(440,66),(390,70),(300,34),(232,16)]] for y in [606,622]]+
      [[(x,y,z) for x,z in [(238,-11),(302,-26),(392,-58),(434,-54),(442,-26),(442,26),(434,54),(392,58),(302,26),(238,11)]] for y in [646,650]],rubber)
# Stem folded down the left side, with its bars and grips.
bent([(-240,520,0),(-240,520,150),(-215,210,170)],13,steel,12)
rod((-400,210,170),(-30,210,170),11,dark,12)
for a,b in [(-440,-330),(-100,10)]:rod((a,210,170),(b,210,170),15,rubber,12)
for z in [-198,198]:rod((-215,210,z),(-215,210,170 if z>0 else -130),2,steel,6)
part('bike')

# Course book standing on its lower edge, with the bent corner its advert mentions.
# Drawn lying on its back cover, then turned up. 180 x 240 x 35.
box(0,17,0,172,28,232,paper)
box(0,1.5,0,180,3,240,cover)
rings([[(x,y,z) for x,z in [(-90,-120),(90,-120),(90,76),(46,120),(-90,120)]] for y in [34,31]],cover)
rings([[(x,y+k,z) for x,y,z in [(90,31,76),(46,31,120),(84,23,114)]] for k in [3,0]],cover)
box(-88.5,17,0,3,28,240,cover)
box(4,34.25,-58,118,.5,46,paper)
for z,w in [(-66,92),(-52,64)]:box(4,34.75,z,w,.5,5,dark)
box(4,34.5,30,118,1,70,'d9a441')
v[:]=[(-x,z-.0175,.12+y) for x,y,z in v]
part('book')

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(out/'goods.glb'),export_format='GLB',export_yup=True,export_apply=True,
    export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_normals=True,export_texcoords=False,export_animations=False)
