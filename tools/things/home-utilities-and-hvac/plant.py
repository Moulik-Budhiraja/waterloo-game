"""Blender -b -t 4 --factory-startup -P tools/things/home-utilities-and-hvac/plant.py -- OUT"""
import bpy, sys, json, hashlib
from math import pi
from pathlib import Path
from mathutils import Vector
root=Path('public/assets/things/home-utilities-and-hvac')
ivory='E4E1D6'
steel='C1C5C8'
dark='25303A'
grey='969FA2'
iron='454442'
red='A95533'
def paint(c,part,edge):
    o=bpy.context.object
    if edge and not level:
        mod=o.modifiers.new('fold','BEVEL')
        mod.width=.001
        mod.segments=1
        bpy.ops.object.modifier_apply(modifier=mod.name)
    a=o.data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    for v in a.data:v.color=[((n/255+.055)/1.055)**2.4 for n in bytes.fromhex(c)]+[1]
    groups.setdefault(part,[]).append(o)
def box(x,y,z,w,h,d,c=ivory,part='mount',edge=False):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x/1000,-z/1000,y/1000))
    o=bpy.context.object
    o.scale=(w/1000,d/1000,h/1000)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    paint(c,part,edge)
def drum(x,y,z,r,d,c,part='mount',axis='z'):
    bpy.ops.mesh.primitive_cylinder_add(vertices=(48 if r>200 else 16) if not level else (8 if r in (280,32.5) else 6),radius=r/1000,depth=d/1000,
        location=(x/1000,-z/1000,y/1000),rotation={'z':(pi/2,0,0),'x':(0,pi/2,0),'y':(0,0,0)}[axis])
    bpy.ops.object.transform_apply(location=False,rotation=True,scale=False)
    paint(c,part,False)
