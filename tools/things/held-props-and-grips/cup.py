"""QA contact solid. Run from the repository root with Blender in background mode."""
from pathlib import Path
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.045, depth=.140)
cup = bpy.context.object
cup.name = "Cup"
for name, colour in [("Enamel", (.05, .28, .34)), ("Coffee", (.07, .025, .009))]:
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*colour, 1)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*colour, 1)
    shader.inputs["Roughness"].default_value = .37
    cup.data.materials.append(material)
for face in cup.data.polygons:
    face.use_smooth = abs(face.normal.z) < .1
    face.material_index = int(face.normal.z > .9)
edge = cup.modifiers.new("Lip", "BEVEL")
edge.width = .002
edge.segments = 3
bpy.ops.object.modifier_apply(modifier=edge.name)
# Local fixture solids. +Y in Blender becomes -Z in the game.
for name, dims, colour in [
    ("shelf", (.19, .085, .012), (.22, .118, .057, 1)),
    ("wall", (.38, .012, .46), (.40, .42, .46, 1)),
    ("glass", (.38, .012, .46), (.15, .48, .62, .44)),
    ("door", (.38, .012, .46), (.39, .185, .07, 1)),
    ("slab", (.38, .19, .012), (.45, .425, .38, 1)),
]:
    bpy.ops.mesh.primitive_cube_add(size=1)
    block = bpy.context.object
    block.name = name
    block.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = colour
    shader.inputs["Alpha"].default_value = colour[3]
    mat.diffuse_color = colour
    block.data.materials.append(mat)
path = Path.cwd() / "public/assets/things/held-props-and-grips/cup-qa.glb"
path.parent.mkdir(exist_ok=True, parents=True)
bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", export_cameras=False)
