"""Front, side and contact inspections using the asset-pipeline light rig."""
from pathlib import Path
import bpy, sys
from mathutils import Vector
from math import pi
out=Path(sys.argv[-1])
out.mkdir()
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene

def load(name):
    before=set(s.objects)
    bpy.ops.import_scene.gltf(filepath='public/assets/'+name+'.glb')
    return set(s.objects)-before

load('student')
bench=load('campus-bench')
for o in bench:
    if not o.parent:
        o.location.x+=1.65
kit=load('things/smoking-and-vaping/kit')
m=bpy.data.objects['tipping'].data.materials[0]
tex=m.node_tree.nodes.new('ShaderNodeTexImage')
tex.image=bpy.data.images.load(str(Path('public/assets/things/smoking-and-vaping/print.png').resolve()))
m.node_tree.links.new(tex.outputs[0],m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
for o in kit:
    if o.name in ['wrapper','ash','tipping','coal']:
        o.rotation_mode='XYZ';o.rotation_euler.x=pi/2
        o.location+=Vector((0,.172,1.617))
    elif o.name in ['outlet','led','battery']:
        o.location+=Vector((.09,.23,1.56))
    else:
        o.location+=Vector((0,.214,1.564))
bpy.ops.mesh.primitive_plane_add(size=100)
floor=bpy.data.materials.new('neutral')
floor.use_nodes=True
floor.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.18,.18,.18,1)
floor.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=1
bpy.context.object.data.materials.append(floor)
s.world=bpy.data.worlds.new('neutral')
s.world.use_nodes=True
s.world.node_tree.nodes.get('Background').inputs[0].default_value=(1,1,1,1)
s.world.node_tree.nodes.get('Background').inputs[1].default_value=.25
centre=Vector((.9,0,.9))
R=1.98
for xyz,size,watts in [((-3,-4,5),3,800),((4,-2,3),4,300),((0,3,4),2,500)]:
    bpy.ops.object.light_add(type='AREA')
    light=bpy.context.object
    light.location=centre+Vector(xyz)*R
    light.rotation_euler=(-Vector(xyz)).to_track_quat('-Z','Y').to_euler()
    light.data.shape='SQUARE'
    light.data.size=size*R
    light.data.energy=watts*R*R
bpy.ops.object.camera_add()
cam=s.camera=bpy.context.object
cam.data.type='ORTHO'
r=s.render
r.engine='CYCLES'
r.resolution_x=r.resolution_y=768
r.resolution_percentage=100
s.cycles.samples=32
s.cycles.seed=37
s.cycles.use_adaptive_sampling=s.cycles.use_denoising=False
s.view_settings.view_transform='Standard'
for name,direction,target,width in [('front',(0,1,0),centre,2.5*R),('side',(1,0,0),centre,2.5*R),
                                    ('contact',(1,.33,.08),Vector((0,.18,1.58)),.24)]:
    if name=='side':
        for o in bench:
            if not o.parent:o.location.y+=1.3
    cam.location=target+Vector(direction)*5*R
    cam.rotation_euler=(-Vector(direction)).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=width
    r.filepath=str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)
