"""blender -b -t 4 -P tools/things/home-electronics/devices.py -- /absolute/scratch"""
import bpy as b, sys, math, hashlib, json, runpy
from pathlib import Path
root=Path('public/assets/things/home-electronics').resolve()
scratch=Path(sys.argv[-1])
def material(name,rgb,rough=.38,metal=0):
    m=b.data.materials.new(name)
    m.use_nodes=True
    s=m.node_tree.nodes.get('Principled BSDF').inputs
    s['Base Color'].default_value=[((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(rgb)]+[1]
    s['Roughness'].default_value=rough
    s['Metallic'].default_value=metal
    return m
def start():
    b.ops.wm.read_factory_settings(use_empty=True)
    global shell,glass,metal
    shell=material('plastic','27272b')
    glass=material('glass','212630',.14)
    metal=material('metal','92999f',.32,1)
def box(x,y,z,w,h,d,r=0,m=None):
    b.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    o=b.context.object
    o.dimensions=(w,d,h)
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    if r:
        mod=o.modifiers.new('edge','BEVEL')
        mod.width=r
        mod.segments=1
        b.ops.object.modifier_apply(modifier=mod.name)
    o.data.materials.append(m or shell)
    return o
def export(path):
    b.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_yup=True,export_animations=False)
def part(name,mat):
    objects=[o for o in b.context.scene.objects if not o.name.startswith('part__')]
    b.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    b.context.view_layer.objects.active=objects[0]
    if len(objects)>1:b.ops.object.join()
    o=b.context.object
    o.name=f'part__{name}__{mat.name}__l{level}'
    costs[name]=dict(triangles=sum(len(p.vertices)-2 for p in o.data.polygons),colourDraws=1,shadowDraws=1)
def socket(name,x,y,z,size=[.005]*3):
    sockets.append(dict(id=name,part='shell',center=[x,y,z],size=size,rotation=[0,0,0,1]))
    return name
scratch.mkdir(exist_ok=True)
rows={
'tower':[210,410,400,8500,2,130000,240],
'monitor':[550,420,210,3900,2,21000,30],
'keyboard':[360,24,130,540,1,5000,0],
'mouse':[65,38,110,90,1,2500,0],
'notebook':[340,221,268,1500,1,105000,0],
'console':[300,65,230,2900,1,56000,140],
'controller':[155,60,110,265,1,7200,0],
'bar':[760,60,90,2100,2,24000,30],
'speaker':[105,130,105,520,1,9800,8],
'router':[210,55,155,430,1,13500,12],
'phone':[75,10,150,180,1,85000,0],
'telephone':[180,82,205,780,1,6500,3],
'pad':[95,12,170,110,1,3000,15],
'supply':[72,30,72,200,1,6500,65]}
table={}
def lid(y,z,w,h,d,m):
    o=box(0,0,0,w,h,d,m=m)
    o.rotation_euler.x=-.22
    o.location=(0,-z,y)
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
def disc(x,y,z,r,top,m):
    b.ops.mesh.primitive_cylinder_add(vertices=16,radius=r,depth=.001,location=(x,-z if top else -z+.0005,y-.0005 if top else y),rotation=(0 if top else math.pi/2,0,0))
    b.context.object.data.materials.append(m)
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
for model,row in rows.items():
    W,H,D,g,hands,cents,watts=row
    table[model]=dict(size=row[:3],grams=g,hands=hands,cents=cents,watts=watts)
    w,h,d=[n/1000 for n in row[:3]]
    path=root/model
    path.mkdir(exist_ok=True)
    files={}
    book=model=='notebook'; phone=model=='phone'; monitor=model=='monitor'
    screen=book or phone or monitor or model=='telephone'
    top=book or phone or model in ['speaker','pad','supply']
    passive=model in ['keyboard','mouse','controller']
    x,y,z=(.13,.024,-.026) if book else (0,h,0) if top else (0,h/2,d/2)
    for level in range(3):
        start()
        costs={}
        near=level==0
        r=.001 if near else 0
        if book:
            box(0,.009,.022,w,.018,.224,r)
            box(0,.019,-.083,.33,.014,.016,r)
            lid(.119,-.1075,w,.206,.008,shell)
            box(0,.0186,.087,.119,.001,.065,r)
        elif monitor:
            box(0,.009,0,.25,.018,d,r)
            box(0,.105,-.012,.055,.18,.032,r)
            box(0,.255,.02,w,.33,.028,r)
        elif model=='telephone':
            box(0,.024,0,w,.048,d,r)
            box(-.06,.065,0,.039,.034,.192,.009 if near else 0)
        elif model=='controller':
            box(0,.019,0,w,.038,d,.016 if near else 0)
            for u in [-.042,.042]:
                box(u,.048,0,.014,.02,.014,r)
                disc(u,.059,0,.016,True,shell) if near else box(u,.059,0,.03,.002,.03)
        elif model=='console':
            for v in [.0155,.0495]:box(0,v,0,w,.031,d,r)
        elif phone:
            box(0,.005,0,w,.008,d,r)
            box(-.022,.0005,-.058,.019,.001,.022)
        elif model=='keyboard':box(0,.009 if near else .012,0,w,.018 if near else .024,d,r)
        else:box(0,h/2,0,w,h,d,.011 if near and model=='mouse' else r)
        if near:
            if book or model in ['keyboard','telephone']:
                desk=model=='telephone'
                for i in range(5):
                    for j in range(3 if desk else 14):
                        box(.032+(j-1)*.029 if desk else (j-6.5)*.021,.051 if desk else .021,.01+i*.017 if desk else (.004 if book else 0)+(i-2)*.021,.018,.006,.015)
            if model=='mouse':box(0,.037,-.02,.006,.002,.024)
        part('shell',shell)
        if screen:
            if book:lid(.119,-.1028,.321,.187,.002,glass)
            elif monitor:box(0,.255,.035,.53,.30,.002,m=glass)
            elif phone:box(0,.0095,0,.069,.001,.144,m=glass)
            else:box(.03,.049,-.061,.02,.002,.02,m=glass)
            part('pane',glass)
        box(0,.008 if book or monitor else h*.4,0,w*.4,.002,d*.4,m=metal)
        if near:
            if book or model in ['keyboard','telephone']:
                for i in range(5):
                    for j in range(3 if model=='telephone' else 14):
                        desk=model=='telephone'
                        box(.032+(j-1)*.029 if desk else (j-6.5)*.021,.0541 if desk else .0241,.01+i*.017 if desk else (.004 if book else 0)+(i-2)*.021,.003,.0002,.0008,m=metal)
            if model in ['keyboard','mouse','controller']:disc(0,h if model!='controller' else .0384,0,.002,True,metal)
            if not passive and not phone:disc(x,y+.0004 if top else y,z if top else z+.0004,.006,top,metal)
            if model in ['tower','bar','router']:
                for i in range(27):box((i-13)*w/32,h*.73,d/2,.002,h*.18,.001,m=metal)
            if model in ['pad','speaker']:
                for i in range(24):disc(.034*math.sin(i*math.pi/12),h+.0002,.034*math.cos(i*math.pi/12),.001,True,metal)
            if model=='controller':
                for u in [-.042,.042]:disc(u,.06,0,.012,True,metal)
            if book:box(0,.0258,-.082,.323,.001,.011,m=metal)
            if model=='router':disc(.015,y,z+.0004,.001,False,metal)
            if model=='console':box(0,.032,0,w-.004,.004,d-.006,m=metal)
            if model=='mouse':box(0,.037,-.02,.005,.002,.017,m=metal)
        part('circuit',metal)
        if level:
            keys=(['circuit','pane'] if screen else ['circuit'])[:level]
            objects={o.name.split('__')[1]:o for o in b.context.scene.objects}
            b.ops.object.select_all(action='DESELECT')
            main=objects['shell']
            main.select_set(True)
            b.context.view_layer.objects.active=main
            for key in keys:
                obj=objects[key]
                marker=b.data.objects.new('marker',None)
                b.context.collection.objects.link(marker)
                name=obj.name
                obj.select_set(True)
                b.ops.object.join()
                marker.name=name
                costs['shell']['triangles']+=costs[key]['triangles']
                costs[key]=dict(triangles=0,colourDraws=0,shadowDraws=0)
            main.data.materials.clear()
            main.data.materials.append(shell)
        name=f'graphite-l{level}.glb'
        export(path/name)
        raw=(path/name).read_bytes()
        files[name]=dict(sha256=hashlib.sha256(raw).hexdigest(),bytes=len(raw),textureBytes=0,parts=costs)
    sockets=[]
    socket('handle',x,y,z,[.012]*3)
    socket('stance',x,-.74,z+.624)
    socket('entry',x,.16,z+.624,[.6,1.8,.6])
    socket('port',0,h/2,-d/2)
    if book:socket('image',0,.119,-.1028,[.321,.187,.002])
    elif monitor:socket('image',0,.255,.035,[.53,.30,.002])
    elif phone:socket('image',0,.0095,0,[.069,.001,.144])
    elif model=='telephone':socket('image',.03,.049,-.061,[.02,.002,.02])
    else:socket('image',0,h/2,0)
    if model=='pad':
        socket('surface',0,h,0,[w,.001,d])
        socket('load',0,h+.005,0,[w,.01,d])
    for i,s in enumerate([-1,1]):
        socket(['left','right'][i],s*max(0,w/2-.02),.018 if book else h,d/2)
        for j,t in enumerate([-1,1]):socket(f'base-{i}-{j}',s*(.125 if monitor else w/2),0,(.022 if book else 0)+t*(.112 if book else d/2))
    parts=[]
    for k,m,mass in [('shell','plastic',g-g*4//10-(g*3//10 if screen else 0)),('circuit','metal',g*4//10),('pane','glass',g*3//10)]:
        if k=='pane' and not screen:continue
        parts.append(dict(id=k,parent=None if k=='shell' else 'shell',slots=[m],mass=mass/1000,anchor='free',pivot=[0]*3,status='solid',intact=k,replacement=None,
            shapes=[dict(id=k,type='box',center=next(a['center'] for a in sockets if a['id']=='image') if k=='pane' else [0,h/2,0],size=[w,h,d] if k=='shell' else next(a['size'] for a in sockets if a['id']=='image') if k=='pane' else [w*.8,h*.2,d*.5],rotation=[0,0,0,1])]))
    photo='https://support.apple.com/fr-ca/122209' if book else 'https://uwaterloo.ca/campus-housing/technology'
    manifest=dict(version=1,item='home-electronics',model=model,origin='support',reference='campus-bench',seed=0,budget='small' if max(w,h,d)<=.5 else 'prop',
        inputs=[],sources=[dict(date='2026-12-25',url=photo,dimensions=[w,h,d])],variants=[dict(id='graphite',outputs=list(files),tint={})],
        levels=[dict(bounds=[w,h,d],eligible=i==0,maxInstances=1) for i in range(3)],parts=parts,slots=[dict(id=m) for m in [p['slots'][0] for p in parts]],sockets=sockets,joints=[],clips=[],files=files)
    (path/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
Path('src/things/home-electronics/devices.ts').write_text("export default "+json.dumps(table,indent=2)+'\n')
start()
oak=material('oak','ae7950',.65)
box(4,.72,1.6,1.6,.04,.8,.005,oak)
for u in [-.73,.73]:
    for v in [-.33,.33]:box(4+u,.35,1.6+v,.055,.70,.055,.003)
export(root/'desk.glb')
start()
box(3.55,1.27,1.37,.68,.04,.46,.005,material('oak','ae7950',.65))
for u in [-.3,.3]:box(3.55+u,1,1.23,.03,.5,.03)
export(root/'shelf.glb')
start()
for i,k in enumerate([*rows,'bench']):
    b.ops.import_scene.gltf(filepath=str(root/k/'graphite-l0.glb' if k!='bench' else Path('public/assets/campus-bench.glb').resolve()))
    for o in b.context.selected_objects:
        if not o.parent:
            o.location.x+=(i%5)*.85
            o.location.y-=i//5*.75
export(scratch/'lineup.glb')
config=scratch/'rig.json'
config.write_text(json.dumps(dict(out=str(scratch/'rig'),file=str(scratch/'lineup.glb'),tint={})))
sys.argv[-1]=str(config)
rig=Path('tools/things/asset-pipeline/rig.py').read_text().replace('range(26)','[2,22]')
exec(rig)
