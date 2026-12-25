"""blender -b -t 2 -P tools/things/storefront-kit/lester.py"""
import bpy, json, math, hashlib
from pathlib import Path


out = Path(__file__).resolve().parents[3]/'public/assets/things/storefront-kit'
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = []
materials = {}
for name, rgb in dict(frame='b6bbbf', rubber='212529', glass='92aaa7', rail='40494d',
                      band='c2c8ca', nickel='d5d6cd', trim='757b7d').items():
    m = materials[name] = bpy.data.materials.new(name)
    m.diffuse_color = [((x/255+.055)/1.055)**2.4 for x in bytes.fromhex(rgb)]+[.18 if name=='glass' else 1]

    m.use_nodes=True
    inputs=m.node_tree.nodes.get('Principled BSDF').inputs
    inputs['Base Color'].default_value=m.diffuse_color
    inputs['Roughness'].default_value=.21 if name in ('glass','nickel') else .46
    if name=='glass':
        inputs['Alpha'].default_value=.18
        m.surface_render_method='BLENDED'

def finish(name, mat, center, size, axis=''):
    ob = bpy.context.object
    ob.name = name
    ob.data.materials.append(materials[mat])
    moving = name.startswith('leaf-')
    ob.location = center[0]+(2.643685 if moving else 0), -center[2]-(.011 if moving else 0), center[1]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    parts.append(dict(id=name, material=mat, axis=axis, center=center, size=size))

def box(name, x, y, w, h, mat='frame', z=.044, d=.154):
    assert min(w,h,d)>0
    if mat=='glass':
        bpy.ops.mesh.primitive_plane_add(size=1, rotation=(math.pi/2,0,0))
        bpy.context.object.scale = w,h,1
    else:
        bpy.ops.mesh.primitive_cube_add(size=1)
        bpy.context.object.scale = w,d,h
    finish(name,mat,[x,y,z],[w,h,d])

def tube(name,x,y,z,axis,length):
    rot = [(0,math.pi/2,0),(0,0,0),(math.pi/2,0,0)][axis]
    bpy.ops.mesh.primitive_cylinder_add(vertices=8 if name.startswith('hinge') else 12, radius=.0127, depth=length, rotation=rot)
    size = [.0254]*3
    size[axis] = length
    finish('leaf-'+name,'nickel',[x,y,z],size,'xyz'[axis])

def light(name,a,b,lo,hi,z=.053):
    x,y,w,h = (a+b)/2,(lo+hi)/2,b-a,hi-lo
    box(name,x,y,w-.012,h-.012,'glass',z,.024)
    for i,s in enumerate([-1,1]):
        box(name+'-edge'+str(i),x+s*(w-.006)/2,y,.006,h,'rubber',z,.024)
        box(name+'-seal'+str(i),x,y+s*(h-.006)/2,w-.012,.006,'rubber',z,.024)

# Authored game edge, metres. Retain the two host piers, threshold and sign.
left,right = -3.7235+.42,3.7235-.216
a,b = 2.643685-.6305,2.643685+.6305
bars = [left+.0305]+[-3.7235+.029+5.707685*i/4 for i in range(1,4)]+[a-.0305,b+.0305,right-.0305]
for i,x in enumerate(bars):
    box('post'+str(i),x,1.561,.061,3.122)
for i,(u,v) in enumerate(zip(bars,bars[1:])):
    p,q=u+.0305,v-.0305
    x,w=(p+q)/2,q-p
    k='bay'+str(i)
    if i==4:
        box('header',x,2.413,w,.258,'rail',.044,.208)
        # Unit number occupies the opaque header.
    else:
        box(k+'-toe',x,.025,w,.05,'rail',.016,.136)
        box(k+'-base',x,.083,w,.066,'frame',.032,.168)
        box(k+'-cap',x,.126,w,.02,'frame',.0445,.193)
        box(k+'-drip',x,.111,w,.01,'trim',.136,.01)
        box(k+'-cross',x,2.267,w,.071,'frame',.032,.112)
        light(k,p,q,.136,2.2315)
        light(k+'-fan',p,q,2.3025,2.542)
    box(k+'-rail',x,2.572,w,.06)
    light(k+'-high',p,q,2.602,3.0712)
    box(k+'-head',x,3.0966,w,.0508)
