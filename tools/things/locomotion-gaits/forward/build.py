"""Bake Blender quaternion actions in the shared Y-up bind basis.
Pack only sampled channels so the glTF importer cannot infer a second skin."""
import bpy, json, math, re, struct, sys
from pathlib import Path
from mathutils import Vector as V, Quaternion as Q

recipe, out = map(Path, sys.argv[-2:])
r = json.loads(recipe.read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 100
names = [b['name'] for b in r['bind']]
offset = {b['name']: V(b['position']) for b in r['bind']}
joints = {}
nodes = []
for b in r['bind']:
    n = b['name']
    name = 'joint__' + re.sub('([LR])$', r'-\1', n).lower()
    obj = joints[n] = bpy.data.objects.new(name, None)
    scene.collection.objects.link(obj)
    obj.parent = joints.get(b['parent'])
    obj.location = offset[n]
    obj.rotation_mode = 'QUATERNION'
    children = [i for i, c in enumerate(r['bind']) if c['parent'] == n]
    nodes.append(dict(name=name, translation=b['position'], **({'children': children} if children else {})))

def ease(x):
    u = min(1, max(0, x))
    return u*u*(3-2*u)

def chunk(kind, data, pad=b'\0'):
    data += pad*((-len(data))%4)
    return struct.pack('<I4s', len(data), kind)+data

import hashlib
out.mkdir(parents=True,exist_ok=True)
views, accessors, binary, clips = [], [], bytearray(), []
def append(data, kind, **extra):
    payload = struct.pack('<%df'%len(data), *data)
    views.append(dict(buffer=0, byteOffset=len(binary), byteLength=len(payload)))
    accessors.append(dict(bufferView=len(accessors),componentType=5126,count=len(times),type=kind,**extra))
    binary.extend(payload)
    return len(accessors)-1

directions = [('right',1.1),('back',1.1),('left',1.1),('turn-r',.45),('turn-l',.45),('pivot-r',.5),('pivot-l',.5)]
stairs = [('up',.8),('bound',.8),('down',.8)]
directions += stairs
for name,speed,period,span,stance,lean,elbow,lift in r['tracks']+[[n,1,d,d,.575,4,25,.13] for n,d in directions]:
    for mode,duration in [('cycle',period)] if (name,period) in directions else [('cycle',period),('start',.30),('stop',.20)]:
        if (name,period) in stairs:
            lean,elbow,lift = {'up':(10,46,.23),'bound':(17,76,.34),'down':(3,32,.16)}[name]
        action = dict(channels=[],samplers=[],name=name+'-'+mode)
        clips.append(action)
        times = sorted({i/32 for i in range(33)}|{stance,(stance+.5)%1})
        clock = append([u*duration for u in times],'SCALAR',min=[0],max=[duration])
        for obj in joints.values():
            obj.animation_data_clear()
        for i,u in enumerate(times):
            gain = ease(u) if mode=='start' else ease(1-u) if mode=='stop' else 1
            phase = u if mode=='cycle' else .25+.25*u if mode=='start' else .25*u
            root = joints['Root']
            root.location.z = -speed*duration*(u if mode=='cycle' else .5*u*u if mode=='start' else u-.5*u*u)
            root.keyframe_insert('location',frame=i)
            pose = dict(Spine=-math.radians(lean)*gain,Head=math.radians(lean)*.62*gain)
            for side,shift in [('L',0),('R',.5)]:
                f = (phase+shift)%1
                wave = math.cos(2*math.pi*f)
                swing = max(0,(f-stance)/(1-stance))
                pose['Arm'+side] = (-wave*(.38+.065*speed)-math.radians(elbow)*.31)*gain
                pose['Fore'+side] = math.radians(elbow)*gain
                pose['Thigh'+side] = (.47*wave+lift*math.sin(math.pi*swing))*gain
                pose['Shin'+side] = -(.18+3*lift*math.sin(math.pi*swing))*gain
                pose['Foot'+side] = -pose['Thigh'+side]-pose['Shin'+side]
                if name == 'down':
                    compression = .24 * max(0,wave)
                    pose['Thigh'+side] += compression
                    pose['Shin'+side] -= 2*compression
                    pose['Foot'+side] += compression
            for n,x in pose.items():
                obj=joints[n]
                q=Q((1,0,0),x)
                if name in ('right','left','back'):
                    if n.startswith(('Thigh','Shin','Foot')):
                        if name=='back' and n.startswith('Thigh'):
                            q=Q((1,0,0),x-.90*math.cos(2*math.pi*(u+(.5 if n.endswith('R') else 0))))
                        elif name!='back' and n.startswith('Thigh'):
                            sign=1 if name=='right' else -1
                            q=Q((0,0,1),sign*(1 if n.endswith('R') else -1)*.34*math.sin(math.pi*u)**2) @ Q((1,0,0),x*.35)
                elif name.startswith(('turn','pivot')):
                    sign=-1 if name.endswith('r') else 1
                    lead=math.sin(math.pi*u)
                    a=u if n.lower().endswith(name[-1]) else u-.5
                    knee=max(0,math.sin(2*math.pi*a))
                    bend=.18+.42*knee
                    if n in ('Head','Spine'):
                        q=Q((0,1,0),sign*lead*(.23 if n=='Head' else .16))
                    elif n.startswith('Thigh'): q=Q((1,0,0),bend*.55)
                    elif n.startswith('Shin'): q=Q((1,0,0),-bend)
                    elif n.startswith('Foot'): q=Q((1,0,0),bend*.45)
                    else: q=Q((1,0,0),x*.4*lead)
                obj.rotation_quaternion=q
                obj.keyframe_insert('rotation_quaternion',frame=i)
        def curves(obj):
            return obj.animation_data.action.layers[0].strips[0].channelbags[0].fcurves
        if mode=='cycle':
            assert abs(curves(root)[2].evaluate(len(times)-1)+span)<.001
        for j,n in enumerate(pose):
            c=curves(joints[n])
            data=append([c[k].evaluate(i) for i in range(len(times)) for k in (1,2,3,0)],'VEC4')
            action['samplers'].append(dict(input=clock,output=data,interpolation='LINEAR'))
            action['channels'].append(dict(sampler=j,target=dict(node=names.index(n),path='rotation')))

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
files={}
for level in range(3):
    doc=dict(asset=dict(version='2.0',generator='Blender '+bpy.app.version_string),scene=0,
             scenes=[dict(nodes=[len(nodes)])],buffers=[dict(byteLength=len(binary))],
             nodes=nodes+[dict(name=f'part__rig__motion__l{level}',children=[0],extras=dict(tracks=r['tracks']))],
             bufferViews=views,accessors=accessors,animations=clips)
    data=chunk(b'JSON',json.dumps(doc,separators=(',',':')).encode(),b' ')+chunk(b'BIN\0',bytes(binary))
    path=out/f'student-l{level}.glb'
    path.write_bytes(struct.pack('<4sII',b'glTF',2,len(data)+12)+data)
    files[path.name]=dict(bytes=path.stat().st_size,sha256=digest(path),textureBytes=0,
                          parts=dict(rig=dict(triangles=0,colourDraws=0,shadowDraws=0)))
inputs=[dict(path='tools/things/locomotion-gaits/forward/'+p.name,sha256=digest(p)) for p in [Path(__file__),recipe]]
manifest=dict(version=1,motion=dict(version=1,recipe=r),item='locomotion-gaits',model='forward',reference='student',origin='root',seed=37,budget='body',inputs=inputs,
    sources=[dict(url='https://media1.tenor.com/m/ZOfR_pez3gUAAAAC/lspd-walking.gif',date='2026-12-25',dimensions=[.212,1.8,1.54])],
    variants=[dict(id='student',tint={},outputs=list(files))],files=files,
    levels=[dict(bounds=[.0005]*3,maxInstances=1,eligible=True)]*3,
    parts=[dict(id='rig',parent=None,slots=['motion'],pivot=[0]*3,mass=0,anchor='rigid',status='decorative',
                reason='animation data only',shapes=[],intact='rig',replacement=None)],
    slots=[dict(id='motion')],sockets=[],clips=[dict(id=a['name'],joint='root') for a in clips],
    joints=[dict(id=n['name'][7:]) for n in nodes])
(out/'manifest.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')
