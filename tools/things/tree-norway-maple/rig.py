"""Render unpruned GLBs in metres alongside the campus bench. Pass output PNG after --."""
import bpy
import sys
from pathlib import Path
from mathutils import Vector
from math import radians

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 6
scene.cycles.use_denoising = True
scene.render.resolution_x = 2080
scene.render.resolution_y = 800
scene.render.resolution_percentage = 100
scene.render.filepath = str(Path(sys.argv[-1]).resolve())
scene.world = bpy.data.worlds.new('Overcast')
scene.world.color = (.72,.78,.85)
assets = Path('public/assets').resolve()
for x,diameter in [(-26,3),(-22,14),(-13,41),(1,61),(19,90)]:
    bpy.ops.import_scene.gltf(filepath=str(assets/f'things/tree-norway-maple/broad-{diameter}.glb'))
    for obj in bpy.context.selected_objects:
        obj.location.x += x
        obj.rotation_euler.z = radians(119.527)
        obj.hide_render = obj.name.startswith('Collision')
bpy.ops.import_scene.gltf(filepath=str(assets/'campus-bench.glb'))
for obj in bpy.context.selected_objects:
    obj.hide_render = obj.name not in ("BackedFrame", "BackedTimber")
    if not obj.parent:
        obj.location.x -= 29
bpy.ops.mesh.primitive_plane_add(size=500)
bpy.ops.object.light_add(type='SUN',rotation=(.4,-.5,-.6))
bpy.context.object.data.energy = 2.3
bpy.ops.object.camera_add(location=(0,-65,15))
camera = scene.camera = bpy.context.object
camera.rotation_euler = (Vector((0,0,9.5))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 64
bpy.ops.render.render(write_still=True)
