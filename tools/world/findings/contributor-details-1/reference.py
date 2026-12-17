"""UW island cabinet study. Run in Blender with an empty scene, metres.
Front faces -Y (toward Transit Plaza). X runs across the cabinet. This
adds a separate collection only. It does not export or save anything.
See README for observations, reconstruction uncertainty and proxy details.
"""
import bpy
from math import pi

collection = bpy.data.collections.new("UW | cabinet reference (m)")
bpy.context.scene.collection.children.link(collection)


def finish(name, rgb, metallic=0., roughness=.5):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    if not mat.node_tree:
        mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    for key, val in (("Base Color", (*rgb, 1)), ("Metallic", metallic), ("Roughness", roughness)):
        bsdf.inputs[key].default_value = val
    return mat


sheet = finish("Satin sheet", (.47, .48, .48), .78, .38)
tube = finish("Bright tube", (.63, .64, .64), .86, .26)
dark = finish("Recess", (.009, .012, .014))
film = finish("Charcoal label", (.012, .015, .02))
ink = finish("Pale lettering", (.91, .91, .89))


def part(name, data, pos, mat, radius=0):
    obj = bpy.data.objects.new(name, data)
    collection.objects.link(obj)
    obj.location = pos
    data.materials.append(mat)
    if radius:
        bevel = obj.modifiers.new("Fold radius", 'BEVEL')
        bevel.width, bevel.segments = radius, 3
        obj.modifiers.new("Face normals", 'WEIGHTED_NORMAL')
    return obj


def prism(name, pos, width, profile, mat=sheet, radius=.002):
    # A counterclockwise section in the YZ plane, extruded along X.
    mesh = bpy.data.meshes.new(name)
    n = len(profile)
    faces = [tuple(reversed(range(n))), tuple(range(n, 2*n))]
    for i in range(n):
        j = (i+1) % n
        faces.append((i, j, n+j, n+i))
    mesh.from_pydata([(x, y, z) for x in (-width/2, width/2) for y, z in profile], [], faces)
    mesh.update()
    return part(name, mesh, pos, mat, radius)


def box(name, x, y, z, w, depth, height, mat=sheet, radius=.001):
    d, h = depth/2, height/2
    return prism(name, (x, y, z), w, [(-d, -h), (d, -h), (d, h), (-d, h)], mat, radius)


def round_part(name, x, y, z, r, length, mat=tube, facing=False):
    import bmesh
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=32,
                          radius1=r, radius2=r, depth=length)
    bm.to_mesh(mesh)
    bm.free()
    obj = part(name, mesh, (x, y, z), mat, .001)
    if facing:
        obj.rotation_euler.x = pi/2
    return obj


# Photo-derived dimensions rounded to a working reference. The sheet
# thickness, label construction, post diameters and rear details are proxies.
box("Raised carcass", 0, 0, .527, 1.096, .516, .864, radius=.006)
box("Door reveal", 0, -.260, .524, 1.068, .007, .858, dark)
box("Service door", 0, -.270, .523, 1.056, .014, .846, radius=.003)
box("Pull recess", 0, -.279, .877, .121, .005, .043, dark)
hood = prism("Folded hood", (0, 0, 0), 1.10,
             [(-.28, .955), (.28, .955), (.28, 1.054), (-.28, 1.24)], radius=.008)
# Cut a shallow opening and place a dark baffle at its back. The interior is unknown.
cutter = round_part("Opening tool", -.26, -.253, 1.067, .067, .104, dark, True)
cutter.modifiers.clear()
cutter.hide_render = True
cutter.display_type = 'WIRE'
cut = hood.modifiers.new("Recycling port", 'BOOLEAN')
cut.operation, cut.object = 'DIFFERENCE', cutter
hood.modifiers.move(len(hood.modifiers)-1, 0)
cutter.hide_set(True)
round_part("Port shadow", -.26, -.204, 1.067, .066, .003, dark, True)
box("Flap reveal", .26, -.281, 1.067, .304, .004, .137, dark)
box("Flush waste flap", .26, -.284, 1.067, .297, .005, .131, sheet)
round_part("Latch", 0, -.285, .973, .012, .012, tube, True)
for side in (-1, 1):
    x = side*.6055
    for y, height in ((-.24, 1.082), (.24, .946)):
        round_part("Foot plate", x, y, .005, .049, .010)
        round_part("Post", x, y, height/2, .026, height)
        for z in (.255, .748):
            box("Mount", side*.565, y, z, .048, .032, .024, dark)
for x, label, width in ((-.26, "Recycling", .263), (.26, "Waste", .213)):
    box("Label", x, -.282, 1.183, width, .004, .066, film)
    font = bpy.data.curves.new(label, 'FONT')
    font.body, font.align_x, font.align_y, font.size = label, 'CENTER', 'CENTER', .052
    part(label, font, (x, -.285, 1.183), ink).rotation_euler.x = pi/2