box('band',0,3.686,7.447,1.128,'band',.128,.294)
for i in range(1,6):
    box('joint'+str(i),(i/6-.5)*7.447,3.686,.013,1.128,'trim',.277,.004)
for i,x in enumerate([-3,-1,1,3]):
    box('pad'+str(i),x,3.686,.10,.88,'rubber',.2775,.005)
# The leaf is stored closed about its own centre, with one metric transform.
for i,s in enumerate([-1,1]):
    box('leaf-stile'+str(i),s*.599,1.145,.057,2.272,'rail',0,.075)
    box('leaf-side'+str(i),s*.629,1.145,.003,2.272,'rubber',0,.026)
    for j,(y,mat) in enumerate([(1.05-.1524,'lower'),(1.05+.1524,'upper')]):
        if s==1: tube(mat,.599,y,.0725,2,.07)
    tube('return'+str(i),s*.599,1.05,-.0725,2,.07)
box('leaf-kick',0,.1005,1.141,.183,'rail',0,.075)
box('leaf-top',0,2.244,1.141,.074,'rail',0,.075)
box('leaf-sweep',0,.0045,1.261,.009,'rubber',0,.026)
box('leaf-stop',0,2.2825,1.261,.003,'rubber',0,.026)
light('leaf-pane',-.5705,.5705,.192,2.207,0)
tube('push',0,1.05,-.1075,0,1.198)
tube('pull',.599,1.05,.1075,1,.3048)
for i,y in enumerate([.2,1.1,2.05]): tube('hinge'+str(i),-.6275,y,.044,1,.11)
assert len(set(p['id'] for p in parts)) == len(parts)
folder=out/'lester'
folder.mkdir(exist_ok=True)
files={}
records=[]
identity=[0,0,0,1]
objects=[bpy.data.objects[p['id']] for p in parts]
costs={}
batches=set()
for p,ob in zip(parts,objects):
    name,mat=p['id'],p['material']
    moving=name.startswith('leaf-')
    x,y,z=p['center']
    center=[x+2.643685,y,z+.011] if moving else [x,y,z]
    shape=dict(id=name,type='box',center=center,size=p['size'],rotation=identity)
    records.append(dict(id=name,parent=None,slots=[mat],pivot=[2.013185,0,.011] if moving else [0,0,0],
                        mass=0,anchor='bolted',status='solid',shapes=[shape],intact=name,replacement=None))
    batch=(moving,mat=='glass')
    costs[name]=dict(triangles=sum(len(f.vertices)-2 for f in ob.data.polygons),
                     colourDraws=int(batch not in batches),shadowDraws=int(batch not in batches and mat!='glass'))
    batches.add(batch)
for i in range(3):
    for p,ob in zip(parts,objects):
        ob.name=f"part__{p['id']}__{p['material']}__l{i}"
    name=f'silver-l{i}.glb'
    bpy.ops.export_scene.gltf(filepath=str(folder/name),export_format='GLB',export_yup=True)
    content=(folder/name).read_bytes()
    files[name]=dict(sha256=hashlib.sha256(content).hexdigest(),bytes=len(content),textureBytes=0,parts=costs)
bounds=[7.447,4.25,.3892]
manifest=dict(version=1,item='storefront-kit',model='lester',reference='lester-106',origin='frontage',seed=37,
              budget='section',inputs=[dict(path='tools/things/storefront-kit/lester.py',sha256=hashlib.sha256(Path(__file__).read_bytes()).hexdigest())],
              sources=[dict(date='2026-12-13',url='https://github.com/Moulik-Budhiraja/waterloo-game',dimensions=bounds)],
              variants=[dict(id='silver',tint={},outputs=list(files))],parts=records,files=files,
              levels=[dict(bounds=bounds,maxInstances=1,eligible=i==0) for i in range(3)],
              slots=[dict(id=m) for m in materials],joints=[],clips=[],
              sockets=[dict(id='case',part='band',size=[7.063,1.068,.112],rotation=identity,center=[0,3.686,.336]),
                       dict(id='hours',part='bay3',size=[.32,.26,.00015],rotation=identity,center=[parts[[p['id'] for p in parts].index('bay3')]['center'][0],1.45,.053])])
(folder/'manifest.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')
# Compact synchronous instance data for Architecture's shared material batches.
(out/'lester.json').write_text(json.dumps(dict(version=1,parts=parts),separators=(',',':')).replace('},{','},\n{')+'\n')
