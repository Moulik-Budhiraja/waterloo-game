"""Cost-only shipping case, 550 x 200 x 300 mm. No production SKU."""
import bpy
from pathlib import Path
import sys

bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(sys.argv[-1])
out.mkdir(parents=True, exist_ok=True)
for name, colour, height, width, base in [
    ("Corrugated board", (.59, .34, .13, 1), .198, .55, 0),
    ("Seam tape", (.73, .57, .35, 1), .002, .052, .198),
]:
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, base + height / 2))
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = (width, .30, height)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = colour
    mat.roughness = .72
    obj.data.materials.append(mat)
bpy.ops.export_scene.gltf(filepath=str(out / "carton.glb"), export_format="GLB", export_yup=True)

# Optional metric reference sheet for the standard pipeline rig. The
# undecorated carton above is the only mesh consumed by the stress run.
if "--calibrate" in sys.argv:
    import json

    base = Path("public/assets/things")
    for path, x, y in [
        ("asset-pipeline/court-bench/yellow-l0.glb", 0, .85),
        ("food-and-drink-items/bottle/bottle-1-l0.glb", -.40, 0),
        ("food-and-drink-items/takeout/takeout-3-l0.glb", .49, 0),
        ("food-and-drink-items/foil/foil-1-l0.glb", -.59, 0),
    ]:
        bpy.ops.import_scene.gltf(filepath=str((base / path).resolve()))
        for obj in bpy.context.selected_objects:
            if not obj.parent:
                obj.location.x += x
                obj.location.y += y
    file = out.resolve() / "calibration.glb"
    bpy.ops.export_scene.gltf(filepath=str(file), export_format="GLB", export_yup=True)
    (out / "job.json").write_text(json.dumps(dict(file=str(file), out=str(out.resolve()), tint={})))
