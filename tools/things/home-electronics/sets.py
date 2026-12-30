"""blender -b -t 4 -P tools/things/home-electronics/sets.py -- /absolute/scratch"""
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
def button(x,y,z,m):
    b.ops.mesh.primitive_cylinder_add(vertices=20,radius=.02,depth=.005,rotation=(math.pi/2,0,0),location=(x,-z+.0025,y))
    b.context.object.data.materials.append(m)
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
def merge(name):
    b.ops.object.select_all(action='SELECT')
    b.ops.object.join()
    b.context.object.name=name
def export(path):
    b.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_yup=True,export_animations=False)
def face():
    verts=[]; faces=[]; n=8 if level==0 else 4
    for j in range(n+1):
        for i in range(n+1):
            u=i/n*2-1; v=j/n*2-1
            verts.append((.18*u,-.196-.014*(1-u*u)*(1-v*v),.23+.135*v))
            k=len(verts)-1
            if i*j: faces.append((k-n-2,k-n-1,k,k-1))
    mesh=b.data.meshes.new('crown')
    mesh.from_pydata(verts,[],faces)
    uv=mesh.uv_layers.new()
    for l in mesh.loops:
        x,_,y=verts[l.vertex_index]
        uv.data[l.index].uv=(x/.36+.5,(y-.23)/.27+.5)
    o=b.data.objects.new('face',mesh)
    b.context.collection.objects.link(o)
    mesh.materials.append(glass)
    b.context.view_layer.objects.active=o
def part(name,mat):
    objects=[o for o in b.context.scene.objects if not o.name.startswith('part__')]
    b.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    b.context.view_layer.objects.active=objects[0]
    b.ops.object.join()
    o=b.context.object
    o.name=f'part__{name}__{mat.name}__l{level}'
    costs[name]=dict(triangles=sum(len(p.vertices)-2 for p in o.data.polygons),colourDraws=1,shadowDraws=1)
def socket(name,x,y,z,size=[.005]*3):
    sockets.append(dict(id=name,part='shell',center=[x,y,z],size=size,rotation=[0,0,0,1]))
    return name
