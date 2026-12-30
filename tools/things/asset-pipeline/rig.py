"""Render an isolated checked export in physical units."""
import bpy, math, sys, json
from pathlib import Path
from mathutils import Vector

config = json.loads(Path(sys.argv[-1]).read_text())
out = Path(config['out'])
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
# The importer's hidden 1 m bone display sphere must not enter rest bounds.
bpy.ops.import_scene.gltf(filepath=config['file'], disable_bone_shape=True)
objects = list(s.objects)
points = [o.matrix_world @ v.co for o in objects if o.type == 'MESH' for v in o.data.vertices]
lo, hi = [Vector(fn(x) for x in zip(*points)) for fn in (min,max)]
centre = (lo+hi)/2
radius = max((p-centre).length for p in points)
assert math.isfinite(radius) and radius > 0
bounds = dict(radius=radius, dimensions=[hi[i]-lo[i] for i in (0,2,1)])
(out/'bounds.json').write_text(json.dumps(bounds))
if config.get('measure'):
    sys.exit(0)
R = config.get('radius',radius)
assert R >= radius
for m in bpy.data.materials:
    if m.name in config['tint']:
        rgb = bytes.fromhex(config['tint'][m.name][1:])
        socket = next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color']
        socket.default_value = [((c/255+.055)/1.055)**2.4 if c>10 else c/3294.6 for c in rgb]+[1]
pivot = bpy.data.objects.new('orbit',None)
s.collection.objects.link(pivot)
for o in objects:
    if not o.parent:
        o.parent=pivot
        o.location-=centre
bpy.ops.mesh.primitive_plane_add(size=100*R,location=(0,0,lo.z-centre.z))
floor = bpy.data.materials.new('neutral')
floor.use_nodes=True
shader=floor.node_tree.nodes.get('Principled BSDF')
shader.inputs['Base Color'].default_value=(.18,.18,.18,1)
shader.inputs['Roughness'].default_value=1
bpy.context.object.data.materials.append(floor)
s.world=bpy.data.worlds.new('neutral')
s.world.use_nodes=True
sky=s.world.node_tree.nodes.get('Background')
sky.inputs[0].default_value=(1,1,1,1)
sky.inputs[1].default_value=.25
def aim(obj,xyz):
    obj.location=Vector(xyz)*R
    obj.rotation_euler=(-obj.location).to_track_quat('-Z','Y').to_euler()
lights=[((-3,-4,5),3,800),((4,-2,3),4,300),((0,3,4),2,500)]
for xyz,size,watts in lights:
    bpy.ops.object.light_add(type='AREA')
    light=bpy.context.object
    aim(light,xyz)
    light.data.shape='SQUARE'
    light.data.size=size*R
    light.data.energy=watts*R*R
bpy.ops.object.camera_add()
cam=s.camera=bpy.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=2.5*R
cam.data.clip_start=R
cam.data.clip_end=10*R
r=s.render
r.engine='CYCLES'
r.use_persistent_data=True
r.resolution_x=r.resolution_y=768
r.resolution_percentage=100
r.image_settings.file_format='PNG'
r.image_settings.color_mode='RGB'
r.image_settings.color_depth='8'
r.use_motion_blur=False
s.cycles.device='CPU'
s.cycles.samples=32
s.cycles.seed=37
s.cycles.use_adaptive_sampling=s.cycles.use_denoising=False
s.view_settings.view_transform='Standard'
s.view_settings.exposure=0
s.view_settings.gamma=1
s.display_settings.display_device='sRGB'
settings=dict(version=1,R=R,lights=lights,floor=[.18,1],world=.25,camera=[0,-5,2],clip=[1,10],width=2.5*R,
              engine='Cycles CPU',samples=32,seed=37,adaptive=False,denoise=False,blur=False,view='Standard',display='sRGB',exposure=0,gamma=1)
(out/'settings.json').write_text(json.dumps(settings))
for i in range(26):
    aim(cam,(0,-5,2) if i<24 else (0,-5,0) if i==24 else (5,0,0))
    pivot.rotation_euler.z=math.radians(i*15 if i<24 else 0)
    r.filepath=str(out/f'{i:02}.png')
    bpy.ops.render.render(write_still=True)
    print('Rendered',i,flush=True)
