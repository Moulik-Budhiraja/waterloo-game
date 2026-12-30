"""blender -b -t 2 -P tools/things/bar-counters-and-taps/build.py"""
import bpy,bmesh,math,json,struct,hashlib
from mathutils import Matrix,Vector
from pathlib import Path
from collections import defaultdict
bpy.ops.wm.read_factory_settings(use_empty=True)
item='bar-counters-and-taps'
root=Path('public/assets/things')/item
sha=lambda b:hashlib.sha256(b).hexdigest()
parts=defaultdict(list)
wood='503225'; top='744323'; brass='b59446'; steel='9dabb0'; dark='252427'; copper='b0753b'
def shape(part,c,size,color,kind=7,n=0,axis='Y',r2=None,bevel=0):
    m=bmesh.new()
    if n:
        r,h=size
        bmesh.ops.create_cone(m,cap_ends=True,cap_tris=False,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h)
        m.transform(Matrix.Rotation(math.pi/2,4,'Y') if axis=='X' else Matrix.Rotation(-math.pi/2,4,'X') if axis=='Y' else Matrix.Identity(4))
    else:
        bmesh.ops.create_cube(m,size=1)
        m.transform(Matrix.Diagonal((*size,1)))
    if bevel:bmesh.ops.bevel(m,geom=list(m.edges),offset=bevel,segments=1,affect='EDGES')
    m.transform(Matrix.Translation(c))
    bmesh.ops.triangulate(m,faces=list(m.faces))
    m.normal_update()
    parts[part].append((m,color,kind))
def rod(p,x,y,z,r,h,c=brass,a='Y',n=12,r2=None,k=14):
    shape(p,(x,y,z),(r,h),c,k,n,a,r2)
def box(p,x,y,z,w,h,d,c=wood,k=7,b=0):
    shape(p,(x,y,z),(w,h,d),c,k,bevel=b)
