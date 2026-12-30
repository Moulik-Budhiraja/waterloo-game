"""blender -b --factory-startup --python-exit-code 1 -P tools/things/home-lighting-fixtures/families.py -- OUT"""
import sys, bpy, math, json, hashlib, bmesh
from pathlib import Path
from mathutils import Vector
from math import pi, sin, cos
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).parent))
import build as kit
root=kit.root
V=Vector
def point(p):return V((p[0],-p[2],p[1]))*.001
def box(x,y,z,w,h,d):
    return kit.box(*[i*.001 for i in (x,y,z,w,h,d)])
def rod(a,b,r,n=8,r2=None):
    a,b=point(a),point(b)
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r*.001,radius2=(r2 if r2!=None else r)*.001,depth=(b-a).length,location=(a+b)/2)
    o=bpy.context.object
    o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
    return o
def wire(p,r=3,n=6):return [rod(a,b,r,n) for a,b in zip(p,p[1:])]
def part(k,objects,mat='ivory',pivot=(0,0,0)):
    kit.finish(objects,k,mats[mat],point(pivot))
    o=objects[0]
    o.name=o.name[:-1]+"0"
    bpy.context.view_layer.update()
    ps=[o.matrix_world@v.co for v in o.data.vertices]
    axes=list(zip(*[(p.x,p.z,-p.y) for p in ps]))
    bm=bmesh.new();bm.from_mesh(o.data)
    volume=abs(bm.calc_volume());bm.free()
    parts[k]=dict(slot=mat,center=[(min(a)+max(a))/2 for a in axes],size=[max(a)-min(a) for a in axes],volume=volume)
def lens(p,r,cd,reach,angle=None,cone=None,mat='opal',n=12):
    k='lens'+str(len(heads))
    if cone:
        axis=V(angle)
        obj=rod(V(p)-axis*3,p,r,n)
    else:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=6 if n>6 else 4,radius=r*.001,location=point(p))
        obj=bpy.context.object
        for f in obj.data.polygons:f.use_smooth=True
    part(k,[obj],mat)
    heads.append(dict(id=k,p=[v*.001 for v in p],cd=cd,range=reach,axis=angle,cone=cone))
def build(m):
    if m=='chandelier':
        part('mount',[rod((0,0,0),(0,-22,0),60,16)])
        part('body',[rod((0,-22,0),(0,-490,0),8),rod((0,-465,0),(0,-512,0),30,12,22)])
        for i in range(5):
            def p(r,y):return (r*cos(i*2*pi/5),-y,r*sin(i*2*pi/5))
            part('arm'+str(i),wire([p(20,486),p(84,462),p(153,462),p(219,485),p(240,512)],6)+[rod(p(240,504),p(240,525),16)])
            lens(p(240,560),40,36,5,n=8)
    if m=='pendant':
        part('mount',[rod((0,0,0),(0,-22,0),50,20)])
        part('cable',[rod((0,-22,0),(0,-504,0),4)],'black')
        part('body',[kit.lathe([(.022,.5),(.035,.52),(.057,.60),(.119,.69),(.120,.7),(.115,.7),(.115,.695)],24)])
        lens((0,-700,0),113,150,5,[0,-1,0],[25,55],n=24)
    if m=='pot':
        part('mount',[rod((0,13,0),(0,0,0),52,32),rod((0,0,0),(0,-2,0),60,32,58)])
        lens((0,-3,0),51,160,5,[0,-1,0],[35,60],n=32)
    if m=='track':
        part('mount',[box(0,-16,0,980,32,42)]+[box(x,-16,0,8,32,42) for x in (-496,496)])
        for i in range(3):
            a=(i-1)*pi/9;d=V((sin(a),-cos(a),0));p=V(((i-1)*350,-180,0));q=p-d*82
            part('arm'+str(i),[rod(p-d*110,p-d*2,38,16),rod(q+V((0,0,-46)),q+V((0,0,46)),9,10),box(q.x,(q.y-32)/2,40,18,-32-q.y,6)])
            lens(p,34,120,5,list(d),[15,35],n=16)
    if m=='floor':
        part('mount',[rod((0,2,0),(0,23,0),140,24,128)])
        part('pad',[rod((0,0,0),(0,2,0),138,24)],'black')
        part('body',[rod((0,23,0),(0,1240,0),10,12),box(0,900,12,38,54,24)])
        part('rocker',[box(0,900,28,32,44,16)],'black',(0,900,28))
        part('lens0',[rod((0,1240,0),(0,1480,0),160,32,144)],'linen')
        heads.append(dict(id='lens0',p=[0,1.36,0],cd=37.4014,range=4))
    if m in ['desk','clip']:
        clip=m=='clip';x,y,z=(60,240,0) if clip else (0,320,60)
        part('mount',[box(0,4,0,40,8,40),box(0,-29,0,40,8,40),box(-22,-12,0,4,33,40)] if clip else [rod((0,0,0),(0,18,0),70,20,64)])
        part('body',wire([(0,6,0),(0,y-36,0),(x,y+36,z-36),(x,y+40,z)],7,10)+[rod((-12,y-36,0),(12,y-36,0),12,12)])
        part('cap',[rod((x,y+ (60 if clip else 90),z),(x,y+2,z),19,20,50 if clip else 90)])
        lens((x,y,z),46 if clip else 86,55,3,[0,-cos(25*pi/180),sin(25*pi/180)],[20,45],n=20)
        # Travel out of the rear strain relief, down through the approved grommet, then back to the wall.
        bend=[(0,6-30*(1-cos(a*pi/8)),-80-30*sin(a*pi/8)) for a in range(5)]
        # Four radiused turns retain slack in the service channel. Measure
        # the actual faceted path from the strain relief to the plug.
        start=20 if clip else 70
        lead=[(0,6,-start)]+bend
        def slack(width):
            path=lead[:]
            for x,y,a in [(30,-130,pi),(width-30,-190,pi/2),(width-30,-400,0),(30,-460,pi/2)]:
                step=1 if x==30 else -1
                path.extend((x+30*cos(a+step*j*pi/8),y+30*sin(a+step*j*pi/8),-110) for j in range(5))
            return path+[(0,-620,-110)]
        def length(path):return sum(math.dist(a,b) for a,b in zip(path,path[1:]))
        cable=slack(150+(1000-length(slack(150)))/2)
        assert abs(length(cable)-1000)<.001
        part('cable',wire(cable,3,5)+[rod((0,-620,-110),(0,-620,-155),16)],'black')
    if m=='string':
        def p(i,h=0):return (100*i,-100+i*i-h,40)
        part('mount',[rod((x,0,0),(x,0,46),5) for x in (-1000,1000)])
        part('cable',wire([p(i) for i in range(-10,11)],2,5)+[rod((1000,-18,0),(1000,-18,45),16)],'black')
        for i in range(10):
            j=2*i-9
            part('arm'+str(i),[rod(p(j),p(j,14),6,5)],'black')
            lens(p(j,25),15,10,3,n=6)
