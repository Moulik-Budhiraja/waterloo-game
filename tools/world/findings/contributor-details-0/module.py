"""Arts Quad dimensional study. Run in a fresh Blender scene. See README.md for evidence.
One backless picnic set. Metres, Z up, X along boards, origin at paving under table.
Creates only a reference collection. Does not save, export or modify game files.
"""
import bpy
from mathutils import Vector

# MultipliCITY Planning Guide, components, and installation guide fig. 7
L, TD, TH = 2.4003, .889, .7366
BD, BH, TABLE_PITCH = .5842, .4445, 1.930
# Reconstruction estimates, including bench pitch, board stock and casting sections
OFFSET, BENCH_PITCH, GAP, STOCK = .98, 1.92, .006, .031

group = bpy.data.collections.new("Arts Quad | single module study")
bpy.context.scene.collection.children.link(group)


def finish(name, rgb, roughness):
    mat = bpy.data.materials.new(name)
    if bpy.app.version < (5, 0, 0):
        mat.use_nodes = True
    mat.diffuse_color = (*rgb, 1)
    node = mat.node_tree.nodes.get("Principled BSDF")
    node.inputs["Base Color"].default_value = mat.diffuse_color
    node.inputs["Roughness"].default_value = roughness
    return mat


wood = [finish("Dry timber", rgb, .72) for rgb in
        [(.27, .222, .173), (.318, .268, .213), (.245, .213, .184)]]
yellow = finish("Yellow powder coat", (.93, .64, .034), .38)
metal = finish("Recessed hardware", (.12, .119, .11), .48)


def part(name, vertices, faces, mat, bevel):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    group.objects.link(obj)
    mesh.materials.append(mat)
    mod = obj.modifiers.new("Edge radius", "BEVEL")
    mod.width, mod.segments, mod.angle_limit = bevel, 2, .52
    mod.harden_normals = True
    return obj


def block(name, x, y, z, length, depth, height, mat, bevel=.002):
    verts = [(x+i*length/2, y+j*depth/2, z+k*height/2)
             for k in (-1, 1) for i, j in [(-1,-1), (1,-1), (1,1), (-1,1)]]
    sides = [(i, (i+1)%4, (i+1)%4+4, i+4) for i in range(4)]
    return part(name, verts, [(3,2,1,0), (4,5,6,7)] + sides, mat, bevel)


def rounded(bottom, top, z0, z1, radius):
    corners = [Vector(p) for p in [(-bottom,z0), (bottom,z0), (top,z1), (-top,z1)]]
    for i, p in enumerate(corners):
        a = (corners[i-1]-p).normalized()*radius
        b = (corners[(i+1)%4]-p).normalized()*radius
        for t in (0, .25, .5, .75, 1):
            yield p + a*(1-t)**2 + b*t**2


def casting(x, y, d, h, width):
    # Two counterposed open profiles, joined by four continuous skins.
    b, t, z = d*.38, d*.47, h-STOCK
    outer = list(rounded(b, t, .005, z, .042))
    inner = list(rounded(b-.021, t-.023, .026, z-.025, .034))
    n = len(outer)
    verts = [(x+dx, y+v, w) for dx, line in
             [(-width/2,outer), (width/2,outer), (width/2,inner), (-width/2,inner)]
             for v, w in line]
    faces = []
    for k in range(4):
        for i in range(n):
            j, a, c = (i+1)%n, k*n, (k+1)%4*n
            faces.append((a+i, a+j, c+j, c+i))
    part("Open cast support", verts, faces, yellow, .002)
    for sign in (-1, 1):
        block("Foot pad estimate", x, y+sign*b*.65, .0025, width*.90, .084, .005, metal, .001)


def unit(y, depth, height, count, pitch, width):
    plank = (depth-(count-1)*GAP)/count
    for i in range(count):
        v = y + (i-(count-1)/2)*(plank+GAP)
        block("Board", 0, v, height-STOCK/2, L, plank, STOCK, wood[i%3])
    for sign in (-1, 1):
        casting(sign*pitch/2, y, depth, height, width)
        if count == 9:
            block("Understrap", sign*.38, y, height-STOCK-.006, .034, .79, .012, metal)


unit(0, TD, TH, 9, TABLE_PITCH, .082)
for side in (-1, 1):
    unit(side*OFFSET, BD, BH, 6, BENCH_PITCH, .163)
