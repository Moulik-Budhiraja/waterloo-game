"""blender -b -t 3 -P tools/things/tables-and-chairs-home/build.py"""
import bpy, bmesh, json, hashlib, math
from pathlib import Path
from mathutils import Vector
root=Path('public/assets/things/tables-and-chairs-home')
bpy.ops.wm.read_factory_settings(use_empty=True)
colours={'wood':('996d45',.57),'metals':('c1c5c8',.33),'plastics':('536477',.41),'fabric':('556474',.89),'glass':('c2d8db',.11),'band':('b9956f',.54)}
mats={}
for name,(rgb,r) in colours.items():
    m=mats[name]=bpy.data.materials.new(name)
    m.diffuse_color=[((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(rgb)]+[.18 if name=='glass' else 1]
    m.roughness=r
    m.metallic=float(name=='metals')
    if name=='glass':m.surface_render_method='BLENDED'
models=[]
def add(name,w,d,h,g,c,load=0):
    models.append((name,w,d,h,g,c,load))
for i,(w,d) in enumerate([(800,800),(1000,1000),(1200,800),(1800,800)]):
    for mat,weights,c in [('wood',[16,23,26,38],32000),('laminate',[12,17,19,27],14000),('glass',[20,29,28,42],36000)]:
        g=weights[i]*1000
        add(f'{mat}-{w}',w,d,750,g,c,12000)
        if w>=1200:add(f'{mat}-study-{w}',w,1060,750,g+8000,c,17000)
        if mat!='glass':add(f'{mat}-low-{w}',w,d,320,g,c,12000)
add('folding',800,800,750,8000,6500,4000)
for name,g,c in [('ladder',6000,8000),('spindle',5500,9000),('padded',7000,12000),('shell',4500,5000)]:
    add(name,550,560,850,g,c)
add('stool',430,450,950,6500,9000)
add('glass-round',750,750,450,12500,12000,10000)
add('wood-round',889,889,482.6,18000,18000,15000)
for mat in ['wood','laminate']:
    wood=mat=='wood'
    add(mat+'-coffee',1050,550,420,16000 if wood else 9000,16000 if wood else 7000,15000)
    add(mat+'-end',550,550,450,8000 if wood else 3200,8500 if wood else 2500,10000)
    add(mat+'-console',1400,390,650,24000 if wood else 15000,26000 if wood else 13000,20000)
add('wood-wide',3200,800,750,66000,32000,12000)
add('wood-access',1650,1060,800,41000,32000,17000)
add('wood-twin',1200,800,750,26000,32000,12000)
def mm(a):return [v/1000 for v in a]
def part(key,slot,x,y,z,w,h,d,style='',bevel=0):
    bm=bmesh.new()
    if style=='ring':
        n=[48,24,12][level]
        loops=[[bm.verts.new(((w/2-r)*math.cos(i*math.tau/n),(w/2-r)*math.sin(i*math.tau/n),t)) for i in range(n)] for r,t in [(0,-h/2),(0,h/2),(20,h/2),(20,-h/2)]]
        for a,b in zip(loops,loops[1:]+loops[:1]):
            for i in range(n):bm.faces.new([a[i-1],a[i],b[i],b[i-1]])
    elif style=='round':
        bmesh.ops.create_cone(bm,cap_ends=True,segments=([48,24,12] if w>100 else [12,6,4])[level],radius1=w/2,radius2=w/2,depth=h)
    else:
        bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts:
            k=.64 if style=='taper' and v.co.z<0 else 1
            v.co.x*=w*k;v.co.y*=d*k;v.co.z*=h
    if bevel and not level:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,segments=1,affect='EDGES')
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    volume=abs(bm.calc_volume())
    for v in bm.verts:v.co=(v.co+Vector((x,-z,y)))/1000
    mesh=bpy.data.meshes.new(key)
    bm.to_mesh(mesh);bm.free()
    mesh.materials.append(mats[slot])
    ob=bpy.data.objects.new(f'part__{key}__{slot}__l{level}',mesh)
    bpy.context.collection.objects.link(ob)
    mesh.calc_loop_triangles()
    costs[key]=dict(triangles=len(mesh.loop_triangles),colourDraws=int(('glass' if slot=='glass' else 'opaque') not in seen),shadowDraws=int(('glass' if slot=='glass' else 'opaque') not in seen))
    seen.add('glass' if slot=='glass' else 'opaque')
    if level==0:
        volumes[key]=volume
        parts.append(dict(id=key,parent=None,slots=[slot],pivot=mm([x,y,z]),anchor='free',status='solid',intact=key,replacement=None,
            shapes=[dict(id=key,type='box',center=mm([x,y,z]),size=mm([w,h,d]),rotation=[0,0,0,1])]))
def geometry():
    stool=name=='stool'
    glass=name.startswith('glass')
    fold=name=='folding'
    circular=name.endswith('round')
    panel=name.startswith('laminate') or fold
    metal=glass or fold or stool or name=='shell'
    frame='metals' if metal else 'wood'
    top='plastics' if panel else 'wood'
    if not load:
        y=630 if stool else 461
        t=35 if name=='padded' else 12 if name=='shell' else 28
        pan='fabric' if name=='padded' else 'plastics' if name=='shell' else 'wood'
        part('top',pan,0,y-t/2,0,w-50,t,360 if stool else 420,bevel=3)
        back=180 if stool else 210
        for i,k in enumerate([-1,1]):
            part('upright-'+str(i),frame,k*(w/2-20),(h+y-50)/2,-back-20,40,h-y+50,40,bevel=3)
            part('side-'+str(i),frame,k*(w/2-25),y-t-19,0,50,38,d-50,bevel=2)
        if name=='spindle':
            for i in range(5):part('spindle-'+str(i),frame,(i-2)*85,(y+h-40)/2,-back-9,18,h-y-40,18,'round')
        if name in ['shell','padded']:
            part('back',pan,0,h-125,-back-t/2,w-80,250,t,bevel=3)
            if name=='shell':
                for i,k in enumerate([-1,1]):part('bend-'+str(i),pan,k*180,518,-216,55,180,12,bevel=2)
        else:
            for i in range(1 if name=='spindle' else 3):
                part('slat-'+str(i),frame,0,h-22.5-i*(85 if not stool else 60),-back-12,w-80,45,24,bevel=3)
        if stool:part('rail',frame,0,177.5,195,390,25,25,bevel=2)
        under=y-t
    else:
        under=h-30
        if glass:
            part('top','glass',0,h-4,0,w-40,8,d-40,'round' if circular else '')
            if circular:part('ring',frame,0,h-15,0,w,30,d,'ring')
            for i,k in enumerate([-1,1]):
                if not circular:
                    part('rim-x-'+str(i),frame,0,h-15,k*(d/2-10),w,30,20,bevel=2)
                    part('rim-z-'+str(i),frame,k*(w/2-10),h-15,0,20,30,d-40,bevel=2)
                for j,l in enumerate([-1,1]):
                    part(f'pad-{i}-{j}','plastics',k*(245 if circular else w/2-22),h-11,l*(245 if circular else d/2-22),24,6,24,'round')
        else:
            part('top',top,0,h-15,0,w-4 if panel else w,30,d-4 if panel else d,'round' if circular else '',3)
            if panel:
                for i,k in enumerate([-1,1]):
                    part('band-x-'+str(i),'band',0,h-15,k*(d/2-1),w,30,2)
                    part('band-z-'+str(i),'band',k*(w/2-1),h-15,0,2,30,d-4)
    if name=='wood-twin':
        for i,k in enumerate([-1,1]):
            part('post-'+str(i),frame,k*w/4,under/2,0,90,under,90,bevel=3)
            part('foot-'+str(i),frame,k*w/4,20,0,110,40,360,bevel=3)
        return
    if name=='wood-wide':
        for i,k in enumerate([-1,1]):part('middle-'+str(i),frame,k*650,under/2,0,50,under,50,'taper')
    for i,(k,l) in enumerate([(-1,-1),(1,-1),(1,1),(-1,1)]):
        x=k*((w/2-14)/math.sqrt(2) if circular else w/2-(30 if fold else 50 if load else 25))
        z=l*(abs(x) if circular else d/2-(30 if fold else 50 if load else 25))
        a=24 if fold else 50
        u=705 if fold else under
        part('leg-'+str(i),frame,x,u/2,z,a,u,a,'round' if fold else 'taper',0 if fold else 2)
        if fold:
            part('hinge-'+str(i),frame,x,705,z,30,24,30,bevel=3)
            part('link-'+str(i),frame,x-l*30 if k==l else x,702,z+k*30 if k!=l else z,60 if k==l else 12,10,12 if k==l else 60)
            part('shoe-'+str(i),'plastics',x,9,z,24,18,24,'round',2)
        if era=='early' and not fold:
            part('collar-'+str(i),frame,x-k*5,u-17,z-l*5,60,25,60,'round')
        elif era=='recent' and not fold:
            part('bolt-'+str(i),'metals',x,u-15,z+l*(a/2-2),10,10,3)
    if not fold:
        for i,k in enumerate([-1,1]):
            depth=abs(z)*2
            height=55 if era=='middle' else 25
            part('brace-'+str(i),frame,k*abs(x),under-height/2,0,25,height,depth,bevel=2)
            if era=='middle':part('edge-'+str(i),'band',k*(abs(x)+13.5),under-45,0,2,2,depth)
    else:part('bar',frame,0,710,390,160,16,12,bevel=2)
index=[]
for name,w,d,h,g,c,load in models:
    for era in ['early','middle','recent']:
        model=name+'-'+era
        folder=root/model;folder.mkdir(exist_ok=True)
        parts=[];volumes={};files={}
        for level in range(3):
            for ob in list(bpy.data.objects):bpy.data.objects.remove(ob,do_unlink=True)
            costs={};seen=set()
            geometry()
            file=folder/f'home-l{level}.glb'
            bpy.ops.export_scene.gltf(filepath=str(file.resolve()),export_format='GLB',export_yup=True,export_cameras=False,export_lights=False)
            data=file.read_bytes()
            files[file.name]=dict(sha256=hashlib.sha256(data).hexdigest(),bytes=len(data),textureBytes=0,parts=costs)
        total=sum(volumes.values())-volumes['top']
        main=round((math.pi*(w-40)**2/4 if name.endswith('round') else (w-40)*(d-40))*.02) if name.startswith('glass') else round(g*.4)
        exact={k:(g-main)*v/total for k,v in volumes.items() if k!='top'}
        shares={k:int(v) for k,v in exact.items()}
        for k in sorted(shares,key=lambda k:(shares[k]-exact[k],k))[:g-main-sum(shares.values())]:shares[k]+=1
        shares['top']=main
        for k in shares:
            if not shares[k]:
                shares[max(shares,key=shares.get)]-=1;shares[k]=1
        for p in parts:p['mass']=shares[p['id']]/1000
        row=dict(name=name,era=era,model=model,size=[w,h,d],grams=g,cents=c,load=load)
        index.append(row)
        (folder/'parts.json').write_text(json.dumps(dict(parts=parts,files=files),separators=(',',':')))
Path('src/things/tables-and-chairs-home/models.json').write_text(json.dumps(index,indent=1)+'\n')
exec(Path('tools/things/tables-and-chairs-home/finish.py').read_text(),{})
