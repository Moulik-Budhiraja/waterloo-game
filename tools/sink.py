"""Estimated dimensions in mm. Blender +Y points to the backsplash."""
import bpy, bmesh, math, os
from math import pi,cos,sin
from mathutils import Vector
b=bpy
b.ops.wm.read_factory_settings(use_empty=True)
b.context.scene.unit_settings.system='METRIC'
def material(name,c,m=0,r=.3):
    a=b.data.materials.new(name)
    a.use_nodes=True
    p=a.node_tree.nodes.get('Principled BSDF').inputs
    p['Base Color'].default_value=(*c,1)
    p['Metallic'].default_value=m
    p['Roughness'].default_value=r
    return a
steel=material('Satin stainless',(.54,.58,.61),.93,.29)
chrome=material('Polished nickel',(.69,.72,.75),1,.16)
dark=material('Recess',(.012,.019,.023),.35,.43)
china=material('Warm porcelain',(.91,.87,.76),0,.19)
blue=material('Celadon',(.064,.29,.28),0,.21)
foam=material('Cellulose',(.94,.56,.055),0,.86)
pad=material('Scouring fibre',(.016,.16,.105),0,.95)
def mesh(name,verts,faces,mat,pos):
    data=b.data.meshes.new(name)
    data.from_pydata([Vector(v)*.001 for v in verts],[],faces)
    bm=bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    assert all(e.is_manifold for e in bm.edges)
    if bm.calc_volume(signed=True)<0: bm.faces.ensure_lookup_table(); bmesh.ops.reverse_faces(bm,faces=list(bm.faces))
    bm.to_mesh(data);bm.free()
    data.materials.append(mat)
    for p in data.polygons:p.use_smooth=True
    o=b.data.objects.new(name,data)
    b.context.collection.objects.link(o)
    o.location=Vector(pos)*.001
    return o
def loft(name,rings,mat,pos):
    v=[];f=[];prev=None
    for row in rings:
        ids=list(range(len(v),len(v)+len(row)));v.extend(row)
        if prev:
            for i in range(max(len(prev),len(ids))):
                q=[a[j%len(a)] for a,j in [(prev,i),(prev,i+1),(ids,i+1),(ids,i)]]
                f.append(list(dict.fromkeys(q)))
        prev=ids
    return mesh(name,v,f,mat,pos)
def turn(name,profile,mat,pos,n=32):
    return loft(name,[[(r*cos(i*2*pi/n),r*sin(i*2*pi/n),z) for i in range(n if r else 1)] for r,z in profile],mat,pos)
def rect(w,d,r,z,k=7):
    if not w:return [(0,0,z)]
    return [(sx*(w-r)+r*cos(t),sy*(d-r)+r*sin(t),z)
        for j,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)])
        for i in range(k+1) for t in [(j+i/k)*pi/2]]
# Continuous pressed shell, including underside and curled perimeter.
shell=[(0,0,0,702),(48,48,47,702),(188,128,40,708),
(212,152,49,711),(228,168,55,717),(239,179,61,728),(245,185,65,745),
(247,187,66,763),(254,194,70,889),(255,195,71,895),(258,198,74,900),
(263,203,79,903),(272,212,85,905),(277,217,89,904.5),(279,219,91,903),
(280,220,92,901),(280,220,92,900),(276,216,88,900),(274,214,87,901),
(264,204,80,900),(260,200,76,897),(257,197,73,893),(250,190,69,762),
(248,188,68,744),(242,182,64,727),(230,170,58,715),(213,153,51,708),
(188,128,40,705),(48,48,47,699),(0,0,0,699)]
loft('Sink',[rect(*p) for p in shell],steel,(0,-30,0))
def disk(name,r,h,mat,pos,n=24):
    a=min(h*.22,r*.1)
    return turn(name,[(0,0),(r-a,0),(r,a),(r,h-a),(r-a,h),(0,h)],mat,pos,n)
turn('Drain',[(0,0),(46,0),(46,1),(43,3),(35,3),(31,1),(0,1)],chrome,(0,-30,702))
disk('Basket',30,1,steel,(0,-30,703))
for i in range(10):
    t=i*pi/5
    disk('Strainer',4,.35,dark,(21*cos(t),-30+21*sin(t),704),8)
