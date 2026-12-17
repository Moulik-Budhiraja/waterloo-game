"""Silver Lake study, metres. Run in Blender with --factory-startup.
Build two standalone reference meshes. Does not save, export or clear a scene.
The arm/leg outline, open seat and variant split are photographic. Every
section, joint, bend radius, rib count and finish below is a modelling estimate.
"""
from math import hypot
import bpy

scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1
finish = bpy.data.materials.new('Graphite coating | approximate')
finish.diffuse_color = (0.062, 0.073, 0.088, 1)
finish.roughness = 0.53
finish.metallic = 0.22
if finish.node_tree is None:
    finish.use_nodes = True
shader = finish.node_tree.nodes.get("Principled BSDF")
shader.inputs["Base Color"].default_value = finish.diffuse_color
shader.inputs["Roughness"].default_value = finish.roughness
shader.inputs["Metallic"].default_value = finish.metallic


def bench(backed):
    vertices, faces = [], []

    def strip(x, width, profile, gauge):
        """Closed rectangular strip, bent in the local YZ plane."""
        start = len(vertices)
        for i, (y, z) in enumerate(profile):
            a, b = profile[max(0, i-1)], profile[min(len(profile)-1, i+1)]
            dy, dz = b[0]-a[0], b[1]-a[1]
            k = gauge / (2*hypot(dy, dz))
            for side, offset in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
                vertices.append((x+side*width/2, y-offset*dz*k, z+offset*dy*k))
            j = start + 4*i
            if i == 0:
                faces.append((j, j+1, j+2, j+3))
            else:
                for r in range(4):
                    s = (r+1) % 4
                    faces.append((j-4+r, j+r, j+s, j-4+s))
        faces.append((j+3, j+2, j+1, j))

    # X along seat, -Y towards basin, Z up. Author around deck origin.
    for side in (-1, 1):
        x = side * .899
        front = [(-.218, .010), (-.148, .239), (-.148, .277),
                 (-.205, .448), (-.223, .538), (-.219, .581),
                 (-.201, .609), (-.165, .623)]
        if backed:
            front = [(-.218, .010), (-.202, .459), (-.210, .563),
                     (-.206, .586), (-.188, .612), (-.153, .623)]
            strip(x, .042, front + [(.237, .623)], .014)
            strip(x, .042, [(.218, .010), (.155, .429), (.313, .844)], .021)
        else:
            strip(x, .042, front + [(-y, z) for y, z in reversed(front)], .014)
        for y in (-.218, .218):
            strip(x, .080, [(y-.042, .006), (y+.042, .006)], .012)
        strip(x, .041, [(-.208, .413), (.206, .413)], .032)

    # Two rails under the crown. A rear tie is specific to the backed seat.
    for y in (-.135, .135):
        strip(0, 1.798, [(y-.019, .432), (y+.019, .432)], .034)
    if backed:
        strip(0, 1.826, [(.298, .835), (.324, .835)], .024)
    rib = [(-.219, .412), (-.218, .429), (-.207, .445),
           (-.185, .454), (0, .454), (.135, .454)]
    if backed:
        rib += [(.157, .461), (.173, .480), (.307, .836)]
    else:
        rib += [(.185, .454), (.207, .445), (.218, .429), (.219, .412)]
    for j in range(30):
        strip((j-14.5)*.059, .034, rib, .010)

    name = 'Pier | ' + ('lake end' if backed else 'backless')
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    assert not mesh.validate()
    mesh.update()
    mesh.materials.append(finish)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    obj.location.x = 1.23 if backed else -1.23  # exploded display only
    bpy.context.view_layer.update()
    assert max(v.co.z for v in mesh.vertices) < .86
    assert min(v.co.z for v in mesh.vertices) >= -1e-6
    print(name, tuple(round(n, 4) for n in obj.dimensions), len(mesh.loop_triangles), 'triangles')
    return obj


studies = [bench(False), bench(True)]
