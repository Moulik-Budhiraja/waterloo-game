"""blender -b -t 4 -P tools/things/storage-and-shelving-home/storage.py"""
import bpy, bmesh, math, hashlib, json, struct
from pathlib import Path
from mathutils import Matrix, Vector

family='storage-and-shelving-home'
root=Path('public/assets/things')/family
models={}
sides=(-1,1)
def start(key,w,h,d,g,c):
    global parts,bays,W,H,D,K
    K,W,H,D=key,w,h,d
    parts=[]; bays=[]
    models[key]=dict(size=[w,h,d],grams=g,cents=c,parts=parts,bays=bays,files={})
def part(name,x,y,z,w,h,d,mat='wood',shape='box',parent=None):
    assert min(w,h,d)>0
    key=name+'-'+str(len(parts))
    parts.append([key,[x,y,z],[w,h,d],mat,shape,parent])
    return key
def bay(board,x,y,w,h,d,g,n,leaf=None):
    bays.append([board,x,y,[w,h,d],g,n,leaf])
def shell(base,front=0,back=True):
    depth=D-front
    part('base',0,base-10,-front/2,W,20,depth)
    if base>20: part('plinth',0,(base-20)/2,0,W-40,base-20,D-80)
    for s in sides: part('side',s*(W/2-9),(H+base-20)/2,-front/2,18,H-base-20,depth)
    part('cap',0,H-10,-front/2,W,20,depth)
    if back: part('back',0,(H+base-20)/2,3-D/2,W-36,H-base-20,6)
for k,h,g,c in [('tall',2020,38000,12000),('short',1060,20000,7500),('low',600,18000,11000)]:
    low=k=='low'
    start(k,800,h,400 if low else 280,g,c)
    shell(40 if low else 60)
    for y in ([40,320] if low else range(60,h-60,320)):
        board=parts[0][0] if not bays else part('shelf',0,y-10,4,764,20,D-8)
        bay(board,0,y,760,240 if low else 300,360 if low else 250,5000 if low else 30000,12 if low else 24)
        if len(bays)>1 and y!=1020:
            for s in sides:
                for t in sides: part('pin',381*s,y-23,t*(D/2-42),2,6,6,'steel','x')
start('cube',765,765,390,13000,9000)
for s in sides:
    part('upright',363.5*s,382.5,-1,38,689,388)
    for y in (70,695): part('cam',s*363.5,y,195-1,12,12,2,'steel','z')
for y in (38,392,765):
    thick=19 if y==392 else 38
    b=part('board',0,y-thick/2,0,765 if thick==38 else 689,thick,390)
    if y!=765:
        part('divider',0,y+167.5,0,19,335,390)
        for s in sides: bay(b,177*s,y,335,335,370,10000,16)
for k,w,d in [('study',700,220),('display',600,250)]:
    start(k,w,25,d,2000,3000)
    bay(part('board',0,12.5,0,w,25,d),0,25,w,300,d,5000,12)

for k,w,h,g,c in [('console',1440,700,32000,24000),('bench',1200,380,19000,14000),('wall',2240,2000,86000,65000)]:
    start(k,w,h,400,g,c)
    compact=k=='bench'
    width=1200 if compact else 1440
    base=60 if compact else 80
    top=380 if compact else 700
    for s in sides:
        for t in sides: part('foot',s*(width/2-60),(base-20)/2,t*140,40,base-20,40)
    def core(bottom,cap,levels):
        for y in levels+[cap]: part('rail',0,y-10,0,width,20,400)
        for i,y in enumerate(levels):
            b=next(p[0] for p in parts if p[0].startswith('rail') and p[1][1]==y-10)
            height=(levels+[cap])[i+1]-20-y
            for x in [-width/2+15,0,width/2-15]:
                part('side',x,y+height/2,0,30 if x else 20,height,400)
            for s in sides:
                x=s*(290 if compact else 350)
                bay(b,s*(290 if compact else 350),y,560 if compact else 680,280 if compact else 260,340,8000 if y>700 else 12000,12 if y>700 else 16)
                # Back split around a circular cable grommet.
                span=width/2-40
                part('port',x,y+60,-177,42,42,6,'wood','ring')
                for dy,hh in [(19.5,39),((height+81)/2,height-81)]:
                    part('back',x,y+dy,-177,span,hh,6)
                for t in sides:
                    part('back',x+t*(span+42)/4,y+60,-177,(span-42)/2,42,6)
    core(base,top,[base] if compact else [base,380])
    if k=='wall':
        core(1680,2000,[1680])
        for s in sides:
            x=s*920
            for t in sides: part('tower',x+t*190,1000,0,20,2000,400)
            part('back',x,1000,-197,360,2000,6)
            for y in [60,440,820,1200,1580,2000]:
                b=part('deck',x,y-10,3,360,20,394)
                if y<2000: bay(b,x,y,360,340,340,8000,12)