models=['floor','desk','clip','pot','track','pendant','chandelier','string']
for model in models:
    path=root/model;path.mkdir(exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    kit.level=1;kit.costs={};parts={};heads=[]
    mats={k:kit.material(k,c,r) for k,c,r in [('ivory','E8E4DB',.48),('opal','E6E4DA',.34),('black','252528',.62),('linen','E2C89F',.55)]}
    build(model)
    files={}
    # Only full fidelity is eligible. Lower levels retain part locators for the pipeline.
    for level in range(3):
        if level:
            for o in list(bpy.context.scene.objects):
                o.name=o.name[:-1]+str(level)
                mod=o.modifiers.new('reduce','DECIMATE');mod.ratio=.23 if level==1 else .32
                bpy.context.view_layer.objects.active=o
                bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.context.view_layer.update()
        if level==2:
            # Keep a single opaque silhouette and per-part transforms on the ineligible far level.
            for o in list(bpy.context.scene.objects):
                if o.type!='MESH' or o.data.polygons:continue
                name=o.name;pos=o.location.copy()
                bpy.data.objects.remove(o,do_unlink=True)
                bpy.ops.object.empty_add(location=pos);bpy.context.object.name=name
        ps=[];costs={}
        for o in bpy.context.scene.objects:
            k=o.name.split('__')[1]
            count=0
            if o.type=='MESH':
                o.data.calc_loop_triangles();count=len(o.data.loop_triangles)
                ps.extend(o.matrix_world@v.co for v in o.data.vertices)
            draw=int(k=='mount' or (level!=2 and k=='lens0'))
            costs[k]=dict(triangles=count,colourDraws=draw,shadowDraws=draw)
        bounds=[max(a)-min(a) for a in zip(*[(p.x,p.z,-p.y) for p in ps])]
        file=f'clean-l{level}.glb'
        bpy.ops.export_scene.gltf(filepath=str(path/file),export_format='GLB',export_yup=True)
        data=(path/file).read_bytes()
        print('COST',model,level,sum(c['triangles'] for c in costs.values()))
        files[file]=dict(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),textureBytes=0,parts=costs,bounds=bounds)
    (path/'files.json').write_text(json.dumps(dict(files=files,parts=parts,heads=heads),indent=2)+'\n')

import subprocess
subprocess.run(['node',str(Path(__file__).with_name('measure.mjs')),*models],check=True)
if '--' in sys.argv:
    out=Path(sys.argv[-1])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    lineup=[('campus-bench.glb',(-1.35,0,0)),('things/furniture-interactions/switch.glb',(1.75,0,0))]
    for m,x,h in [('floor',0,0),('desk',.55,.74),('clip',.95,.74),('chandelier',-.9,2.75),('pot',-.4,2.75),('track',.35,2.75),('pendant',1.12,2.75),('string',-.75,1.7),('plate',1.28,1.27),('dome',-1.6,2.75)]:
        lineup.append(('things/home-lighting-fixtures/'+m+'/clean-l0.glb',(x,0,h)))
    for file,pos in lineup:
        bpy.ops.object.select_all(action='DESELECT')
        bpy.ops.import_scene.gltf(filepath=str(Path('public/assets')/file))
        for o in bpy.context.selected_objects:
            if not o.parent:
                for i,v in enumerate(pos):o.location[i]+=v
    bpy.ops.export_scene.gltf(filepath=str(out/'lineup.glb'),export_format='GLB')
    (out/'rig.json').write_text(json.dumps(dict(out=str(out),file=str(out/'lineup.glb'),tint={})))
