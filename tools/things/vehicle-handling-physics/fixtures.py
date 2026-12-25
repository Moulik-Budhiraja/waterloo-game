"""Unit QA geometry. Run from the repository root with Blender in background mode."""
import bpy, math, os
bpy.ops.wm.read_factory_settings(use_empty=True)
for name, color in [('shell', .42), ('tyre', .05)]:
    if name == 'shell':
        bpy.ops.mesh.primitive_cube_add(size=1)
    else:
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=1, depth=1, rotation=(0,math.pi/2,0))
        bpy.ops.object.transform_apply(location=False,rotation=True,scale=False)
    obj=bpy.context.object
    obj.name=name
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(color,color,color,1)
    obj.data.materials.append(mat)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/things/vehicle-handling-physics/fixture.glb'))