for k,w,h,d,g,c in [('china',1200,1980,420,76000,80000),('narrow',800,1800,360,48000,50000)]:
    start(k,w,h,d,g,c)
    shell(80,20)
    boards={y:part('deck',0,y-10,-7,W-36,20,D-26) for y in (800,1020,1380)}
    for s in sides:
        for lo,hi,pull in [(0,800,650),(800,H,1100)]:
            span=W/2-4
            mid=(lo+hi)/2
            x=s*W/4
            z=D/2-9
            leaf=part('leaf',s*(W/2-21),mid,z,38,hi-lo-4,18)
            part('stile',s*21,mid,z-1,38,hi-lo-4,16,parent=leaf)
            for y in (lo+21,hi-21): part('rail',x,y,z,span-76,38,18,parent=leaf)
            part('insert',x,mid,z,span-76,hi-lo-80,4 if lo else 12,'glass' if lo else 'wood',parent=leaf)
            part('pull',s*21,pull,D/2-1,24,24,2,'steel','z',leaf)
            if not lo: bay(parts[0][0],s*160,80,300,640,280,10000,12,leaf)
            else:
                for y in (1020,1380): bay(boards[y],s*160,y,240,300,240,2000,1,leaf)
for k,d,g,c in [('shoe',270,1200,1800),('boot',360,1600,2400)]:
    start(k,580,170,d,g,c)
    for s in sides:
        for t in sides: part('leg',s*275,77,t*(D/2-15),12,154,12,'steel','y')
        part('runner',s*275,6,0,12,12,D-42,'steel','z')
        b=part('tie',0,159,s*(D/2-15),580,10,10,'steel','x')
    for x in range(-270,271,20): part('wire',x,167,0,6,6,D,'steel','z')
    if k=='boot': bay(b,0,170,330,310,330,3000,1)
    else:
        for s in sides: bay(b,135*s,170,260,150,260,3000,1)
start('tub',560,280,390,1400,1800)
bay(part('pan',0,7.5,0,514,15,344,'plastic'),0,15,500,240,330,12000,16)
for s in sides:
    part('end',s*253.5,140,0,7,250,344,'plastic','flare')
    part('wall',0,140,s*168.5,500,250,7,'plastic','flare')
    part('lip',s*270,272.5,0,20,15,390,'plastic')
    part('lip',0,272.5,s*185,520,15,20,'plastic')
for k,d,g,c in [('wire',360,8500,8000),('deep',460,10500,9500)]:
    start(k,920,940,d,g,c)
    for s in sides:
        for t in sides:
            x,z=447.5*s,t*(d/2-12.5)
            for lo,hi in [(0,47),(75,457),(485,867),(895,940)]:
                part('post',x,(lo+hi)/2,z,25,hi-lo,25,'steel','y')
            for y in (80,490,900): part('collar',x,y-19,z,25,28,25,'steel','y')
    for y in (80,490,900):
        for s in sides:
            b=part('tie',0,y-13,s*(d/2-12.5),870,16,12,'steel')
            part('brace',s*428,y-13,0,12,16,d-37,'steel')
        for x in range(-410,411,20): part('rod',x,y-2.5,0,5,5,d-20,'steel','z')
        bay(b,0,y,840,360,d-40,20000,16)

