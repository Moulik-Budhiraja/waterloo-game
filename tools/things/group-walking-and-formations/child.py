"""blender -b --factory-startup --python tools/things/group-walking-and-formations/child.py"""
from pathlib import Path
import sys
import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path.cwd() / 'tools'))
import models

models.OUT = models.OUT / 'things' / 'group-walking-and-formations'
models.OUT.mkdir(exist_ok=True, parents=True)
write = models.export


def fit(name):
    mesh = bpy.data.objects['Walker']
    rig = mesh.parent
    crown = max(v.co.z for v in mesh.data.vertices)
    floor = min(v.co.z for v in mesh.data.vertices)

    def resize(p):
        # Preserve the shirt, cuffs and knee darts with the same piecewise
        # map on the skin and bind skeleton. Broaden the cranium separately.
        x, y, z = p
        head = min(1, max(0, (z - 1.53) / .036))
        width = .125 / .192 + .15 * head
        if z >= 1.566:
            h = .83 + .21 * (z - 1.566) / (crown - 1.566)
        elif z >= .948:
            h = .46 + .37 * (z - .948) / (1.566 - .948)
        elif z >= .1:
            h = .06 + .4 * (z - .1) / .848
        else:
            h = .06 * (z - floor) / (.1 - floor)
        return Vector((x * width, y * (.63 + .12 * head), h))

    for v in mesh.data.vertices:
        v.co = resize(v.co)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    for bone in rig.data.edit_bones:
        if bone.name != 'Root':
            bone.head = resize(bone.head)
        bone.tail = bone.head + Vector((0, 0, .04))
    bpy.ops.object.mode_set(mode='OBJECT')
    mesh.data.update()
    mesh.data.calc_loop_triangles()
    assert len(mesh.data.loop_triangles) <= 8172
    write(name)


models.export = fit
models.character('child')
