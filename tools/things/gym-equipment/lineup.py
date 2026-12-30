"""Compare all eleven exports at the same scale as campus-bench.glb."""
import bpy
import sys
from pathlib import Path
from mathutils import Vector

out = Path(sys.argv[-1]).resolve()
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
names = ['kettlebell','mat','bench','bike','rower','treadmill','elliptical',
         'campus-bench','power-rack','dumbbell-rack','cable-machine','punching-bag']
for i,name in enumerate(names):
    path = Path('public/assets')
    if name != 'campus-bench':
        path /= 'things/gym-equipment'
    previous = set(scene.objects)
    bpy.ops.import_scene.gltf(filepath=str((path/(name+'.glb')).resolve()))
    for obj in set(scene.objects)-previous:
        if not obj.parent:
            obj.location += Vector(((i%4-1.5)*3.1,(i//4-1)*3.65,0))

# Asset pipeline neutral rig, with the orbit sized for the full room.
R = 7.9
bpy.ops.mesh.primitive_plane_add(size=100*R)
mat = bpy.data.materials.new('neutral')
mat.use_nodes = True
shader = mat.node_tree.nodes.get('Principled BSDF')
shader.inputs['Base Color'].default_value = (.18,.18,.18,1)
shader.inputs['Roughness'].default_value = 1
bpy.context.object.data.materials.append(mat)
scene.world = bpy.data.worlds.new('neutral')
scene.world.use_nodes = True
sky = scene.world.node_tree.nodes.get('Background')
sky.inputs[0].default_value = (1,1,1,1)
sky.inputs[1].default_value = .25
def aim(obj,xyz):
    obj.location = Vector(xyz)*R
    obj.rotation_euler = (-obj.location).to_track_quat('-Z','Y').to_euler()
for xyz,size,watts in [((-3,-4,5),3,800),((4,-2,3),4,300),((0,3,4),2,500)]:
    bpy.ops.object.light_add(type='AREA')
    light = bpy.context.object
    aim(light,xyz)
    light.data.size = size*R
    light.data.energy = watts*R*R
bpy.ops.object.camera_add()
cam = scene.camera = bpy.context.object
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 2.5*R
cam.data.clip_start,cam.data.clip_end = R,10*R
aim(cam,(0,-5,2))
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.seed = 37
scene.cycles.samples = 32
scene.cycles.use_adaptive_sampling = scene.cycles.use_denoising = False
scene.render.resolution_x = scene.render.resolution_y = 768
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'Standard'
scene.render.filepath = str(out/'lineup.png')
bpy.ops.render.render(write_still=True)