# Export Blender geometry in game axes. One indexed primitive per finish,
# retaining stable triangle ranges and part nodes for future separation.
def mesh(row,lod,soft):
    key,pos,size,mat,form,parent=row
    bm=bmesh.new()
    if form=='ring':
        for i in range(16):
            points=[]
            for j in (i,i+1):
                a=j*math.pi/8
                u,v=math.cos(a),math.sin(a)
                t=.5/max(abs(u),abs(v))
                points.extend([(u*20/42/math.cos(math.pi/16),v*20/42/math.cos(math.pi/16)),(t*u,t*v)])
            verts=[bm.verts.new((x,y,z)) for z in (-.5,.5) for x,y in points]
            for inds in [(0,2,3,1),(4,5,7,6),(0,4,6,2),(1,3,7,5)]:
                bm.faces.new([verts[i] for i in inds])
    elif form in ('x','y','z'):
        axis='xyz'.index(form)
        bmesh.ops.create_cone(bm,cap_ends=True,segments=4 if lod or key.startswith('rod') else 8,
                              radius1=.5,radius2=.5,depth=1)
        if soft and not lod and not key.startswith(('rod','post','wire')):
            bmesh.ops.bevel(bm,geom=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<.1],
                            offset=.09,segments=1,affect='EDGES')
        if axis!=2: bm.transform(Matrix.Rotation(math.pi/2,4,'YX'[axis]))
    else: bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:
        v.co=Vector([a*b for a,b in zip(v.co,size)])
        if form=='flare':
            factor=1+(v.co.y+125)/250*0.052
            for a in [0,2]: v.co[a]=(v.co[a]+pos[a])*factor-pos[a]
    if not lod and form=='box' and min(size)>=12 and mat!='steel':
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=5 if soft else 2,segments=1,affect='EDGES')
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    bm.normal_update()
    tris=[]
    for f in bm.faces:
        # A metre on the actual face remains one metre in the shared map.
        primary=max(range(3),key=lambda i:size[i]*(1-abs(f.normal[i])))
        u=Vector([float(i==primary) for i in range(3)])
        v=f.normal.cross(u).normalized()
        u=v.cross(f.normal).normalized()
        tris.append([(tuple(round((a.co[i]+pos[i])/1000,7) for i in range(3)),tuple(f.normal),
                      (a.co.dot(u)/1000,a.co.dot(v)/1000)) for a in f.verts])
    bm.free()
    return tris

def export(key,m,level,soft):
    payload=bytearray()
    nodes=[]; meshes=[]; views=[]; acc=[]; mats=[]; costs={}
    def buffer(values,fmt,kind,typ):
        while len(payload)%4: payload.append(0)
        start=len(payload)
        for v in values: payload.extend(struct.pack('<'+fmt,*v))
        views.append(dict(buffer=0,byteOffset=start,byteLength=len(payload)-start))
        acc.append(dict(bufferView=len(views)-1,componentType=typ,count=len(values),type=kind,
                        min=list(map(min,zip(*values))),max=list(map(max,zip(*values)))))
        return len(acc)-1
    groups={}
    for row in m['parts']:
        name,_,_,mat,form,_=row
        nodes.append(dict(name=f'part__{name}__{mat}__l{level}'))
        bucket=groups.setdefault(mat,([],len(nodes)-1))
        triangles=bucket[0]
        skip=(level and name.startswith(('pin','cam','collar','port'))) or (level==2 and name.startswith(('back','brace','pull','divider','stile')))
        if name.startswith(('rod','wire')) and level:
            skip=abs(row[1][0])% (200 if level==1 else 800)!=10
            if level==2: skip=row[1][0] not in (-10,0)
        if level==2 and name.startswith('post') and row[1][1] not in (23.5,917.5): skip=True
        if level==2 and name.startswith(('runner','insert')): skip=True
        start=len(triangles)
        if not skip: triangles.extend(mesh(row,level,soft))
        costs[name]=[start,len(triangles)-start,int(start==0 and len(triangles)>0)]
    for mat,(tris,node) in groups.items():
        if not tris: continue
        verts={}; indices=[]
        for tri in tris:
            for v in tri: indices.append((verts.setdefault(v,len(verts)),))
        positions,normals,uv=zip(*verts)
        prim=dict(attributes=dict(POSITION=buffer(positions,'3f','VEC3',5126),NORMAL=buffer(normals,'3f','VEC3',5126),TEXCOORD_0=buffer(uv,'2f','VEC2',5126)),
                  indices=buffer(indices,'H','SCALAR',5123),material=len(mats))
        mats.append(dict(name=mat))
        nodes[node]['mesh']=len(meshes)
        meshes.append(dict(primitives=[prim]))
    while len(payload)%4: payload.append(0)
    doc=dict(asset=dict(version='2.0',generator='Blender '+bpy.app.version_string),scene=0,
             scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,materials=mats,
             accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(payload))])
    raw=json.dumps(doc,separators=(',',':')).encode()
    raw+=b' '*(-len(raw)%4)
    glb=struct.pack('<4sIIII',b'glTF',2,28+len(raw)+len(payload),len(raw),0x4e4f534a)+raw+struct.pack('<II',len(payload),0x004e4942)+payload
    file=('soft' if soft else 'square')+f'-l{level}.glb'
    (root/key/file).write_bytes(glb)
    m['files'][file]=[hashlib.sha256(glb).hexdigest(),len(glb),costs]
    print(key,file,sum(v[1] for v in costs.values()))
for key,m in models.items():
    (root/key).mkdir(parents=True,exist_ok=True)
    for soft in (False,True):
        for level in range(3): export(key,m,level,soft)
(root/'catalogue.json').write_text(json.dumps(models,separators=(',',':')))