disk('Stopper',9,4,chrome,(0,-30,704),16)
# Tube sections follow paths in a vertical plane.
def pipe(name,path,r,mat,pos,n=16):
    rings=[]
    for y,z,t in path:
        rings.append([(r*cos(a),y+r*sin(a)*cos(t),z+r*sin(a)*sin(t)) for a in [2*pi*i/n for i in range(n)]])
    return loft(name,[[(0,*path[0][:2])]]+rings+[[(0,*path[-1][:2])]],mat,pos)
tap=(0,235,900)
turn('Mixer',[(0,0),(30,0),(30,5),(28,7),(23,7),(22,10),(22,117),(20,120),(14,120),(14,126),(0,126)],chrome,tap)
pipe('Gooseneck',[(0,126,0)]+[(105*(cos(t)-1),257+105*sin(t),t) for t in [pi*i/24 for i in range(25)]]+[(-210,210,pi)],12,chrome,tap)
disk('Aerator',14,22,steel,(0,25,1088))
disk('Outlet',10,1,dark,(0,25,1087))
o=disk('Valve',18,22,chrome,(18,235,982));o.rotation_euler.y=pi/2
disk('Lever',5,95,chrome,(34,235,995),16)
# Feet seat on the flat glazed well of the next dish.
plate=[(0,3),(51,3),(53,0),(58,0),(60,3),(67,4),(77,6),(97,13),(116,18),(119,20),(119,22),(116,24),(111,24),(97,20),(77,13),(65,10),(60,9),(0,9)]
for i in range(3):turn('Stack_'+str(i),plate,china,(-430,-45,900+9*i),40)
turn('WashPlate',plate,china,(430,-45,900),40)
turn('Mug',[(0,2),(29,2),(31,0),(35,0),(39,4),(41,12),(43,96),(42,99),(39,99),(38,96),(36,14),(32,9),(0,9)],blue,(411,165,900))
pipe('Handle',[(37+32*sin(t),50+32*cos(t),-t-pi/2) for t in [pi*i/16 for i in range(17)]],7,blue,(411,165,900),12)
for name,h,z,m in [('Sponge',26,900,foam),('Scrub',6,926,pad)]:
    loft(name,[rect(55-a,34-a,7-a,u,3) for a,u in [(55,0),(2,0),(0,2),(0,h-2),(2,h),(55,h)]],m,(430,-230,z))
b.context.view_layer.update()
for child,parent in [("Handle","Mug"),("Scrub","Sponge")]:
    obj=b.data.objects[child]
    world=obj.matrix_world.copy()
    obj.parent=b.data.objects[parent]
    obj.matrix_world=world
path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','assets','sink.glb')
b.ops.export_scene.gltf(filepath=path,export_yup=True,export_format='GLB')
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=path)
bounds={}
total=0
for o in b.context.scene.objects:
    d=o.data
    total+=len(d.polygons)
    bm=bmesh.new();bm.from_mesh(d)
    assert all(e.is_contiguous for e in bm.edges) and bm.calc_volume(signed=True)>0,o.name
    assert all(f.calc_area()>0 for f in bm.faces)
    bm.free()
    points=[o.matrix_world@v.co*1000 for v in d.vertices]
    bounds[o.name]=[(round(min(c),3),round(max(c),3)) for c in zip(*points)]
    if '.' not in o.name:print(o.name,bounds[o.name])
print('Triangles',total)
assert total<=14000
assert bounds['Sink']==[(-280,280),(-250,190),(699,905)]
for key in ['WashPlate','Mixer','Stack_0','Sponge','Mug']:assert bounds[key][2][0]==900
assert bounds['Scrub'][2][0]==bounds['Sponge'][2][1]
assert bounds['Drain'][2][0]==702
assert bounds['WashPlate'][2]==(900,924)
assert not b.data.objects['WashPlate'].parent
assert (b.data.objects['WashPlate'].location-Vector((.43,-.045,.9))).length<1e-6
for i in range(2):
    lower=b.data.objects['Stack_'+str(i)]
    upper=b.data.objects['Stack_'+str(i+1)]
    gaps=[]
    for v in upper.data.vertices:
        p=lower.matrix_world.inverted()@upper.matrix_world@v.co
        hit,q,*_=lower.ray_cast((p.x,p.y,.05),(0,0,-1))
        if hit:gaps.append(p.z-q.z)
    assert abs(min(gaps))<1e-6,min(gaps)
assert all(-300<=box[1][0]<=box[1][1]<=300 for box in bounds.values())
print('PASS')
