"""Blender 5.3, game axes in mm. Export rigid groups for the shared deck batch."""
import bpy, hashlib, json
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
out=Path('public/assets/things/electronics-bench')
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
def pane(x,y,z,w,h,c):
    # Flush, planar display segments.
    k=len(v)
    for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]:
        v.append(((x+a*w/2)/1000,-z/1000,(y+b*h/2)/1000)); colours.append(c)
    faces.append(list(range(k,k+4)))
def part(name,tilt=False):
    if tilt:
        for i,(x,z,y) in enumerate(v):
            v[i]=(x-.30,.925*z-.234+.38*y,-.38*z+.925*y+1.004)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(v,[],faces);mesh.update()
    attr=mesh.color_attributes.new(name='Tint',type='BYTE_COLOR',domain='POINT')
    for i,c in enumerate(colours):
        attr.data[i].color_srgb=(*[int(c[k:k+2],16)/255 for k in (0,2,4)],1)
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
    mesh.materials.append(material)
    costs[name]=sum(len(f)-2 for f in faces)
    v.clear();faces.clear();colours.clear()
# Angled boot with kickstand, recessed LCD, knurling, two patches of edge wear.
box(0,0,0,130,150,55,amber,9)
box(0,0,27,118,140,6,rubber,8)
box(0,43,31,103,40,4,'49575a',3)
box(0,43,33,94,31,2,'122321',2)
rod((0,-10,30),(0,-10,39),19,body,24)
for i in range(16):
    a=i*pi/8
    box(18*cos(a),-10+18*sin(a),37,2,2,6,'596269')
box(0,-3,40,4,14,2,metal)
for x,c in [(-32,rubber),(32,red)]:
    rod((x,-52,30),(x,-52,34),7,metal)
    rod((x,-52,34),(x,-52,38),4,c)
for x,y in [(-60,22),(61,-30)]:box(x,y,28,3,8,1,'ad7836')
part('meter',True)
box(-300,937,210,96,50,34,body,3)
box(-300,919,250,120,14,92,rubber,3)
# Encoder is inset in the existing equipment enclosure.
box(-430,1000,-42,100,120,125,rubber,4)
rod((-365,953,32),(-365,953,49),16,'637279',16)
box(-365,960,50,3,12,2,amber)
for x,c,end in [(-332,rubber,(-212,925,147)),(-268,red,(-202,1014,190))]:
    points=[(x,970,289),(x,947,309),(-246,928,306),(-208,921,278),end]
    for a,b in zip(points,points[1:]):rod(a,b,1.5,c,6)
# A spring guide supports the resting probe and keeps the cable seated
# on the rear of the plunger throughout its 30 mm stroke.
box(-202,917,170,28,10,18,rubber,2)
rod((-202,920,170),(-202,1014,170),3,metal)
rod((-202,1014,170),(-202,1014,190),4,rubber)
rod((-202,1007,190),(-202,1018,190),8,rubber)
box(-212,923,147,30,6,9,metal)
box(-221,927,147,15,5,10,rubber)
part('fixture')
segments=[(0,6,6,1),(3,3,1,5),(3,-3,1,5),(0,-6,6,1),(-3,-3,1,5),(-3,3,1,5),(0,0,6,1)]
for i in range(4):
    for j,(x,y,w,h) in enumerate(segments):
        pane(-33+i*14+x,43+y,34.5,w,h,'92ffbb')
        part(f'd{i}s{j}',True)
pane(-27,37,34.5,1.5,1.5,'92ffbb');part('decimal',True)
for i,pattern in enumerate([['01110','10001','10001','01010','11011'],['10001','10001','10001','01010','00100']]):
    for j,row in enumerate(pattern):
        for k,pixel in enumerate(row):
            if pixel=='1':pane(27+1.1*k,45-j*1.1,34.5,1.1,1.1,'92ffbb')
    part('volts' if i else 'ohms',True)
