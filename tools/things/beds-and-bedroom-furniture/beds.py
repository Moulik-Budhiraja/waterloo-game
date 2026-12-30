"""blender -b -t 2 -P tools/things/beds-and-bedroom-furniture/beds.py"""
import bpy,bmesh,json,hashlib,math
from pathlib import Path
from mathutils import Vector
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).parent))
from storage import storage,cases
root=Path(__file__).resolve().parents[3]
out=root/'public/assets/things/beds-and-bedroom-furniture'
rows=[
 ('single',1000,2000,914,1981,152,40,300),('short',1010,1950,914,1930,152,40,300),
 ('captain',1000,2000,914,1981,152,60,500),('floor',914,1981,914,1981,152,12,120),
 ('high',1000,2000,914,1981,152,40,300),('child',900,1900,820,1820,160,30,220),
 ('crib',750,1400,700,1320,100,20,180),('day',1000,2000,914,1981,152,60,500),
 ('double',1500,2000,1350,1890,220,55,450),('wide',1600,2100,1350,1890,220,55,450),
 ('queen',1600,2100,1520,2020,220,65,550),('king',2010,2100,1930,2020,220,85,750),
 ('bunk',1050,2050,914,1981,152,80,650),('loft',1050,2050,914,1981,152,55,450)]
