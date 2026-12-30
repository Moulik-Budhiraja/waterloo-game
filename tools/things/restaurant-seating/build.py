"""blender -b -t 4 --factory-startup --python-exit-code 1 -P tools/things/restaurant-seating/build.py"""
import bpy, json, math, hashlib, struct, shutil
from pathlib import Path
from mathutils import Vector
from math import pi, sin, cos
here=Path(__file__).resolve().parent
root=here.parents[2]
out=root/'public/assets/things/restaurant-seating'
recipe=json.loads((here/'recipe.json').read_text())
records={}
# Author in millimetres in game axes. Retain primitive bounds for the contract.
def solid(part, rings):
    n=len(rings[0])
    vs,fs=groups.setdefault(part,([],[]))
    j=len(vs)
    pts=sum(rings,[])
    vs.extend((x*.001,-z*.001,y*.001) for x,y,z in pts)
    fs.append(tuple(range(j+n-1,j-1,-1)))
    for r in range(len(rings)-1):
        for i in range(n):
            a,b=j+i,j+(i+1)%n
            fs.append((a,b,b+n,a+n))
        j+=n
    fs.append(tuple(range(j,j+n)))
    if level==0:
        axes=list(zip(*pts))
        boxes.setdefault(part,[]).append([*[round((max(v)+min(v))/2000,7) for v in axes],*[round((max(v)-min(v))/1000,7) for v in axes]])
def box(part,x,y,z,w,h,d,r=0,cut=0,shift=0):
    bevel=min(3,h*.22,w*.2,d*.2) if level==0 else 0
    steps=4 if r and level==0 else 1 if r and level==1 else 0
    def ring(t,b):
        a,c=w/2-b,d/2-b
        v=z+shift*t/h
        if not steps:return [(x+i*a,y+t,v+k*c) for i,k in [(1,-1),(-1,-1),(-1,1),(1,1)]]
        q=max(.01,r-b)
        return [(x+i*(a-q)+q*cos(u),y+t,v+k*(c-q)-q*sin(u)) for j,(i,k) in enumerate([(1,-1),(-1,-1),(-1,1),(1,1)]) for s in range(steps+1) for u in [(j+s/steps)*pi/2]]
    solid(part,[ring(t,b) for t,b in ([(-h/2,bevel),(-h/2+bevel,0),(h/2-bevel,0),(h/2,bevel)] if bevel else [(-h/2,0),(h/2,0)])])
def tube(part,a,b,r,n=12):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    u=axis.cross(Vector((0,0,1)) if abs(axis.z)<.9 else Vector((1,0,0))).normalized()
    v=axis.cross(u)
    n=n if not level else 8 if level==1 else 4
    solid(part,[[tuple(p+r*(u*cos(i*2*pi/n)+v*sin(i*2*pi/n))) for i in range(n)] for p in (a,b)])
def post(p,x,z,y,t,r,n=16):tube(p,(x,y,z),(x,t,z),r,n)
def table():
    top=h-40
    if name=='round':
        post('wood',0,0,top,h,w/2,64)
        post('frame',0,0,25,top,60)
        post('trim',0,0,0,25,350,32)
    elif name=='extension':
        box('wood',0,h-20,0,w,40,d,25)
        for x in [-500,500]:
            box('frame',x,top-160,-240,40,320,40)
            box('frame',x,top-20,-65,40,40,390)
            tube('trim',(x,top-285,-230),(x,top-20,96),15)
    else:
        if name.startswith('patio'):
            for j in range(8):box('wood',0,h-20,(j-3.5)*101,w,40,93,8)
            for x in [-w*.29,w*.29]:box('frame',x,top-12,0,40,24,742)
            box('frame',0,top-12,0,w*.64,24,100)
            top-=24
        else:box('wood',0,h-20,0,w,40,d,25)
        if name=='accessible':
            for x in [-650,650]:
                for z in [-350,350]:
                    box('frame',x,top/2,z,50,top,50,6)
                    box('trim',x,top-9,z,72,18,72)
        elif name=='shared':
            for x in [-700,700]:
                box('frame',x,top/2,0,70,top,425,8)
                for y in [21,top-21]:box('trim',x,y,0,70,42,520,6)
        else:
            for x in ([0] if w==800 else [-350,350]):
                box('frame',x,12.5,0,450,25,450,22)
                post('frame',x,0,25,top,45,24)
                post('trim',x,0,25,44,58)
                box('trim',x,top-10,0,272,20,272,15)
                if not level:
                    for i in [-1,1]:
                        for j in [-1,1]:post('trim',x+i*102,j*102,top-25,top-20,7,6)
