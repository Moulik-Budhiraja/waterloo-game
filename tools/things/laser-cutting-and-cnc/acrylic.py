"""Metric clipping blank and repeatable laser profiles. Game +Z faces the operator."""
import bpy
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
root = Path(__file__).resolve().parents[3]
out = root / 'public/assets/things/laser-cutting-and-cnc/acrylic.glb'


def finish(name, colour, alpha=1):
    obj = bpy.context.object
    obj.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*[((c / 255 + .055) / 1.055) ** 2.4 for c in bytes.fromhex(colour)], alpha)
    m.roughness = .12
    m.use_nodes = True
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = m.diffuse_color
    shader.inputs['Alpha'].default_value = alpha
    shader.inputs['Roughness'].default_value = .12
    obj.data.materials.append(m)


bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, .0015))
bpy.context.object.dimensions = (.6, .4, .003)
finish('Blank', '66B7CA', .35)

# A section from the top lip to the bottom of the polished wall.
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, .0015), rotation=(1.57079632679, 0, 0))
bpy.context.object.scale = (.15, .003, 1)
finish('Edge', 'B2F6FF')

bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=.0015, depth=.0002)
finish('Pin', 'FFAD46')
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=.003)
finish('Mist', 'D0DCE0', .06)
bpy.ops.mesh.primitive_cube_add(size=1)
bpy.context.object.dimensions = (.29, .014, .012)
finish('Vent', '292E33')
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_yup=True,
                          export_texcoords=False, export_cameras=False, export_animations=False)
