"""blender -b -t 1 -P tools/things/tree-framework/grow.py [-- --variant upright-a]
Metric, Y-up control cages. Preserve ring addresses across the glTF vertex split.
"""
import bpy, sys, json, math, hashlib, struct
from pathlib import Path
from mathutils import Vector as V
from math import pi, sin, cos, radians

source = Path(__file__).resolve()
root = source.parents[3] / 'public/assets/things/tree-framework'
sha = lambda data: hashlib.sha256(data).hexdigest()
H = 9.74
R = (H-2.36)/.332/200
up = V((0,1,0))

def generate(kind, variant):
    key = ['spreading','upright','tiered'][kind] + '-' + 'ab'[variant]
    if '--variant' in sys.argv and key != sys.argv[sys.argv.index('--variant')+1]: return
    dest = root/key
    dest.mkdir(parents=True,exist_ok=True)
    conifer = kind == 2
    n = 8 if conifer else 12
    radius = [.38,.28,.21][kind]*H
    base = [.30,.34,.10][kind]*H
    profile = [[.45,.93,1,.84,0],[.30,.70,1,.78,0],[1,.83,.57,.30,0]][kind]
    frames = []
    def add(parent,t,a,start,end,r,bend=0):
        middle = (start+end)*.5 + up*bend
        frames.append(dict(parent=parent,t=t,a=a,p=list(start),q=list(end),m=list(middle),r=r))
        return len(frames)-1
    add(-1,0,0,V(),up*H,R)
    def direction(a): return V((cos(a),0,sin(a)))
    def along(i,t):
        f=frames[i]; p,m,q=map(V,(f['p'],f['m'],f['q']))
        half=(m-p).length/((m-p).length+(q-m).length)
        return p.lerp(m,t/half) if t<half else m.lerp(q,(t-half)/(1-half))
    for i in range(n):
        t=(i+.5+variant*.1*(-1)**i)/n
        y=base+t*(H-base)
        j=int(4*t)
        reach=radius*(profile[j]+(4*t-j)*(profile[j+1]-profile[j]))
        for s in range(4 if conifer else 1):
            a=radians(i*137.5+s*90+variant*23)
            r=R*(1-.94*(y-1.3)/(H-1.3))*.35
            arm=add(0,t,a,up*y,up*(y+.25*(H-base)/n)+direction(a)*reach*.75,r,(-1 if conifer else 1)*.06*reach)
            for u,angle in zip([.4,.65,.9],[-38,38,0]):
                b=a+radians(angle); p=along(arm,u)
                lateral=add(arm,u,b,p,p+(direction(b)+up*.24)*reach*.25,r*(1-.8*u)*.35)
                for v,delta in zip([.6,.9],[-25,25]):
                    c=b+radians(delta); p=along(lateral,v)
                    add(lateral,v,c,p,p+(direction(c)+up*.45)*reach*.1,frames[lateral]['r']*(1-.8*v)*.35)
    files={}; levels=[]; names=[]
    for level in range(3):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        def node(name,data=None,p=V()):
            o=bpy.data.objects.new(name,data); bpy.context.scene.collection.objects.link(o)
            o.location=(p.x,-p.z,p.y)
            return o
        node('joint__root'); node('shape__stem__bole',p=up*H*.5)
        node('socket__leader',p=up*H)
        bounds=[]; costs={}
        for part,slot in [('stem','bark'),('sprays','blade')]:
            points=[]; faces=[]; controls=[]
            def vertex(p,index,t,u):
                bounds.append(tuple(p)); points.append((p.x,-p.z,p.y)); controls.append((index,t,u))
            def quad(a,b,c,d): faces.extend([(a,b,c),(a,c,d)])
            if level==2:
                w=R if part=='stem' else radius
                for x,y in [(-w,0),(w,0),(w,H),(-w,H)]: vertex(V((x,y,.01*x)),0,y/H,x)
                quad(0,1,2,3)
            elif part=='stem':
                for k,f in enumerate(frames):
                    if level and k and f['parent']!=0: continue
                    sides=24 if not k else (5 if f['parent']==0 else 3)
                    rings=[-.065,0,1.3,H] if not k else ([0,.5,1] if not f['parent'] else [0,1])
                    for j,t in enumerate(rings):
                        start=len(points)
                        center=up*t if not k else along(k,t)
                        right=direction(f['a']+pi/2) if k else V((1,0,0))
                        other=up if k else V((0,0,1))
                        r=f['r']*((1-.8*t) if k else (1+.3*max(0,1-max(t,0)/1.3)-.94*max(0,t-1.3)/(H-1.3)))
                        for s in range(sides+1):
                            a=2*pi*s/sides
                            vertex(center+(right*cos(a)+other*sin(a))*r,k,t,s/sides)
                            if j and s:
                                h=start+s; quad(h-sides-2,h-1,h,h-sides-1)
            else:
                for k,f in enumerate(frames):
                    if k==0 or f['parent']==0 or frames[f['parent']]['parent']==0: continue
                    if level and k%10 not in [3,6]: continue
                    for s in range(1 if level else 4):
                        p=along(k,(s+1)/4); a=f['a']+s*pi/2
                        w=radius*(.38 if level else .18); start=len(points)
                        for u in [-1,0,1]:
                            for v in [-1,1]:
                                vertex(p+w*(direction(a)*u+direction(a+pi/2)*v*.7+up*(.6*v-.18*abs(u))),k,s,u*2+(v+1)/2)
                        for h in [start,start+2]: quad(h,h+1,h+3,h+2)
            mesh=bpy.data.meshes.new(part); mesh.from_pydata(points,[],faces); mesh.update()
            for j,name in enumerate(['_AXIS','_ARC','_RING']):
                attr=mesh.attributes.new(name,'FLOAT','POINT'); attr.data.foreach_set('value',[float(c[j]) for c in controls])
            mat=bpy.data.materials.new(slot); mat.diffuse_color=(.18,.14,.11,1) if part=='stem' else (.13,.3,.08,1)
            mesh.materials.append(mat); obj=node(f'part__{part}__{slot}__l{level}',mesh)
            if part=='stem': obj['growth']=json.dumps(dict(version=1,frames=frames),separators=(',',':'))
            costs[part]=dict(triangles=len(faces),colourDraws=1,shadowDraws=1)
        name=f'{key}-l{level}.glb'; names.append(name)
        bpy.ops.export_scene.gltf(filepath=str(dest/name),export_attributes=True,export_extras=True,export_normals=False,export_yup=True)
        raw=(dest/name).read_bytes(); size=struct.unpack_from('<I',raw,12)[0]; doc=json.loads(raw[20:20+size])
        assert all('_AXIS' in m['primitives'][0]['attributes'] for m in doc['meshes'])
        files[name]=dict(bytes=len(raw),sha256=sha(raw),textureBytes=0,parts=costs)
        levels.append(dict(bounds=[max(a)-min(a) for a in zip(*bounds)],eligible=level==0,maxInstances=16190))
    pose=dict(rotation=[0,0,0,1]); shape=dict(id='bole',type='capsule',center=[0,H/2,0],radius=1.3*R,a=[0,-H/2,0],b=[0,H/2,0],**pose)
    def part(id,parent,slot):
        return dict(id=id,parent=parent,slots=[slot],pivot=[0,0,0],mass=0,anchor='buried',status='decorative' if parent else 'solid',reason='Foliage',shapes=[] if parent else [shape],intact=id,replacement=None)
    manifest=dict(version=1,item='tree-framework',model=key,reference='campus-bench',origin='grade',seed=51071,budget='section',
        inputs=[dict(path='grow.py',sha256=sha(source.read_bytes()))],sources=[dict(date='2026-09-16',url='https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0',dimensions=levels[0]['bounds'])],
        variants=[dict(id=key,tint={},outputs=names)],levels=levels,parts=[part('stem',None,'bark'),part('sprays','stem','blade')],slots=[dict(id='bark'),dict(id='blade')],sockets=[dict(id='leader',part='stem',size=[.01]*3,center=[0,H,0],**pose)],clips=[],joints=[dict(id='root')],files=files)
    (dest/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf8',newline='\n')

for k in range(3):
    for v in range(2): generate(k,v)