def chair():
    bench=name=='bench'
    stack=name=='stacker'
    patio=name=='patio-chair'
    stool=name in ('tall','counter')
    if bench:
        box('frame',0,185,0,w-40,370,570,22)
        box('trim',0,349,0,w,42,d,20)
        box('pad',0,415,52,w,90,536,24)
        box('wood',0,760,-302,w,780,36,12)
        box('pad',0,805,-243,w,690,86,24)
        if not level:
            for y in [487,1126]:tube('trim',(-683,y,-199),(683,y,-199),2)
            for x in range(-600,601,200):
                for y in (677,914):tube('trim',(x,y,-201),(x,y,-194),11)
        return
    a=w/2-12.5
    front=d/2
    z=front-46
    for i in [-1,1]:
        x=a*i
        for j in [-1,1]:
            f=j*(front-13)
            tube('frame',(x,3,f),(x if stack else x*.87,seat-17,z*j),12.5)
            post('trim',x,f,0,7,12.5,8)
        tube('frame',(x if stack else x*.87,seat-18,-z),(x,h-13,-224 if stack else -front+13),12.5)
        if stack:
            # Connect the recessed pan and back within this frame's own
            # cross sections. Leave clearance for the next set of legs.
            box('frame',i*194,seat-18,-201,15,18,55)
            for v in [-224,224]:box('frame',i*204,seat-18,v,27,18,20)
            box('frame',i*204,h-65,-224,27,20,20)
            for j in [-1,1]:
                box('trim',i*156,seat-60,j*105,32,50,35,4)
        else:box('frame',x*.82,seat-48,0,25,30,d-64)
    if stool:tube('trim',(-a,seat-452.5,190),(a,seat-452.5,190),12.5)
    if patio:
        for k in range(-2,3):
            box('wood',k*93.6,seat-17,23,85.6,34,454,6)
            box('pad',k*93.6,h-131,-216,85.6,262,32,7)
        for v in [-158,162]:box('frame',0,seat-44,v,w-30,20,33)
    else:
        box('pad',0,seat-17.5,(front-200)/2,w-52 if stack else w,35,front+200,24)
        box('wood',0,h-92,-215 if stool else -220,408 if stack else w-24,184,30 if stool else 40,16)
        if not level and not stack:
            for i in [-1,1]:tube('trim',(i*(a-20),h-70,-229 if stool else -242),(i*(a-20),h-70,-225 if stool else -238),6)
def setting():
    if name in ('plate','saucer','tumbler','coaster'):
        n=[24,10,6][level]
        path=([(w*.43,0),(w/2,h),(w/2-3,h),(w*.43-3,5)] if name=='tumbler' else
              [(w*.34,0),(w/2,h-3),(w/2,h),(w*.34,4)] if name!='coaster' else [(w/2,0),(w/2,h)])
        solid('pad',[[(r*cos(i*2*pi/n),y,-r*sin(i*2*pi/n)) for i in range(n)] for r,y in path])
    elif name in ('fork','knife','spoon'):
        box('trim',0,6,-30,14,12,135,6 if not level else 0)
        if name=='fork':
            box('trim',0,6,49,28,5,25)
            for x in (-12,-4,4,12):box('trim',x,6,79,4,4,37)
        else:box('trim',0,6,67.5,28,8,60,13)
    else:box('pad',0,h/2,0,w,h,d)
def emit():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    counts={}
    # Keep logical nodes at every level. Aggregate reduced shells by finish;
    # only L0 is eligible until close and flight image tests certify them.
    keys=sorted(groups)
    buckets={k:([],[]) for k in keys}
    for i,key in enumerate(keys):
        vs,fs=groups[key]
        dst=key if not level else keys[i%(3-level)]
        v,f=buckets[dst]
        offset=len(v)
        v.extend(vs)
        f.extend(tuple(j+offset for j in face) for face in fs)
    for key,(vs,fs) in buckets.items():
        mesh=None
        if vs:
            mesh=bpy.data.meshes.new(key)
            mesh.from_pydata(vs,[],fs)
            mesh.update()
            mat=bpy.data.materials.new(key)
            mat.roughness=.24 if name in ('saucer','plate') else .32 if key=='pad' else .48
            mat.metallic=.65 if key=='trim' else .03
            if name=='tumbler':
                mat.diffuse_color=(.74,.9,.98,.38)
                mat.surface_render_method='BLENDED'
            mesh.materials.append(mat)
            uv=mesh.uv_layers.new()
            for poly in mesh.polygons:
                ax=max(range(3),key=lambda i:abs(poly.normal[i]))
                u,v=[i for i in range(3) if i!=ax]
                for idx in poly.loop_indices:
                    pt=mesh.vertices[mesh.loops[idx].vertex_index].co
                    scale=2 if key=='wood' or name=='tumbler' else 4
                    uv.data[idx].uv=(scale*pt[u],scale*pt[v])
        obj=bpy.data.objects.new(f'part__{key}__{key}__l{level}',mesh)
        bpy.context.scene.collection.objects.link(obj)
        counts[key]=dict(triangles=sum(len(f)-2 for f in fs),colourDraws=int(bool(vs)),shadowDraws=int(key==keys[0] and level<2))
    folder=out/name
    folder.mkdir(parents=True,exist_ok=True)
    file=folder/('stock' if small else 'quick')
    path=Path(str(file)+f'-l{level}.glb')
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
    data=path.read_bytes()
    if not small:
        for finish in list(recipe['finishes'])[1:]:
            shutil.copyfile(path,folder/f'{finish}-l{level}.glb')
    return dict(sha256=hashlib.sha256(data).hexdigest(),bytes=len(data),textureBytes=0,parts=counts)
for name,params in (recipe['models']|recipe['settings']).items():
    small=name in recipe['settings']
    w,h,d,grams,cents,seat=(params+[0])[:6]
    boxes={}
    files=[]
    for level in range(3):
        groups={}
        if small:setting()
        elif seat:chair()
        else:table()
        files.append(emit())
    records[name]=dict(boxes=boxes,files=files)
(root/'src/things/restaurant-seating/generated.ts').write_text('// Generated by build.py\nexport const recipe='+json.dumps(recipe,indent=2)+'\nexport const exportsByModel='+json.dumps(records,separators=(',',':'))+'\n')
