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

def sample(t, v):
    effort = ease(1-abs(t-.2)/.2)
    prep = ease(t/v['peak'] if t < v['peak'] else (.2-t)/(.2-v['peak']))
    chest = Q((0,1,0), -.05*prep) @ Q((1,0,0), -v['pitch']*effort)
    pose = dict(Chest=chest, Spine=Q(), Head=Q((0,1,0), v['yaw']*effort))
    origin = (offset['ArmL']+offset['ArmR'])/2
    for side, sign in [('L',-1), ('R',1)]:
        x,y,z = V(r['targets'][0]).lerp(V(r['targets'][1]), effort if sign==1 else 1-effort)
        delta = chest.inverted() @ (origin+V((sign*x,y,-z))) - offset['Arm'+side]
        d = delta.length
        axis = delta.normalized()
        pole = V((sign*v['pole'], -r['poleDown'], 0))
        pole = (pole-axis*pole.dot(axis)).normalized()
        a,b = offset['Fore'+side], offset['Hand'+side]
        along = (a.length_squared+d*d-b.length_squared)/(2*d)
        elbow = along*axis + math.sqrt(a.length_squared-along**2)*pole
        upper, lower = a.rotation_difference(elbow), b.rotation_difference(delta-elbow)
        pose['Arm'+side] = upper
        pose['Fore'+side] = upper.inverted() @ lower
        pose['Hand'+side] = lower.inverted() @ chest.inverted() @ Q((1,0,0),r['handX'])
    return pose

def chunk(kind, data, pad=b'\0'):
    data += pad*((-len(data))%4)
    return struct.pack('<I4s', len(data), kind)+data

for v in r['variants']:
    actions = dict(channels=[], samplers=[], name='typing-solo')
    views, accessors, binary = [], [], bytearray()
    def append(data, kind, **extra):
        payload = struct.pack('<%df'%len(data), *data)
        views.append(dict(buffer=0, byteOffset=len(binary), byteLength=len(payload)))
        accessors.append(dict(bufferView=len(accessors),componentType=5126,count=41,type=kind,**extra))
        binary.extend(payload)
    append([i/100 for i in range(41)],'SCALAR',min=[0],max=[.4])
    for i in range(41):
        for n,q in sample(i/100,v).items():
            obj = joints[n]
            if not i:
                obj.animation_data_clear()
            elif obj.rotation_quaternion.dot(q)<0:
                q.negate()
            obj.rotation_quaternion = q.normalized()
            obj.keyframe_insert('rotation_quaternion',frame=i)
    for j,n in enumerate(r['mask']):
        obj = joints[n]
        action = obj.animation_data.action
        action.name = v['id']+'-'+n
        curves = action.layers[0].strips[0].channelbags[0].fcurves
        append([curves[k].evaluate(i) for i in range(41) for k in (1,2,3,0)],'VEC4')
        actions['samplers'].append(dict(input=0, output=j+1, interpolation='LINEAR'))
        actions['channels'].append(dict(sampler=j,target=dict(node=names.index(n),path='rotation')))
    for level in range(3):
        doc = dict(asset=dict(version='2.0', generator='Blender '+bpy.app.version_string), scene=0,
                   scenes=[dict(nodes=[len(nodes)])], buffers=[dict(byteLength=len(binary))],
                   nodes=nodes+[dict(name=f'part__rig__motion__l{level}', children=[0])],
                   bufferViews=views,accessors=accessors,animations=[actions])
        data = chunk(b'JSON',json.dumps(doc,separators=(',',':')).encode(),b' ')+chunk(b'BIN\0',bytes(binary))
        (out/f"{v['id']}-l{level}.glb").write_bytes(struct.pack('<4sII',b'glTF',2,len(data)+12)+data)

for path in sorted(out.glob('*.glb')):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(path))
    assert all(bpy.data.objects.get(n['name']) for n in nodes)
    assert not bpy.data.meshes and bpy.data.actions
