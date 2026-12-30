"""blender -b -t 3 -P tools/things/ladders-and-fire-escapes/build.py -- OUTPUT"""
import bpy, sys, hashlib, json, math
from mathutils import Vector
from pathlib import Path
from math import sin, cos, pi
out=Path(sys.argv[-1]).resolve()
item='ladders-and-fire-escapes'
root=Path('public/assets/things')/item
digest=lambda b: hashlib.sha256(b).hexdigest()

def beam(name,a,b,w,d=None,n=4):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    x=axis.cross(Vector((0,1,0)) if abs(axis.y)<.99 else Vector((0,0,1))).normalized()
    z=axis.cross(x)
    verts,faces=pieces.setdefault(name,([],[]))
    i=len(verts)
    for p in (a,b):
        for k in range(n):
            angle=2*pi*(k+.5)/n
            scale=.5 if d is None else .5*2**.5
            verts.append(p+scale*(x*w*cos(angle)+z*(d or w)*sin(angle)))
    for k in range(n):
        j=(k+1)%n
        faces.append([i+k,i+j,i+n+j,i+n+k])
    faces.extend([list(range(i+n-1,i-1,-1)),list(range(i+n,i+2*n))])

def box(name,x,y,z,w,h,d):
    beam(name,(x,y-h/2,z),(x,y+h/2,z),w,d)

def make(kind,l):
    if kind in ('plain','caged'):
        for side,label in [(-1,'left'),(1,'right')]:
            x=.25*side
            box(label,x,1.35,0,.04,2.7,.06)
            beam(label,(x,2.7,0),(.40*side,3.17,0),.06,.04)
            box(label,.4*side,3.62,0,.04,.90,.06)
            for j,h in enumerate([.08,1.5,2.92]):
                xx=x if j<2 else side*.32
                key=label+'-anchor-'+str(j)
                box(key,xx,h,-.13,.04,.04,.20)
                box(key,xx,h,-.225,.11,.135,.01)
                if l==0:
                    for dy in [-.045,.045]:
                        beam(key,(xx,h+dy,-.22),(xx,h+dy,-.208),.022,None,6)
        for j in range(9):
            h=(j+1)*.30
            beam('rung-'+str(j),(-.24,h,0),(.24,h,0),.03,None,[16,8,6][l])
        if kind=='caged':
            def pt(t,y):
                r=.453+max(0,2.4-y)*.26
                return (r*sin(t),y,.35+r*cos(t))
            for j,h in enumerate([2.1,3,3.9,4.07]):
                steps=[28,18,12][l]
                end=2.56 if j==0 else 2.10
                arc=[pt((2*k/steps-1)*end,h) for k in range(steps+1)]
                key='hoop-'+str(j)
                for a,b in zip(arc,arc[1:]):beam(key,a,b,.006,.04)
                for side,p in [(-1,arc[0]),(1,arc[-1])]:
                    beam(key,p,(side*(.25 if j==0 else .4),h,0),.006,.04)
            for k in range(5):
                t=(k-2)*.78
                for a,b in [(2.1,2.4),(2.4,4.07)]:
                    beam('strap-'+str(k),pt(t,a),pt(t,b),.04,.006)
    elif kind=='hatch':
        for s in [-1,1]:
            box('curb',s*.472,3.10,.35,.03,.20,.822)
            box('curb',0,3.10,.35+s*.396,.914,.2,.03)
            box('hinges',s*.31,3.20,.761,.11,.075,.075)
        box('cover',0,3.225,.35,.974,.05,.822)
        for s in [-1,1]:
            box('lever',0,3.225+s*.062,.035,.16,.024,.027)
        box('lever',0,3.225,.035,.025,.15,.025)
        beam('stay',(.48,3.20,.72),(.48,3.20,.25),.018,None,8)
    else:
        box('slab',0,-.08,0,1,.16,1)