wood='996d45'; dark='624430'; cream='e7decc'; blue='435475'; metal='445053'; teal='396568'
def rgb(c):return [((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(c)]+[1]
def build(model,W,L,w,l,t,kg,dollars,top):
    key=model+('-raised' if top==500 and model not in ('high','stand') else '')
    folder=out/key;folder.mkdir(exist_ok=True,parents=True)
    stack=model in ('bunk','loft')
    double=w>1000
    cot=model=='crib'
    child=model=='child'
    floor=model=='floor'
    places=([[-w/4,top],[w/4,top]] if double else [[0,320],[0,1520]] if model=='bunk' else [[0,top]])
    files={}; shapes={};vol={}
    for level in range(3):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        groups={}
        def add(b,x,y,z,a,bh,d,c,part,collision=True):
            if part not in groups:groups[part]=[[],[],[]]
            vs,fs,cs=groups[part];offset=len(vs)
            b.verts.index_update()
            for v in b.verts:vs.append(((v.co.x+x)/1000,(v.co.y-z)/1000,(v.co.z+y)/1000))
            for f in b.faces:
                fs.append([offset+v.index for v in f.verts]);cs.append(rgb(c))
            if not level and collision:
                boxes=shapes.setdefault(part,[])
                boxes.append(dict(id='solid-'+str(len(boxes)),type='box',rotation=[0,0,0,1],center=[x/1000,y/1000,z/1000],size=[a/1000,bh/1000,d/1000]))
                vol[part]=vol.get(part,0)+abs(b.calc_volume())
            b.free()
        def box(x,y,z,a,h,d,c=wood,r=0,part='frame',axis=None):
            b=bmesh.new()
            if axis:
                bmesh.ops.create_cone(b,cap_ends=True,segments=10,radius1=a/2,radius2=a/2,depth=h if axis=='y' else d)
                if axis=='z':
                    for v in b.verts:v.co.y,v.co.z=-v.co.z,v.co.y
            else:
                bmesh.ops.create_cube(b,size=1)
                for v in b.verts:v.co=Vector((v.co.x*a,v.co.y*d,v.co.z*h))
                if r and not level:bmesh.ops.bevel(b,geom=list(b.edges),offset=r,segments=2 if r>10 else 1,affect='EDGES')
            add(b,x,y,z,a,h,d,c,part)
        deck=top-t
        stores=[]
        if model in cases:
            places=[]
            stores=storage(model,box,W,L)
        elif stack:
            for x in (-505,505):
                for z in (-1005,1005):box(x,925,z,40,1850,40,wood,3)
            for y in ([1830] if level==2 else [1630,1730,1830]):
                box(-505,y,0,40,40,1970)
                for s in (-1,1):
                    box(505,y,s*617.5,40,40,735)
                    box(0,y,s*1005,970,40,40)
            for s in (-1,1):box(490,925,s*270,40,1850,40,dark,3)
            for y in range(250,1251,250):box(490,y,0,30,30,400,metal,axis='z' if level==0 else None)
            for y in set(y for x,y in places):box(0,y-t-24,0,970,48,1981,dark)
        elif cot:
            box(0,200,0,700,40,1320)
            for s in (-1,1):
                for y in (240,930):box(362*s,y,0,25,40,1400);box(0,y,s*680,700,40,40)
                for q in (-1,1):box(350*s,475,660*q,50,950,80,wood,3)
                if level<2:
                    for n in range(-9,10):box(362*s,585,n*65,20,650,20,wood,axis='y' if not level else None)
                    for n in range(-4,5):box(n*65,585,s*680,20,650,20,wood,axis='y' if not level else None)
        elif not floor:
            height=620 if child else 900
            for s in (-1,1):
                for q in (-1,1):box(s*(W/2-28),deck/2,q*(L/2-28),56,deck,56,dark,3)
                if s<0 or model not in ("day","captain"):box(s*(W/2-20),deck-54,0,40,108,L,wood,3)
                if double:box(s*(W+w)/4,deck+t/2,0,(W-w)/2,t,L,cream,12,'linen')
            box(0,deck-22,0,W-80,44,L,dark)
            box(0,deck-55,L/2-18,W,110,36,wood,3)
            if model in ('day','captain'):
                stores=storage(model,box,W,L)
            if model=='day':box(-480,(deck+900)/2,0,40,900-deck,L)
            else:
                z=-L/2+min(8,(L-l)/4);depth=min(16,(L-l)/2)
                for s in (-1,1):box(s*(W/2-20),(height+deck)/2,-L/2+20,40,height-deck,40,wood,3)
                box(0,height-32,z,W,64,depth,wood,3)
                for n in range(1,10 if level!=2 else 5):
                    box(W*(n/(10 if level!=2 else 5)-.5),(deck+height-64)/2,z,48,height-64-deck,depth,wood,3)
        for y in sorted(set(y for x,y in places)):
            box(0,y-t/2,0,w,t,l,cream,27,'linen')
            if level!=2:box(0,y-27,0,w,12,l,blue,4,'linen')
        if not cot:
            for x,y in places:
                pw,ph,pl=(450,70,300) if child else (600,100,380)
                box(x,y+ph/2,(pl-l)/2,pw,ph,pl,'faf4e5',ph*.46,'linen')
                a=w/len(places)-.1 if double else w
                nx,nz=[(10,24),(4,10),(1,1)][level]
                vs,fs,cs=groups['linen'];start=len(vs)
                for layer in range(2):
                    for j in range(nz+1):
                        for i in range(nx+1):
                            vs.append(((x+a*(i/nx-.5))/1000,(l/2-pl-(l-pl)*j/nz)/1000,(y+20*layer)/1000))
                def idx(k,j,i):return start+(k*(nz+1)+j)*(nx+1)+i
                def face(f,c):fs.append(f);cs.append(rgb(c))
                for j in range(nz):
                    for i in range(nx):
                        for k in (0,1):
                            f=[idx(k,j,i),idx(k,j+1,i),idx(k,j+1,i+1),idx(k,j,i+1)]
                            face(f if k else f[::-1],teal if j else 'a75842')
                    for i in (0,nx):
                        f=[idx(0,j,i),idx(0,j+1,i),idx(1,j+1,i),idx(1,j,i)]
                        face(f if not i else f[::-1],teal)
                for i in range(nx):
                    for j in (0,nz):
                        f=[idx(0,j,i),idx(0,j,i+1),idx(1,j,i+1),idx(1,j,i)]
                        face(f if j else f[::-1],teal)
        costs={}
        if level and stores:
            # The static proxy is ineligible while parts can move.
            vs,fs,cs=groups['frame']
            for name,(v,f,c) in list(groups.items()):
                if name in ('frame','linen'):continue
                if level==2 and name.startswith('drawer'):
                    v,f,c=v[32:40],[[i-32 for i in face] for face in f[24:30]],c[24:30]
                if level<2 or not name.startswith('rail'):
                    fs.extend([[i+len(vs) for i in face] for face in f])
                    vs.extend(v);cs.extend(c)
                del groups[name]
                marker=bpy.data.objects.new(f'part__{name}__{name}__l{level}',None)
                bpy.context.collection.objects.link(marker)
                costs[name]=dict(triangles=0,colourDraws=0,shadowDraws=0)
        for name,(vs,fs,cs) in groups.items():
            mesh=bpy.data.meshes.new(name);mesh.from_pydata(vs,[],fs);mesh.update()
            attr=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='CORNER')
            for poly,c in zip(mesh.polygons,cs):
                for i in poly.loop_indices:attr.data[i].color=c
            m=bpy.data.materials.new(name);m.use_nodes=True
            shader=m.node_tree.nodes.get('Principled BSDF')
            shader.inputs['Base Color'].default_value=(1,1,1,1)
            shader.inputs['Roughness'].default_value=.89 if name=='linen' else .57
            mesh.materials.append(m)
            ob=bpy.data.objects.new(f'part__{name}__{name}__l{level}',mesh);bpy.context.collection.objects.link(ob)
            costs[name]=dict(triangles=sum(len(f)-2 for f in fs),colourDraws=1,shadowDraws=1)
        path=folder/f'standard-l{level}.glb'
        bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_vertex_color='ACTIVE',export_yup=True)
        data=path.read_bytes();files[path.name]=dict(parts=costs,bytes=len(data),textureBytes=0,sha256=hashlib.sha256(data).hexdigest())
        print(key,level,sum(v['triangles'] for v in costs.values()))
    H=round(max(p[2] for v,_,_ in groups.values() for p in v)*1000)
    (folder/'bed.json').write_text(json.dumps(dict(key=key,model=model,size=[W,H,L],insert=[w,t,l],kg=kg,dollars=dollars,places=places,stores=stores,files=files,shapes=shapes,volume=vol),separators=(',',':')))
for key,(W,D,H,kg,price) in cases.items():build(key,W,D,0,0,0,kg,price,H)
for row in rows:
    if '--storage' in sys.argv and row[0] not in ('day','captain'):continue
    model=row[0]
    for top in dict(floor=[152],high=[500],crib=[320],child=[320],bunk=[1520],loft=[1520]).get(model,[461,500]):build(*row,top)
