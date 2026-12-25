"""blender -b -t 4 -P tools/things/checkout-counters-and-tills/build.py -- OUTPUT"""
import bpy, bmesh, math, sys, json, hashlib
from pathlib import Path
from mathutils import Matrix
out=Path(sys.argv[-1]).resolve()
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
ink='292a29'
case='42484c'
steel='aab4b9'
white='f2e9d8'
green='95ac36'
glass='123c46'
mint='78f0be'
def digest(b): return hashlib.sha256(b).hexdigest()
mat=bpy.data.materials.new('finish')
mat.use_nodes=True
node=mat.node_tree.nodes.get('Principled BSDF')
node.inputs['Base Color'].default_value=(1,1,1,1)
node.inputs['Roughness'].default_value=.43
vertex=mat.node_tree.nodes.new('ShaderNodeVertexColor')
vertex.layer_name='Color'
mat.node_tree.links.new(vertex.outputs['Color'],node.inputs['Base Color'])
def start():
    global bm,colors
    bm=bmesh.new()
    colors=bm.loops.layers.float_color.new('Color')
def shape(x,y,z,w,h,d,c,b=0,axis=None):
    # millimetres, Y up, customer at positive Z
    verts=(bmesh.ops.create_cone(bm,cap_ends=True,segments=16,radius1=1,radius2=1,depth=2) if axis else bmesh.ops.create_cube(bm,size=2))['verts']
    if axis=='z': bmesh.ops.rotate(bm,verts=verts,matrix=Matrix.Rotation(math.pi/2,3,'X'),cent=(0,0,0))
    for v in verts:v.co=((x+v.co.x*w/2)/1000,(-z+v.co.y*d/2)/1000,(y+v.co.z*h/2)/1000)
    rgb=[((i/255+.055)/1.055)**2.4 for i in bytes.fromhex(c)]+[1]
    for v in verts:
        for l in v.link_loops:l[colors]=rgb
    if b and level==0:
        bm.normal_update()
        bmesh.ops.bevel(bm,geom=list({e for v in verts for e in v.link_edges}),offset=b/1000,segments=1,affect='EDGES')
def finish(name):
    mesh=bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    return obj
