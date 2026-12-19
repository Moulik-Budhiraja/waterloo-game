"""Run in background Blender from the project root to calibrate legacy sockets."""
from pathlib import Path
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(Path('public/assets/student.glb').resolve()))
rig = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
mesh = next(o for o in bpy.context.scene.objects if o.type == 'MESH')
for side in ['L','R']:
    for limb in ['Foot','Hand']:
        name = limb + side
        i = mesh.vertex_groups[name].index
        origin = rig.matrix_world @ rig.data.bones[name].head_local
        points = [mesh.matrix_world @ v.co - origin for v in mesh.data.vertices
                  if any(g.group == i and g.weight > .99 for g in v.groups)]
        if limb == 'Foot':
            bottom = min(v.z for v in points)
            points = [v for v in points if v.z <= bottom + .001]
            assert abs(bottom + .094) < .001
            assert abs(max(v.y for v in points) - .204) < .001
            assert abs(min(v.y for v in points) + .074) < .001
        else:
            # The inner edge of the palm excludes the thumb and fingers.
            palm = [v for v in points if -.09 <= v.z <= -.04 and abs(v.y) <= .025]
            inward = 1 if side == 'L' else -1
            assert abs(max(inward * v.x for v in palm) - .030) <= .001
            points = [min(points,key=lambda v:v.z)]
        print(name,[(round(min(a),5),round(max(a),5)) for a in zip(*[(v.x,v.z,-v.y) for v in points])])