for model,w,h,d,g in [('tube',.48,.41,.42,16500),('compact',.99,.57,.08,9000),('full',1.23,.705,.08,17200),('standing',1.23,.853,.24,18400)]:
    path=root/model
    path.mkdir(exist_ok=True)
    tube=model=='tube'; feet=model=='standing'
    cy=.23 if tube else .5 if feet else 0
    ph=.705 if feet else h
    z=.21 if tube else .04
    files={}
    for level in range(3):
        start()
        costs={}
        near=level==0
        if tube:
            o=box(0,.21,-.06,w,.40,.30)
            for v in o.data.vertices:
                if v.co.y>0:v.co.x*=.5
            box(0,.205,.142,w,h,.104,.005 if near else 0)
            if level<2:
                for sign in [-1,1]:
                    box(sign*.21,.23,.197,.059,.27,.006)
                    box(0,.23+sign*.15,.197,.36,.03,.006)
                    if near:
                        for i in range(9):box(sign*.21,.156+i*.014,.201,.035,.004,.002)
                if near:
                    button(.215,.099,.2094,shell)
                    box(.215,.099,.2,.037,.037,.012,.005)
                    for side in [-1,1]:
                        for j in range(6):
                            box(side*.169,.043+j*.005,.195,.08,.002,.002)

            part('shell',shell)
            if level==2:box(0,.23,.202,.36,.27,.016,m=glass)
            else:face()
        else:
            box(0,cy,.003,w,ph,.060,.002 if near else 0)
            if level<2:
                for s in [-1,1]:
                    box(s*(w-.015)/2,cy,.036,.015,ph,.008)
                    box(0,cy+s*(ph-.015)/2,.036,w-.03,.015,.008)
            if feet:
                for s in [-1,1]:
                    box(s*.4,.008,0,.18,.016,.24,.002 if near else 0)
                    box(s*.4,.082,0,.046,.136,.032,.002 if near else 0)
            part('shell',shell)
            box(0,cy,.0345,w-.03,ph-.03,.003 if level<2 else .011,m=glass)
        part('pane',glass)
        box(0,cy,-.155 if tube else -.0335,.24,.19,.028 if tube else .013,m=metal)
        if near and not tube:
            for x in [-.15,.15]:
                for y in [-.15,.15]:box(x,cy+y,-.034,.018,.018,.012,m=metal)
        if near and tube:box(.215,.108,.20975,.002,.011,.0005,m=metal)
        part('circuit',metal)
        if level:
            # Budget reduced variants as a single static shell at distance.
            # Keep part origins for the pipeline. Only near is eligible for use.
            objects={o.name.split('__')[1]:o for o in b.context.scene.objects}
            b.ops.object.select_all(action='DESELECT')
            main=objects['shell']
            main.select_set(True)
            b.context.view_layer.objects.active=main
            for key in ['circuit','pane'][:level]:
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
    x=.215 if tube else 0
    y=.099 if feet or tube else .799-1.2
    front=.21 if tube else .20 if feet else .06 if model=='compact' else .36
    socket('handle',x,y,front,[.04,.04,.005])
    socket('stance',x,y-.799,front+.624)
    socket('entry',x,y+.101,front+.624,[.6,1.8,.6])
    socket('image',0,cy,z if tube else .036,[.36 if tube else w-.03,.2025 if tube else ph-.03,.001])
    socket('port',0,cy,-d/2)
    for i,u in enumerate([-.49,-.31,.31,.49] if feet else [-.22,.22] if tube else [-.15,.15]):
        for j,s in enumerate([-1,1]):
            socket(f'base-{i}-{j}',u,0 if feet or tube else .15*s,(.12 if feet else .18)*s if feet or tube else -.04)
    parts=[]
    for k,mat,f,centre,size in [('shell','plastic',.3,[0,h/2 if feet or tube else 0,0],[w,h,d]),
        ('pane','glass',.3,[0,cy,z-.009],[.36 if tube else w-.03,.27 if tube else ph-.03,.01]),
        ('circuit','metal',.4,[0,cy,-.155 if tube else -.0335],[.24,.19,.013])]:
        parts.append(dict(id=k,parent=None if k=='shell' else 'shell',slots=[mat],mass=g*f/1000,anchor='free',pivot=[0]*3,status='solid',intact=k,replacement=None,
            shapes=[dict(id=k,type='box',center=centre,size=size,rotation=[0,0,0,1])]))
    photo='https://commons.wikimedia.org/wiki/File:1990s_Television_Set.jpg' if tube else 'https://www.sony.ca/tv-video/televisions/all-tvs/p/k43s30'
    manifest=dict(version=1,item='home-electronics',model=model,origin='support',reference='campus-bench',seed=0,budget='small' if tube else 'prop',
        inputs=[],sources=[dict(date='2026-12-25',url=photo,dimensions=[w,h,d])],variants=[dict(id='graphite',outputs=list(files),tint={})],
        levels=[dict(bounds=[w,h,d],eligible=i==0,maxInstances=1) for i in range(3)],parts=parts,slots=[dict(id=m) for m in ['plastic','metal','glass']],sockets=sockets,joints=[],clips=[],files=files)
    (path/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
# Disposable E room and furniture. All coordinates local to the R floor mark.
start()
wall=material('plaster','e8e1d6',.85)
oak=material('oak','ae7950',.65)
pad=material('upholstery','386060',.85)
floor=material('floor','c9a780',.68)
box(4,-.05,4,8,.1,8,m=floor)
box(4,3.05,4,8,.1,8,m=wall)
box(4,1.5,-.05,8,3,.1,m=wall)
box(-.05,1.5,4,.1,3,8,m=wall)
for s in [-1,1]:
    box(4+s*2.3,1.5,8.05,3.4,3,.1,m=wall)
    box(8.05,1.5,4+s*3,.1,3,2,m=wall)
box(8.05,.35,4,.1,.7,4,m=wall)
box(8.05,2.75,4,.1,.5,4,m=wall)
box(8.01,1.6,4,.01,1.8,4,m=material('window','bbddee'))
for i in range(17):box(4,.0002,.24+.47*i,8,.0003,.002,m=oak)
for x in [-.225,.225]:
    for z in [-.222,.222]:box(4+x,.2,3.4+z,.048,.40,.048,.004,oak)
box(4,.411,3.4,.54,.10,.56,.02,pad)
box(4,.68,3.64,.54,.44,.08,.02,pad)
export(root/'room.glb')
for kind in ['tube','compact','panel']:
    b.ops.object.select_all(action='SELECT')
    b.ops.object.delete()
    if kind!='compact':
        width,depth=(.54,.48) if kind=='tube' else (1.44,.4)
        for s in [-1,1]:
            box(4+s*(width/2-.026),.39,depth/2,.046,.54,depth,.003,oak)
            for t in [-1,1]:
                box(4+s*(width/2-.083),.06,depth/2+t*(depth/2-.073),.056,.12,.056,.003,shell)
        for line in [-1,1]:
            box(4+line*width*.247,.28,depth-.023,width*.485,.249,.035,.003,oak)
            box(4+line*width*.247,.37,depth-.003,.12,.012,.006,.001,metal)
        box(4,.68,depth/2,width,.04,depth,.004,oak)
        box(4,.132,depth/2,width,.03,depth,m=oak)
        box(4,.40,.032,width-.06,.52,.03,m=oak)
        box(4,.43,depth/2,width-.06,.026,depth,m=oak)
    if kind!='tube':
        edge=.4 if kind=='panel' else .1
        box(4,.799,edge-.029,.095,.088,.048,.004,shell)
        if kind=='panel':
            box(4,.73,edge-.032,.042,.06,.034,.002,shell)
            box(4,.712,.19,.012,.024,.38,m=shell)
        else:
            box(4,.799,edge/2-.005,.022,.018,edge-.01,m=shell)
        button(4,.799,edge-.0006,metal)
        box(4,.808,edge-.00025,.002,.011,.0005,m=shell)
    export(root/(kind+'.glb'))
start()
for i,k in enumerate(['tube','standing','full','compact','bench']):
    b.ops.import_scene.gltf(filepath=str(root/k/'graphite-l0.glb' if i<4 else Path('public/assets/campus-bench.glb').resolve()))
    for o in b.context.selected_objects:
        if not o.parent:
            o.location.x+=i*2.15
            if i in [2,3]:o.location.z+=.36
export(scratch/'lineup.glb')
config=scratch/'rig.json'
config.write_text(json.dumps(dict(out=str(scratch/'rig'),file=str(scratch/'lineup.glb'),tint={})))
sys.argv[-1]=str(config)
rig=Path('tools/things/asset-pipeline/rig.py').read_text().replace('range(26)','[2,22]')
exec(rig)