rod((-202,926,190),(-202,947,190),1.5,metal)
rod((-202,947,190),(-202,1050,190),6,red)
rod((-202,953,190),(-202,957,190),10,rubber)
part('probe')
for x,z in [(-212,147),(-202,190)]:
    rod((x,913,z),(x,926,z),4,copper)
    rod((x,913,z),(x,921,z),6,body)
rod((-212,917,147),(-202,917,190),2,red)
part('terminals')
for z in [123,157]:
    box(172,927,z,120,30,34,body,5)
    box(172,942,z,82,1,28,'526574',2)
    box(126,942,z,4,1,22,amber)
box(116,930,140,8,16,20,red,2)
part('pack')
for i in range(4):
    x=-18+12*i
    rod((x,926,155),(x,929,155),1.5,'cfd6db',8)
    part('bead'+str(i))
box(18,926,155,6,1,6,'775442');part('cold')
rod((0,1158,0),(0,1217,0),6,rubber)
for i in range(5):rod((0,1162+i*9,0),(0,1166+i*9,0),8,body,6)
part('relief')
# Adjacent flexible links share their end planes. Remove the internal caps.
rod((0,0,0),(0,25,0),2,rubber,4)
faces.pop();faces.pop(0)
part('cord')
box(0,9,0,70,18,50,body,3)
part('case')
box(0,21,0,64,6,44,red,2)
for i in range(5):box(-24+12*i,27,0,6,6,40,'ff6042',1)
part('light')
box(34,14,0,6,7,12,amber,1);part('switchcap')
# The patch is a unit-radius fan with a feathered edge; project on the
# near face only, with no additional texture or dynamic shadow allocation.
v.append((0,0,0));colours.append('ffffff')
for i in range(32):
    v.append((cos(i*pi/16),sin(i*pi/16),0));colours.append('000000')
    faces.append([0,1+i,1+(i+1)%32])
part('patch')
# The board, receiver and strip lie flat on the insulating mat. Keep each
# piece separate so the station can show only units present in Inventory.
pcb='246546'
box(-220,915,-25,100,6,60,pcb)
box(-220,921,-25,45,3,18,'1877a8')
for z in [-33,-17]:
    for i in range(10):box(-240+4*i,923,z,1,5,1,metal)
box(-220,924,-25,10,3,10,rubber)
box(-241,924,-25,8,6,8,metal)
part('board')
box(-90,915,-25,60,6,40,pcb)
box(-96,920,-25,34,4,29,metal)
for i in range(3):box(-72+i*4,918,-25,2,1,32,copper)
part('radio')
box(145,916,-25,200,8,60,metal)
for i in range(9):box(57+i*22,921,-25,12,2,12,amber)
part('strip')
for i,c in enumerate([red,'379ad1',amber,pcb]):
    box(-18+i*12,929,155,9,6,14,c)
    part('boot'+str(i))
box(0,932,155,48,6,13,rubber)
box(-19,936,155,6,3,9,amber)
part('keyclip')
box(18,938,155,6,6,6,red)
part('stud')
# Three separately tied coils, each supported directly by the deck.
for index,c in enumerate([red,'379ad1',rubber]):
    x=-180+index*180
    for i in range(9):
        a=i*2*pi/9; b=(i+1)*2*pi/9
        rod((x+63*cos(a),922,-15+38*sin(a)),(x+63*cos(b),922,-15+38*sin(b)),10,c,4)
    box(x+63,922,-15,22,22,8,'d8ddde')
    rod((x+30,921,16),(x+68,921,23),3,copper,4)
    part('bundle'+str(index))
# Frame axes: +Y up, -Z away from the holder. The dial faces the holder.
box(0,25,0,150,50,100,body,4)
box(0,1,0,62,2,54,rubber)
for x in [-84,84]:box(x,32,0,16,64,144,'485766',3)
box(0,65,0,148,30,98,'38434d',3)
box(0,68,-49,16,15,4,red)
box(0,105,-25,100,50,100,body,5)
rod((0,104,-74),(0,104,-75),17,'080f19',12)
rod((0,104,-75),(0,104,-75.5),10,'243944',12)
rod((72,64,-44),(72,137,-44),3,rubber,6)
box(0,82,53,156,94,38,'23313d',5)
rod((-37,81,71),(-37,81,74),36,metal,20)
rod((-37,81,74),(-37,81,75),32,'142022',20)
for i in range(6):
    a=i*pi/10
    box(-37+27*sin(a),81+27*cos(a),75.4,2,2,.6,'ffffff')
