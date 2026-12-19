"""Render a metric side elevation. Pass a PNG destination after --."""
import bpy
import sys
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
assets = Path(__file__).resolve().parents[3] / 'public/assets'
scene = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=str(assets/'pedestrian.glb'))
for obj in scene.objects:
    if not obj.parent:
        obj.location.x -= .62
bpy.ops.import_scene.gltf(filepath=str(assets/'things/canada-geese/adult.glb'))
for i in (1,2,3):
    bpy.data.objects['Adult'+str(i)].hide_render = True
bpy.data.objects['Adult'].location.x += .36
bpy.ops.mesh.primitive_plane_add(size=100)
bpy.ops.object.camera_add(location=(0,-5,1.1))
camera = scene.camera = bpy.context.object
camera.rotation_euler = (Vector((0,0,.89))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 2.15
scene.world = bpy.data.worlds.new('Sky')
scene.world.color = (.42,.46,.5)
for pos,power in [((2,-3,4),330),((-2,2,3),190)]:
    bpy.ops.object.light_add(type='AREA',location=pos)
    light = bpy.context.object
    light.data.energy = power
    light.data.size = 3
    light.rotation_euler = (-light.location).to_track_quat('-Z','Y').to_euler()
scene.render.engine = 'CYCLES'
scene.cycles.samples = 8
scene.render.resolution_x = scene.render.resolution_y = 800
scene.render.filepath = sys.argv[-1]
bpy.ops.render.render(write_still=True)