def draw(name,w,h,d):
    if level==2 or (level and name=='thermostat'):
        box(0,h/2,d/2,w,h,d)
        return
    if name.endswith('-tank'):
        drum(0,710,265,265,1370,ivory if h==1500 else grey,axis='y')
        for y,r,a in [(18,267,36),(1398,267,18),(1365,266,5),(60,266,8)]:
            drum(0,y,267 if r==267 else 266,r,a,iron,axis='y')
        for x in [-130,130]:
            drum(x,1450,256,11,100,steel,axis='y')
            for y in [1420,1485]:drum(x,y,256,19,18,'B38A50',axis='y')
        drum(0,1450,256,11,260,steel,axis='x')
        drum(0,1450,256,23,60,'B38A50')
        drum(0,1450,290,18,10,red)
        if h>1500:
            drum(0,1510,130,71,206,dark,axis='y')
            drum(0,1585,130,63,70,steel,axis='y')
            box(65,1530,130,97,95,105,iron,edge=True)
        drum(0,8,280,280,16,iron,axis='y')
        box(0,1100,510,252,130,54,dark,edge=True)
        for x in [-80,80]:box(x,1100,539,70,100,5,steel,edge=True)
        box(-80,1100,551,32,44,18,iron,'tank-enable',True)
        drum(80,1100,548,14,14,iron,'feed')
        box(80,1100,555,62,13,10,red,'feed',True)
        drum(0,114,535,14,40,'B38A50')
        drum(0,114,556,19,8,dark)
        box(0,1240,531,124,54,14,dark,edge=True)
        box(0,1240,539,110,42,2,'9EB6A8')
        for x in [-34,-10,14]:
            for y in [1228,1240,1252]:box(x,y,540.5,12,2,1,dark)
            for dx in [-7,7]:
                for y in [1234,1246]:box(x+dx,y,540.5,2,9,1,dark)
        box(37,1240,540.5,10,10,1,red)
        for y in [235,862]:
            box(0,y,530,138,164,12,steel,edge=True)
            for dy in [-70,70]:drum(0,y+dy,538,3,4,iron)
    if name=='pump-switch':
        box(0,50,7,70,100,14,steel,edge=True)
        box(0,50,20,32,44,12,dark,'pump-enable',True)
    if name=='sump':
        # Open liner and split circular cover with a 40 mm clear slot.
        from math import sin,cos,sqrt
        drum(0,6,280,245,12,dark,axis='y')
        segments=16 if level else 40
        for i in range(segments):
            a=i*2*pi/segments
            box(237*sin(a),278,280+237*cos(a),96 if level else 38,546,16,iron)
            bpy.context.object.rotation_euler.z=a
            box(254*sin(a),550,280+254*cos(a),110 if level else 45,14,52,dark)
            bpy.context.object.rotation_euler.z=a
        for side in [-1,1]:
            step=27 if level else 12
            for i in range(216//step):
                x=20+(i+.5)*step
                box(side*x,552,280,step,16,2*sqrt(244**2-x**2),grey)
            for z in [135,425]:drum(side*166,557,z,5,6,steel,axis='y')
        box(0,558,280,40,3,458,'C2D8DB','glass')
        drum(-90,140,280,88,268,iron,axis='y')
        drum(-90,400,280,20,320,steel,axis='y')
        drum(0,30,342,18,42,red,'float','y')
        drum(0,15,280,227,3,'488594','surface','y')
    if name in ['furnace','boiler']:
        color=grey if name=='furnace' else ivory
        box(0,h/2,(d-28)/2,w,h,d-28,dark)
        for a,b in [(0,.45*h),(.45*h,h)]:
            box(0,(a+b)/2,d-23,w-6,b-a-4,10,color,edge=True)
            if not level:
                for x in [-w/2+16,w/2-16]:
                    for y in [a+15,b-15]:drum(x,y,d-17,2.5,2,dark)
                box(0,b-38,d-17,90,15,2,dark)
                box(0,b-34,d-14,96,8,5,steel,edge=True)
        box(0,710,d-15,70,100,6,steel,edge=True)
        box(0,710,d-6,32,44,12,dark,'power',True)
        if not level:
            for j in range(8):box(0,80+j*16,d-17,w*.67,7,3,dark)
            if name=='boiler':
                drum(0,530,d-14,49,9,iron)
                drum(0,530,d-8,42,4,ivory)
                box(0,544,d-5,4,39,2,red)
    if name=='thermostat':
        box(0,50,12,150,100,24,ivory,edge=True)
        box(0,72,25,132,41,2,dark,edge=True)
        box(0,72,26.5,126,35,1,'9EB6A8')
        for i,key in enumerate(['enable','minus','plus']):
            x=(i-1)*45
            box(x,24,27.5,30,30,7,grey,key,True)
            box(x,24,31.5,2 if not i else 14,14 if not i else 2,1,dark,key)
            if i==2:box(x,24,31.5,2,14,1,dark,key)
        if not level:
            # LCD segments, grouped by position in the installed display.
            for x in [-48,-34,-15,19,33]:
                for y in [60,72,84]:box(x,y,27.25,9,1.8,.5,dark)
                for dx in [-5,5]:
                    for y in [66,78]:box(x+dx,y,27.25,1.8,10,.5,dark)
            box(-25,61,27.25,2,2,.5,dark)
            box(-58,72,27.25,6,2,.5,dark)
            box(0,72,27.25,1,26,.5,dark)
            for y in [65,79]:box(52,y,27.25,7,7,.5,dark)
    if name=='radiator':
        for y in [100,423]:
            drum(-10,y,75,21,613,iron,axis='x')
        for i in range(10):
            x=-10+(i-4.5)*58.3
            for z in [57,93]:box(x,265,z,43,390,34,iron,edge=True)
            if not level:
                for y in [100,423]:box(x,y,75,47,55,70,iron,edge=True)
            if i in [0,9]:box(x,36,75,52,72,70,iron,edge=True)
        drum(317.5,258,75,12,324,steel,axis='y')
        drum(317.5,420,96,17,38,steel)
        drum(317.5,420,112,32.5,12,red,'wheel')
        box(317.5,420,119,50,5,2,ivory,'wheel')
        for x in [-327,307]:drum(x,100,75,16,44,steel,axis='x')
        box(-348,100,75,4,30,30,steel)
        box(-10,270,20,36,12,40,iron)
    if name=='strip':
        box(0,77.5,25,1207,155,50,ivory,edge=True)
        box(0,77.5,26,1120,148,52,dark)
        box(0,74,58,1120,94,14,ivory,edge=True)
        box(0,148,57,1207,14,14,ivory,edge=True)
        if not level:
            for x in range(-540,541,18):box(x,130,55,2,22,5,grey)
    if name=='cooler':
        box(0,152.5,195,407,305,372,ivory,edge=True)
        for z in [5,385]:
            box(-30,152,z,315,272,9,dark)
            if not level:
                for i in range(22):box(-30,26+i*12,z+(-1 if z==5 else 5),315,5,8,grey if z==5 else ivory)
                for x in [-152,-30,92]:box(x,152,z,5,272,14 if z>5 else 10,steel)
        box(160,152,384,67,272,6,grey)
        drum(163.5,160,390,24,6,dark,'selector')
        box(163.5,172,393.5,4,17,1,ivory,'selector')
        if not level:
            for i in range(14):
                for x in [-203,203]:box(x,150,38+i*15,1,205,6,dark)
    if name=='grille':
        box(0,62.5,3,300,125,6,dark)
        for x in [-141,141]:box(x,62.5,10,18,125,10,ivory)
        for y in [7,118]:box(0,y,10,264,14,10,ivory)
        for i in range(8):box(0,21+i*12,10,264,5,9,ivory)
    if name=='wing':
        box(0,h/2,6,w,h,12,ivory)
        for y in [5,h-5]:box(0,y,16,w,10,8,grey)
        if not level:
            for i in range(14):box(-91+i*14,h/2,15,6,h-20,6,grey)
    if name in ['duct','branch','pipe']:
        if name=='pipe':drum(0,11,500,11,980,steel)
        else:box(0,h/2,d/2,w-2,h-2,d-20,steel)
        for z in [5,d-5]:box(0,h/2,z,w,h,10,grey)
models=dict(furnace=(356,877,737),boiler=(500,850,620),thermostat=(150,100,32),strip=(1207,155,65),
    radiator=(700,460,120),cooler=(407,305,394),duct=(300,200,1000),branch=(150,100,1000),grille=(300,125,15),wing=(196.5,305,20),pipe=(22,22,1000))
if 'water' in sys.argv:
    models={'electric-tank':(560,1500,560),'gas-tank':(560,1620,560),'sump':(560,560,560),'pump-switch':(70,100,26)}
for model,dims in models.items():
    path=root/model
    path.mkdir(exist_ok=True)
    middle='middle' in sys.argv
    if middle and model not in ['radiator','electric-tank','gas-tank','sump']:continue
    files=json.loads((path/'files.json').read_text()) if middle else {}
    for level in range(3):
        if middle and level==2:continue
        bpy.ops.wm.read_factory_settings(use_empty=True)
        groups={}
        draw(model,*dims)
        if not level:keys=list(groups)
        if middle and not level:continue
        mat=bpy.data.materials.new('coat')
        mat.diffuse_color=(1,1,1,1)
        mat.roughness=.48
        costs={}
        for key in keys:
            bpy.ops.object.select_all(action='DESELECT')
            if key in groups:
                objects=groups[key]
                for o in objects:o.select_set(True)
                o=bpy.context.view_layer.objects.active=objects[0]
                if len(objects)>1:bpy.ops.object.join()
                o.data.materials.append(mat)
                o.data.calc_loop_triangles()
                n=len(o.data.loop_triangles)
            else:
                bpy.ops.object.empty_add()
                o=bpy.context.object
                n=0
            o.name=f'part__{key}__coat__l{level}'
            costs[key]=dict(triangles=n,colourDraws=int(n>0),shadowDraws=int(n>0))
        file=f'clean-l{level}.glb'
        bpy.ops.export_scene.gltf(filepath=str(path/file),export_format='GLB',export_yup=True)
        data=(path/file).read_bytes()
        files[file]=dict(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),textureBytes=0,parts=costs)
    (path/'files.json').write_text(json.dumps(files,indent=2)+'\n')
if '--' in sys.argv and 'middle' not in sys.argv:
    out=Path(sys.argv[-1])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for i,file in enumerate([Path('public/assets/campus-bench.glb'),Path('public/assets/things/furniture-interactions/switch.glb')]+[root/m/'clean-l0.glb' for m in models]):
        bpy.ops.object.select_all(action='DESELECT')
        bpy.ops.import_scene.gltf(filepath=str(file))
        for o in bpy.context.selected_objects:
            if not o.parent:
                o.location+=Vector(((i%4)*1.6,(i//4)*1.4,0))
    bpy.ops.export_scene.gltf(filepath=str(out/'lineup.glb'),export_format='GLB')
    (out/'rig.json').write_text(json.dumps(dict(out=str(out),file=str(out/'lineup.glb'),tint={})))