box(35,86,73,69,35,3,'0b1719')
part('frame')
rod((-64,97,8),(-64,97,35),13,metal,10)
rod((-61,97,33),(-61,97,38),4,copper,6)
part('motor')
box(-64,97,16,24,30,36,'1877a8',2)
rod((-64,98,34),(-64,98,38),6,metal,6)
part('servo')
box(-37,93,76,3,25,1,red)
rod((-37,81,76),(-37,81,77),4,amber,8)
part('needle')
for x in [-96,96]:box(x,43,0,8,9,148,'ffffff')
for z in [-70,70]:box(0,43,z,184,9,8,'ffffff')
part('rim')
box(58,6,51,14,10,6,amber)
part('trigger')
for i in range(4):
    for j,(x,y,w,h) in enumerate(segments):
        pane(14+i*14+x*1.4,86+y*1.4,75,w*1.4,h*1.4,'92ffbb')
        part(f'n{i}s{j}')
for x in [57,62]:pane(x,63,73,4,5,'92ffbb')
part('linked')
pane(60,63,73.5,12,2,red)
part('offline')
pane(8,44,35,7,4,'92ffbb');part('receive',True)
# Coiled lead, plug and trailing socket. A two-wheel differential chassis.
for i in range(12):
    a=i*pi/6;b=(i+1)*pi/6
    rod((92*cos(a),12,56*sin(a)),(92*cos(b),12,56*sin(b)),9,rubber,4)
for x in [-94,94]:box(x,16,0,35,30,46,amber)
for x in [-101,-87]:box(x,16,29,3,7,14,metal)
part('extension')
box(0,28,0,135,30,134,pcb,5)
for x in [-77,77]:
    rod((x-12,31,0),(x+12,31,0),31,rubber,12)
    rod((x-13,31,0),(x+13,31,0),17,amber,8)
box(0,58,9,120,30,70,body,4)
box(0,48,-48,60,10,26,metal)
part('robot')
# 300 x 180 x 140 mm pickup. Axles span the long dimension of the shelf.
for x in [-93,93]:
    for side in [-1,1]:
        rod((x,39,side*56),(x,39,side*89),39,rubber,8)
        rod((x,39,side*89),(x,39,side*90),20,metal,5)
box(0,64,0,300,46,130,'1877a8')
box(43,113,0,102,54,122,amber,8)
box(44,114,0,89,34,124,'23313d')
box(-73,89,0,121,5,108,body)
for z in [-42,42]:
    box(148,67,z,4,13,20,'f9efca')
part('truck')
# A fitted storage sleeve on the shelf for results without a dedicated mesh.
box(0,48,0,200,96,150,'38434d')
box(0,98,0,200,4,150,amber)
part('sleeve')
path=out/'instruments.glb'
bpy.ops.export_scene.gltf(filepath=str(path.resolve()),export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
raw=path.read_bytes()
total=sum(costs.values())+47*costs['cord']
print('Full station triangles',total+3044)
assert total+3044<=8000,total
(out/'manifest.json').write_text(json.dumps(dict(seed=37,sha256=hashlib.sha256(raw).hexdigest(),bytes=len(raw),parts=costs,
    fittedTriangles=total,units='m',sockets=dict(tip=[0,1,0],tail=[0,1.217,0],grip=[0,1.125,0],support=[-.13,.926,.155],
    probe=[-.202,.926,.19],clip=[-.212,.926,.147],button=[-.30,1.02,.29],switch=[.034,.014,0],
    aperture=[0,.104,-.0755],antenna=[.072,.137,-.044],needle=[-.037,.081,.076],trigger=[.058,.006,.051],
    pads=[[(-18+12*i)/1000,.926,.155] for i in range(4)])),indent=2)+'\n')
