"""Blender 5.1. Run from the project root with blender -b -t 1 -P this_file."""
from pathlib import Path
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_cube_add(size=1)
belt = bpy.context.object
belt.name = "PAC strap"
belt.dimensions = (1.169, .004, .05)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
# Leave the origin at the reel. The plain cut end slides towards it.
for vertex in belt.data.vertices:
    vertex.co.x -= 1.169 / 2
belt.data.uv_layers.remove(belt.data.uv_layers.active)
finish = bpy.data.materials.new("Matte fabric")
finish.use_nodes = True
shader = finish.node_tree.nodes.get("Principled BSDF")
shader.inputs["Base Color"].default_value = (1, 1, 1, 1)
shader.inputs["Roughness"].default_value = .8
belt.data.materials.append(finish)
color = belt.data.color_attributes.new(name="COLOR_0", type="BYTE_COLOR", domain="POINT")
for value in color.data:
    value.color_srgb = (52/255, 54/255, 56/255, 1)
dest = Path("public/assets/things/door-handling/belt.glb").resolve()
dest.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(dest), export_format="GLB",
                          export_vertex_color="ACTIVE", export_yup=True)