for kind in ('plain','caged','hatch','support'):
    folder=root/kind
    folder.mkdir(exist_ok=True,parents=True)
    files,levels={},[]
    for l in range(3):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        pieces={}
        make(kind,l)
        slot='concrete' if kind=='support' else 'metal'
        mat=bpy.data.materials.new(slot)
        mat.diffuse_color=(.535,.558,.578,1) if slot=='metal' else (.24,.25,.26,1)
        mat.metallic=float(slot=='metal')
        mat.roughness=.33 if slot=='metal' else .82
        parts=[]
        batch=list(pieces)
        joined=len(batch)>1
        costs={}
        groups=[batch] + [[k] for k in pieces if k not in batch]
        for ids in groups:
            verts,faces,indices=[],[],[]
            for idx,k in enumerate(ids):
                vs,fs=pieces[k]
                lo,hi=[Vector(f(c) for c in zip(*vs)) for f in (min,max)]
                center=list((hi+lo)/2)
                parts.append(dict(id=k,parent=None,slots=[slot],pivot=center,mass=0,anchor='bolted',status='solid',intact=k,replacement=None,
                    shapes=[dict(id='body',type='box',center=center,size=list(hi-lo),rotation=[0,0,0,1])]))
                count=sum(len(f)-2 for f in fs)
                costs[k]=dict(triangles=count,colourDraws=int(len(ids)==1),shadowDraws=int(len(ids)==1))
                if len(ids)>1:
                    costs[k]['ranges']=[dict(slot=slot,first=3*sum(len(f)-2 for f in faces),count=count*3)]
                faces.extend([[j+len(verts) for j in f] for f in fs])
                verts.extend((x,-z,y) for x,y,z in vs)
                indices.extend([idx]*len(vs))
            name=('batch__fixed' if len(ids)>1 else 'part__'+ids[0]+'__'+slot)+'__l'+str(l)
            mesh=bpy.data.meshes.new(name)
            mesh.from_pydata(verts,[],faces)
            mesh.materials.append(mat)
            if len(ids)>1:
                attr=mesh.attributes.new('_PART','FLOAT','POINT')
                attr.data.foreach_set('value',indices)
            obj=bpy.data.objects.new(name,mesh)
            bpy.context.collection.objects.link(obj)
        bounds=[max(c)-min(c) for c in zip(*(v for vs,_ in pieces.values() for v in vs))]
        levels.append(dict(bounds=bounds,maxInstances=12,eligible=l==0))
        path=folder/f'used-l{l}.glb'
        bpy.ops.export_scene.gltf(filepath=str(path.resolve()),export_attributes=True,export_yup=True)
        data=path.read_bytes()
        files[path.name]=dict(sha256=digest(data),bytes=len(data),textureBytes=0,parts=costs,
            batches={'fixed':{slot:dict(colourDraws=1,shadowDraws=1)}} if joined else {})
        print(kind,l,sum(c['triangles'] for c in costs.values()))
    manifest=dict(version=1,item=item,model=kind,budget='section' if kind=='caged' else 'prop',origin='support',
        reference='campus-bench',seed=17,inputs=[dict(path='build.py',sha256=digest(Path(__file__).read_bytes()))],
        sources=[dict(url='https://www.bilco.com/SCResult/Ladder-Access-1305' if kind=='hatch' else 'https://www.cotterman.com/wp-content/uploads/2025/06/dc-110-web.pdf',date='2026-12-26',dimensions=levels[0]['bounds'])],
        variants=[dict(id='used',tint={},outputs=list(files))],levels=levels,parts=parts,files=files,
        batches=[dict(id='fixed',parts=batch)] if joined else [],slots=[dict(id=slot)],sockets=[],clips=[],joints=[])
    (folder/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')

bpy.ops.wm.read_factory_settings(use_empty=True)
for file,x in [(root/'caged/used-l0.glb',-2),(root/'plain/used-l0.glb',-.7),(root/'hatch/used-l0.glb',-.7),(root.parent/'asset-pipeline/court-bench/yellow-l0.glb',1.4)]:
    old=set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(file.resolve()))
    for o in set(bpy.context.scene.objects)-old:
        if not o.parent:o.location.x+=x
bpy.ops.export_scene.gltf(filepath=str(out/'calibration.glb'))