def export(name,grams,cents,profiles):
    # Serialize Blender triangles directly, preserving hard normals, metric UVs
    # and the room shader surface code in the second UV set.
    folder=root/name
    folder.mkdir(parents=True,exist_ok=True)
    buf=bytearray();views=[];acc=[];meshes=[];nodes=[];rows=[];cost={};vol={}
    def attr(a,t):
        start=len(buf)
        for v in a:buf.extend(struct.pack('<'+'f'*len(v),*v))
        views.append(dict(buffer=0,byteOffset=start,byteLength=len(buf)-start))
        acc.append(dict(bufferView=len(views)-1,componentType=5126,count=len(a),type=t,min=list(map(min,zip(*a))),max=list(map(max,zip(*a)))))
        return len(acc)-1
    allpos=[]
    for p,group in parts.items():
        pos=[];norm=[];colors=[];uv=[];code=[];shapes=[];vol[p]=0
        for m,color,kind in group:
            vol[p]+=abs(m.calc_volume())
            rgb=[((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(color)]
            lo,hi=[Vector(f(a) for a in zip(*(v.co for v in m.verts))) for f in (min,max)]
            shapes.append(dict(type='box',id='piece-'+str(len(shapes)),center=list((lo+hi)/2),size=list(hi-lo),rotation=[0,0,0,1]))
            for face in m.faces:
                n=face.normal
                i=max(range(3),key=lambda i:abs(n[i]))
                for v in face.verts:
                    pos.append(tuple(v.co));norm.append(tuple(n));colors.append(rgb)
                    uv.append(tuple(v.co[j] for j in range(3) if j!=i))
                    code.append((kind,0))
            m.free()
        allpos+=pos
        props={k:attr(a,t) for k,a,t in [('POSITION',pos,'VEC3'),('NORMAL',norm,'VEC3'),('COLOR_0',colors,'VEC3'),('TEXCOORD_0',uv,'VEC2'),('TEXCOORD_1',code,'VEC2')]}
        nodes.append(dict(mesh=len(meshes),name='part__'+p+'__finish__l0'))
        meshes.append(dict(primitives=[dict(attributes=props,material=0)]))
        cost[p]=dict(triangles=len(pos)//3,colourDraws=1,shadowDraws=1)
        rows.append(dict(id=p,parent=rows[0]['id'] if rows else None,slots=['finish'],pivot=[0,0,0],mass=0,anchor='bolted',status='solid',shapes=shapes,intact=p,replacement=None))
    size=[max(a)-min(a) for a in zip(*allpos)]
    files={}
    for level in range(3):
        for node in nodes:node['name']=node['name'][:-1]+str(level)
        gltf=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,materials=[dict(name='finish',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.55))],buffers=[dict(byteLength=len(buf))],bufferViews=views,accessors=acc)
        raw=json.dumps(gltf,separators=(',',':')).encode()
        raw+=b' '*(-len(raw)%4)
        data=struct.pack('<4sIII4s',b'glTF',2,28+len(raw)+len(buf),len(raw),b'JSON')+raw+struct.pack('<I4s',len(buf),b'BIN\0')+buf
        file='house-l%d.glb'%level
        (folder/file).write_bytes(data)
        files[file]=dict(bytes=len(data),sha256=sha(data),textureBytes=0,parts=cost)
    weight={p:v*grams/sum(vol.values()) for p,v in vol.items()}
    mass={p:int(w) for p,w in weight.items()}
    for p in sorted(weight,key=lambda p:(mass[p]-weight[p],p))[:grams-sum(mass.values())]:mass[p]+=1
    assert min(mass.values())>0
    roles=[dict(id=p,grams=mass[p],component=p,profile=profiles.get(p,'wood'),breakable=True,removable=True,children=[]) for p in parts]
    model=dict(item=item,version=1,model=name,reference='court-bench',origin='floor',seed=421,budget='body',
        inputs=[dict(path='tools/things/'+item+'/build.py',sha256=sha(Path(__file__).read_bytes()))],
        sources=[dict(date='2026-12-25',url='https://www.glastender.com/products/ibb-24/',dimensions=[.6096,.9398,.6096])],
        variants=[dict(id='house',tint={},outputs=list(files))],levels=[dict(bounds=size,maxInstances=24,eligible=i==0) for i in range(3)],
        parts=rows,slots=[dict(id='finish')],sockets=[],clips=[],joints=[],files=files,roles=roles,grams=grams,cents=cents)
    (folder/'manifest.json').write_text(json.dumps(model,separators=(',',':')))
    print(name,sum(c['triangles'] for c in cost.values()))
    parts.clear()

for molly in [False,True]:
    h=.9805 if molly else 1.055
    d=.813 if molly else .80
    w=9.307 if molly else 1.5
    t=.091 if molly else .045
    for cut in ([True] if molly else [False,True]):
        x=-.303 if molly else 0
        box('base',0,.05,-.5,w-.038,.10,.56,dark,14)
        box('base',0,(h-t+.1)/2,-.218,w-.038,h-t-.1,.036)
        box('base',0,(h-t+.1)/2,-.764,w-.038,h-t-.1,.032)
        for s in [-1,1]:
            box('base',s*(w/2-.037),h/2-t/2,-.5,.036,h-t,.6)
        def slab(l,r,a,b):box('surface',(l+r)/2,h-t/2,(a+b)/2,r-l,t,b-a,top,7,.004)
        if cut:
            slab(-w/2,x-.3048,-d,-.055);slab(x+.3048,w/2,-d,-.055)
            slab(x-.3048,x+.3048,.6096-d,-.055)
        else:slab(-w/2,w/2,-d,-.055)
        box('surface',0,h-.0275,-.0275,w,.055,.055,'915932',7,.004)
        box('rail',0,h-.059,-.031,w,.008,.036,brass,14)
        rod('rail',0,.205,-.045,.0254,w,brass,'X',16)
        rod('rail',0,.229,-.045,.002,w-.02,'d4b974','X',6)
        divisions=17 if molly else 3
        for i in range(divisions):
            u=-4.367+i*.548 if molly else (i-1)*.7
            box('trim',u,(h-t+.065)/2,-.184,.070,h-t-.065,.032,copper,14)
            rod('trim',u,.205,-.117,.015,.144,dark,'Z',8)
            rod('trim',u,.205,-.159,.032,.018,brass,'Z',10)
        export('molly' if molly else 'cutout' if cut else 'bay',72000*(6 if molly else 1),145000*(6 if molly else 1),{'rail':'metal','trim':'metal'})
    seat=.706 if molly else .75
    rod('base',0,.02,0,.23,.04,dark,n=24,r2=.207)
    rod('base',0,.044,0,.117,.008,brass,n=20)
    rod('base',0,seat/2-.021,0,.045,seat-.132,steel,n=16)
    rod('base',0,seat-.105,0,.135,.03,dark,n=20)
    y=seat-.47
    for j in range(24):
        a=math.tau*j/24
        shape('ring',(.17*math.cos(a),y,.17*math.sin(a)),(.01,.045),brass,14,8,'Z')
        parts['ring'][-1][0].transform(Matrix.Translation((.17*math.cos(a),y,.17*math.sin(a))) @ Matrix.Rotation(-a,4,'Y') @ Matrix.Translation((-.17*math.cos(a),-y,-.17*math.sin(a))))
    for axis in ['X','Z']:rod('ring',0,y,0,.009,.34,brass,axis,8)
    rad=.226 if molly else .22
    rod('pad',0,seat-.05,0,rad,.08,'6a2021',n=28,k=22)
    rod('pad',0,seat-.005,0,rad,.01,'883334',n=28,r2=rad-.016,k=22)
    rod('ring',0,seat-.079,0,rad+.001,.008,brass,n=28)
    export('high-seat' if molly else 'stool',11000,22000,dict(base='steel',ring='metal',pad='upholstery'))
    width=1.483 if molly else 1.50
    for rack in [False,True]:
        box('case',0,.38,-.14,width,.76,.28)
        box('case',0,1.615,-.268,width,1.71,.024,'291918')
        for s in [-1,1]:
            box('case',s*(width/2-.016),1.615,-.14,.032,1.71,.28)
            box('case',s*.358,.394,.003,.66,.61,.008,top)
            box('case',s*.358,.394,.009,.59,.54,.006,wood)
        for j in range(4):
            y=(.813+j*.411 if molly else .84+j*.41)
            def board(a,b):box('shelf',(a+b)/2,y-.0125,-.14,b-a,.025,.28,steel if rack and j==2 else top,14 if rack and j==2 else 7)
            if rack and j==2:
                a=-width/2
                for i in range(8):
                    x=(i-3.5)*.168
                    board(a,x-.009);a=x+.009
                board(a,width/2)
                box('shelf',0,y+.006,-.192,width,.012,.012,steel,14)
            else:board(-width/2,width/2)
            box('shelf',0,y+.006,-.008,width,.012,.016,brass,14)
            light=(2.296 if molly else 2.43) if j==3 else y+.375
            box('strip',0,light,-.035,1.32,.015,.027,'ffcb75',8)
        box('case',0,2.45,-.14,width,.04,.28)
        export(('pub-' if molly else '')+('rack' if rack else 'cabinet'),62000,160000,dict(strip='metal',shelf='steel' if rack else 'wood'))
for n in range(1,8):
    house=n==7
    count=5 if house else n
    pitch=.223 if house else .16
    length=(count-1)*pitch+.16
    rod('mast',0,.008,-.46,.084,.016,brass,n=20)
    rod('mast',0,.154,-.46,.045,.28,brass,n=20)
    for y in [.028,.246]:rod('mast',0,y,-.46,.054,.016,dark,n=20)
    rod('header',0,.305,-.46,.0425,length,brass,'X',20)
    for s in [-1,1]:rod('header',s*(length/2-.007),.305,-.46,.048,.014,'efd18a','X',20)
    w=1.12 if house else 1.04
    box('tray',0,.001,-.63,w,.002,.26,steel,14)
    for j in range(28):
        box('tray',(j-13.5)*(w-.05)/28,.0022,-.63,.015,.0004,.211,dark,14)
    for j in range(count):
        x=(j-(count-1)/2)*pitch
        rod('header',x,.305,-.55,.019,.18,steel,'Z')
        rod('header',x,.305,-.58,.026,.043,brass,'Z')
        rod('header',x,.273,-.64,.012,.066,steel)
        rod('header',x,.241,-.64,.009,.003,dark)
    export('pub-tower' if house else 'tower-'+str(n),12000+600*count,110000+9000*count,dict(mast='steel',header='metal',tray='steel'))
rod('lever',0,.05,0,.008,.10,steel)
rod('lever',0,.095,0,.022,.09,'1e4932',n=16)
for y in [.054,.136]:rod('lever',0,y,0,.0225,.008,brass,n=16)
for z in [-.022,.022]:
    rod('lever',0,.096,z,.015,.004,'d3ad61','Z',6)
    rod('lever',0,.096,z*1.11,.009,.002,'583325','Z',4)
export('lever',180,2400,dict(lever='metal'))
for i,c in enumerate(['552519','1e4932','805227','29351c']):
    rod('body',0,.107,0,.052,.214,c,n=10,k=3)
    rod('body',0,.233,0,.052,.038,c,n=10,r2=.022,k=3)
    rod('body',0,.29,0,.022,.076,c,n=10,k=3)
    rod('body',0,.325,0,.025,.008,brass,n=10)
    rod('body',0,.122,0,.0525,.065,['d5b78b','b79a60','c9b693','a68b62'][i],n=10,k=17)
    export('display-'+str(i),430,0,dict(body='glass'))
rod('body',0,.0825,0,.045,.165,'b5c5c3',n=14,r2=.032,k=3)
for y,r in [(.0015,.045),(.1635,.033)]:rod('body',0,y,0,r,.003,'ecdfca',n=14,k=3)
export('glass',320,0,dict(body='glass'))
box('liner',0,.33655,0,.6096,.6731,.6096,steel,14)
for s in [-1,1]:
    box('rim',s*.2774,.80645,0,.0548,.2667,.6096,steel,14)
    box('rim',0,.80645,s*.2774,.5,.2667,.0548,steel,14)
rod('liner',0,.675,0,.035,.004,dark)
box('rim',0,.9338,.125,.5,.012,.25,steel,14,.003)
box('cover',0,.9208,-.125,.499,.012,.25,'7e9095',14,.003)
box('cover',0,.927,-.21,.11,.001,.024,dark,14)
rod('scoop',.274,.965,0,.047,.102,steel,'Z')
rod('scoop',.274,.962,-.125,.01,.15,dark,'Z')
rod('scoop',.274,.951,-.2,.003,.024,brass)
export('well',36300,140000,dict(liner='steel',rim='steel',cover='steel',scoop='metal'))
box('mat',0,.002,0,.22,.004,.22,'253a30',17,.001)
for i in range(12):box('mat',(i-5.5)*.016,.005,0,.006,.002,.19,'405549',17)
export('mat',240,0,dict(mat='plastic'))
box('return',0,.505,-.4,.8,1.01,.8)
box('return',0,1.0325,-.4,.8,.045,.8,top,7,.004)
export('corner',45000,80000,{})
box('ledge',0,1.0325,-.12,1.5,.045,.24,top,7,.004)
for x in [-.6,.6]:
    box('bracket',x,.92,-.226,.034,.18,.028,brass,14)
    box('bracket',x,1,-.13,.034,.02,.20,brass,14)
export('rail',9000,28000,dict(bracket='metal'))