def export(path):
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_vertex_color='MATERIAL',export_yup=True,export_cameras=False,export_animations=False)
    for o in list(bpy.context.scene.objects):bpy.data.objects.remove(o,do_unlink=True)
    data=path.read_bytes()
    doc=json.loads(data[20:20+int.from_bytes(data[12:16],'little')])
    tris=sum(doc['accessors'][p['indices']]['count']//3 for m in doc['meshes'] for p in m['primitives'])
    print(path,tris,flush=True)
    return dict(bytes=len(data),sha256=digest(data),textureBytes=0,parts=dict(frame=dict(triangles=tris,colourDraws=1,shadowDraws=1 if level<2 else 0)))
def screen(x,y,z,w,h,side):
    shape(x,y,z,w,h,3,glass)
    if level==2:return
    for j,f in enumerate([.79,.42,.56,.68]):
        shape(x+side*w*(f-.79)/2,y+h*(.35-.115*j),z+side*2,w*f,6,1,steel if j else mint)
    shape(x,y-h*.31,z+side*2,w*.8,h*.19,1,'308455')
def cabinet(name,w,y,d,h,color):
    kiosk=name in ('kiosk','conversion')
    rack=name=='rack'
    top=91 if name=='short' else 117 if w==3350 else 35
    shape(0,45,0,w-70,90,d-70,ink,3)
    if rack:
        for side in [-1,1]:shape(side*230,605,0,20,1030,240,ink,3)
        shape(0,605,-111,440,1030,18,case)
        for i in range(3):
            a=320+i*260
            shape(0,a-9,0,440,18,220,steel)
            shape(0,a-12.5,115,440,25,10,ink)
            for j in range(4):shape(-165+j*110,a-12,120,76,19,1,white)
        return
    base=y-top
    if kiosk:shape(0,(base+90)/2,0,w-38,base-90,d-42,color,3)
    else:
        # recess through the staff panel, leaving a back wall behind the housing
        a,b=y-247,y-140
        for lo,hi in [(90,a),(b,base)]:shape(0,(lo+hi)/2,0,w-38,hi-lo,d-42,color,3)
        for lo,hi in [(-w/2+19,h-228.5),(h+228.5,w/2-19)]:
            shape((lo+hi)/2,(a+b)/2,0,hi-lo,107,d-42,color)
        shape(h,(a+b)/2,201.5,457,107,d-445,color)
        for side in [-1,1]:
            shape(h+side*222,(a+b)/2,212-d/2,13,107,424,ink)
            shape(h,(a+b)/2+side*48,212-d/2,431,11,424,ink)
        shape(h,(a+b)/2,420-d/2,431,85,8,case)
    shape(0,y-top/2,0,w,top,d,white if name=='short' else 'c6c5b4' if w==3350 else steel,3)
    shape(0,base-22,d/2-15,w-70,19,13,'ffebb4')
    if level<2:
        for i in range(math.floor(w/692)):shape(-w/2+69+i*692,(base+80)/2,d/2-19,9,base-145,5,ink)
    if kiosk:
        shape(h,y+310,-220,420,620,190,ink,3)
        screen(h,y+380,-124,320,380,1)
        shape(h,y+380,-317,100,100,5,case)
        shape(h,y+635,-220,180,30,85,mint,3)
        for s in [-1,1]:
            shape(h+s*400,y+2,100,300,4,300,case,1)
            if level<2:
                for j in range(7):shape(h+s*400,y+5,-20+j*40,280,2,6,steel)
        sx,sz,sw,sd=h,100,240,200
    else:
        shape(h,y+72.5,0,140,145,90,case,3)
        shape(h,y+255,0,340,220,50,ink,3)
        for side in [-1,1]:screen(h,y+255,side*26,302,184,side)
        sx,sz,sw,sd=(190,-100,190,190) if name=='long' else (h-310,0,190,190)
    shape(sx,y+.5,sz,sw,1,sd,glass)
    shape(sx,y+1.2,sz,sw-24,.4,3,'ed5555')
    px,pz=(h-300,-160) if kiosk else (h+260,-120)
    shape(px,y+70,pz,140,140,180,ink,3)
    shape(px,y+137,pz,105,8,17,'101215')
    if level<2:
        shape(px+47,y+144,pz+58,12,8,12,mint)
        shape(px,y+88,pz+91,120,3,2,steel)
    if name in ('short','long'):
        x,l,b,t=(-390,1254,661,1008.5) if name=='short' else (-794,1621,667,1022)
        shape(x,(y+t)/2,0,l-28,t-y,b,ink)
        for side in [-1,1]:shape(x,t-10,side*(b/2+12),l,32,24,steel,3)
models=[('short',2456,980.5,813,744,green),('long',3350,999.5,949,613,'c6c5b4'),('conversion',3350,999.5,949,-462,'c6c5b4'),('kiosk',1200,900,750,0,case),('straight',1800,950,750,0,'ab754d'),('compact',1200,950,600,0,ink),('rack',480,1120,240,0,ink)]
for name,w,y,d,h,color in models:
    folder=out/name
    folder.mkdir(exist_ok=True)
    files={}
    levels=[]
    for level in range(3):
        start()
        cabinet(name,w,y,d,h,color)
        o=finish('part__frame__finish__l'+str(level))
        bpy.context.view_layer.update()
        dims=[round(o.dimensions[i],6) for i in (0,2,1)]
        levels.append(dict(bounds=dims,maxInstances=[16,32,144][level],eligible=level==0))
        file='used-l%d.glb'%level
        files[file]=export(folder/file)
    sockets=[]
    def socket(id,x,y,z):
        sockets.append(dict(id=id,part='frame',center=[x/1000,y/1000,z/1000],size=[.01]*3,rotation=[0,0,0,1]))
    for i in range(4):socket('foot-'+str(i),(w/2-40)*(-1 if i%2 else 1),0,(d/2-40)*(-1 if i<2 else 1))
    for sign,key in [(1,'right'),(-1,'left')]:socket(key,sign*w/2,y/2,0)
    socket('face',h,y,d/2)
    socket('stance',h,0,d/2+450)
    socket('facing',h,0,0)
    socket('body',h,1000,d/2+450)
    sockets[-1]['size']=[.7,2,.7]
    box=dict(id='base',type='box',size=[w/1000,y/1000,d/1000],center=[0,y/2000,0],rotation=[0,0,0,1])
    part=dict(id='frame',parent=None,slots=['finish'],pivot=[0,0,0],mass=0,anchor='bolted',status='solid',shapes=[box],intact='frame',replacement=None)
    item='checkout-counters-and-tills'
    m=dict(version=1,item=item,model=name,reference='bench',origin='floor',seed=0,budget='prop',
        inputs=[dict(path='tools/things/'+item+'/build.py',sha256=digest(Path(__file__).read_bytes()))],
        sources=[dict(date='2026-12-19',url='https://www.waterloocentralsupermarket.com/',dimensions=dims)],
        variants=[dict(id='used',tint={},outputs=list(files))],levels=levels,parts=[part],slots=[dict(id='finish')],sockets=sockets,clips=[],joints=[],files=files)
    (folder/'manifest.json').write_text(json.dumps(m,indent=2)+'\n')
# Independently moving accessories in local coordinates. Tray origin is at
# its closed staff edge, paper at the slot, packs at their support plane.
level=0
start()
shape(0,-33,155,430,9,310,case,2)
shape(0,0,5,430,75,10,ink,3)
shape(0,0,305,430,75,10,ink,2)
for s in [-1,1]:shape(s*210,0,155,10,75,290,ink,2)
for i in range(6):shape(-202.5+i*81,0,155,5,55,280,ink)
shape(0,0,120,410,55,10,ink)
for i in range(5):
    x=-162+i*81
    shape(x,26,271,48,8,10,steel,0,'z')
    shape(x,19,224,11,5,89,steel)
shape(0,0,-4,26,26,9,steel,0,'z')
shape(0,0,-9,4,15,2,ink)
for s in [-1,1]:shape(s*92,0,-7,12,12,14,case)
shape(0,0,-19,196,11,11,steel,2)
finish('tray')
start()
shape(0,1,0,28,2,28,'cfac61',0,'y')
shape(0,2,0,23,1,23,'e6d69a',0,'y')
finish('coin')
start()
shape(0,1,0,70,2,150,'73b78c')
shape(0,2,0,55,1,99,'b2deab')
finish('note')
start()
shape(0,50,0,80,100,1,white)
for j in range(9):shape(-5,8+8*j,1,58-10*(j%3),2,.3,ink)
shape(0,110,2,80,20,5,white,1)
finish('paper')
for portable in [True,False]:
    start()
    w,h,d=(86.4,63.5,142.2) if portable else (100,70,160)
    shape(0,h/2,0,w,h,d,ink,3)
    shape(0,h,-d*.21,w-14,2,d*.44,glass)
    shape(0,h+2,-d*.22,44,2,5,mint)
    for i in range(3):
        for j in range(4):shape(i*22-22,h+2,11+j*15,17,4,11,('ae392d','db920f','308455')[i] if j==3 else steel,1)
    shape(0,h*.4,d/2,65,5,2,'080909')
    finish('portable' if portable else 'reader')
start()
shape(0,15,0,110,30,165,case,3)
finish('dock')
start()
for s in [-1,1]:shape(s*440,540,0,20,1080,20,steel,3)
shape(0,1077,0,880,6,8,steel)
finish('posts')
start()
shape(0,705,0,900,750,6,'c7f5ff',2)
finish('guard')
start()
shape(0,0,0,28,28,661,steel,0,'z')
shape(0,13,0,3,2,650,case)
finish('roller')
start()
shape(0,100,0,200,200,200,'d19957',3)
shape(0,200,0,37,.2,200,'f2c883')
finish('parcel')
start()
shape(0,100,0,96,200,88,'bd5243',3)
shape(0,123,44,84,47,1,'ffc450')
finish('pack')
# UV face for moving rubber, device readouts and shelf rails
bpy.ops.mesh.primitive_plane_add(size=1)
bpy.context.object.name='surface'
bpy.context.object.data.materials.append(mat)
export(out/'accessories.glb')
